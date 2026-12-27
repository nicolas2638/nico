#define NOMINMAX
#include <windows.h>
#include <mmsystem.h>
#include <algorithm>
#include <sstream>
#include <locale>
#include <shlobj.h>
#include <shellapi.h>
#include <shlwapi.h>
#include <wrl.h>
#include <filesystem>
#include <fstream>
#include <string>
#include <WebView2.h>
using Microsoft::WRL::Callback;
using Microsoft::WRL::ComPtr;
namespace fs=std::filesystem;
static HWND windowHandle{};
static ComPtr<ICoreWebView2Controller> controller;
static ComPtr<ICoreWebView2> web;
static std::wstring startURL;
static bool checking=false;
static bool pending=false;
static int resultCode=0;
static fs::path gameFile;
static void trace(const wchar_t* text){
    if(checking){std::wofstream log("native-check.log",std::ios::app);log<<text<<L"\n";}
}
static void checkFrame(){
    if(!checking||!web||pending)return;
    pending=true;
    const auto hr=web->ExecuteScript(LR"js(
      (()=>{
        if(document.readyState!=='complete'||typeof room==='undefined')return 'loading';
        if(!window.ncTestBegun){
          if(!room||!room.car)return 'garage pending';
          window.ncTestBegun=true;
          pref.sound=false;pref.mode='free';pref.track=1;startGame();
          return 'garage ready'
        }
        if(!sim||paused)return 'starting: '+document.getElementById('loading').textContent;
        if(!window.ncHasAccelerated){
          window.ncHasAccelerated=true;
          window.dispatchEvent(new KeyboardEvent('keydown',{code:'ArrowUp'}));
        }
        if(sim.v>1 && sim.s>0 && renderer.info.render.calls>0)return 'driving';
        return 'track ready'
      })()
    )js",Callback<ICoreWebView2ExecuteScriptCompletedHandler>([](HRESULT, LPCWSTR value)->HRESULT{
        pending=false;
        if(value){
            trace(value);
            if(wcscmp(value,L"\"driving\"")==0){
                resultCode=0;PostMessageW(windowHandle,WM_CLOSE,0,0);
            }
        }
        return S_OK;
    }).Get());
    if(FAILED(hr))pending=false;
}

static double normalizeAxis(DWORD v, UINT low,UINT high){
    if(high<=low)return 0.0;
    return std::clamp(2.0*(static_cast<double>(v)-low)/(high-low)-1.0,-1.0,1.0);
}
static void pollWheels(){
    if(!web||checking)return;
    std::wostringstream o; o.imbue(std::locale::classic());
    o<<L"{\"kind\":\"ncWheel07\",\"devices\":[";
    bool first=true;
    if(GetForegroundWindow()==windowHandle){
        for(UINT i=0;i<std::min<UINT>(joyGetNumDevs(),16);i++){
            JOYCAPSW caps{}; if(joyGetDevCapsW(i,&caps,sizeof(caps))!=JOYERR_NOERROR)continue;
            JOYINFOEX j{};j.dwSize=sizeof(j);j.dwFlags=JOY_RETURNALL;
            if(joyGetPosEx(i,&j)!=JOYERR_NOERROR)continue;
            if(!first)o<<L",";first=false;
            std::wstring name=caps.szPname; for(auto &c:name)if(c<32||c==L'"'||c==L'\\')c=L'_';
            o<<L"{\"id\":\"winmm:"<<i<<L":"<<caps.wMid<<L":"<<caps.wPid<<L"\",\"name\":\"Windows USB "<<i+1<<L" · "<<name<<L"\",\"axes\":[";
            o<<normalizeAxis(j.dwXpos,caps.wXmin,caps.wXmax)<<L","<<normalizeAxis(j.dwYpos,caps.wYmin,caps.wYmax)<<L",";
            o<<((caps.wCaps&JOYCAPS_HASZ)?normalizeAxis(j.dwZpos,caps.wZmin,caps.wZmax):0)<<L",";
            o<<((caps.wCaps&JOYCAPS_HASR)?normalizeAxis(j.dwRpos,caps.wRmin,caps.wRmax):0)<<L",";
            o<<((caps.wCaps&JOYCAPS_HASU)?normalizeAxis(j.dwUpos,caps.wUmin,caps.wUmax):0)<<L",";
            o<<((caps.wCaps&JOYCAPS_HASV)?normalizeAxis(j.dwVpos,caps.wVmin,caps.wVmax):0)<<L"],\"buttons\":[";
            for(UINT b=0;b<std::min<UINT>(caps.wNumButtons,32);b++){if(b)o<<L",";o<<((j.dwButtons&(1UL<<b))?1:0);}
            o<<L"]}";
        }
    }
    o<<L"]}";web->PostWebMessageAsJson(o.str().c_str());
}

static LRESULT CALLBACK handle(HWND w, UINT msg, WPARAM wp, LPARAM lp) {
    switch(msg) {
        case WM_TIMER:
            if(wp==1)checkFrame();
            if(wp==3)pollWheels();
            if(wp==2){trace(L"Timeout");PostMessageW(w,WM_CLOSE,0,0);}
            return 0;
        case WM_SIZE: if(controller){RECT r{};GetClientRect(w,&r);controller->put_Bounds(r);} return 0;
        case WM_SETFOCUS: if(controller)controller->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);return 0;
        case WM_GETMINMAXINFO: reinterpret_cast<MINMAXINFO*>(lp)->ptMinTrackSize={760,430};return 0;
        case WM_DESTROY: if(controller)controller->Close();PostQuitMessage(0);return 0;
    }
    return DefWindowProcW(w,msg,wp,lp);
}
static HRESULT fail(const wchar_t* message){
    trace(message);
    if(checking){resultCode=12;ExitProcess(12);}
    std::error_code ec;
    bool opened=false;
    if(!gameFile.empty()&&fs::is_regular_file(gameFile,ec))
        opened=reinterpret_cast<INT_PTR>(ShellExecuteW(nullptr,L"open",gameFile.c_str(),nullptr,nullptr,SW_SHOW))>32;
    if(!opened)MessageBoxW(windowHandle,message,L"Nico Circuit",MB_OK | MB_ICONERROR);
    if(IsWindow(windowHandle)) DestroyWindow(windowHandle);
    return S_OK;
}
static HRESULT onControl(HRESULT status, ICoreWebView2Controller* ctrl){
    if(FAILED(status)||!ctrl)return fail(L"Impossible de lancer WebView2.");
    trace(L"Controller available");
    controller=ctrl;
    if(FAILED(ctrl->get_CoreWebView2(&web))||!web)return fail(L"WebView2 indisponible.");
    RECT r{};GetClientRect(windowHandle,&r);ctrl->put_Bounds(r);
    ComPtr<ICoreWebView2Settings> settings;
    if(SUCCEEDED(web->get_Settings(&settings))){
        settings->put_AreDefaultContextMenusEnabled(FALSE);
        settings->put_IsStatusBarEnabled(FALSE);
        settings->put_IsZoomControlEnabled(FALSE);
    }
    EventRegistrationToken token{};
    web->add_NavigationStarting(Callback<ICoreWebView2NavigationStartingEventHandler>(
        [](ICoreWebView2*,ICoreWebView2NavigationStartingEventArgs* args)->HRESULT{
            LPWSTR u=nullptr;args->get_Uri(&u);
            if(!u||_wcsicmp(startURL.c_str(),u)!=0)args->put_Cancel(TRUE);
            CoTaskMemFree(u);return S_OK;
        }).Get(),&token);
    ctrl->MoveFocus(COREWEBVIEW2_MOVE_FOCUS_REASON_PROGRAMMATIC);
    if(checking){
        web->add_NavigationCompleted(Callback<ICoreWebView2NavigationCompletedEventHandler>(
            [](ICoreWebView2*,ICoreWebView2NavigationCompletedEventArgs* a)->HRESULT{
                BOOL ok=FALSE;a->get_IsSuccess(&ok);trace(ok?L"Navigation OK":L"Navigation failed");
                if(ok)SetTimer(windowHandle,1,650,nullptr);
                return S_OK;
            }).Get(),&token);
    }
    if(!checking)SetTimer(windowHandle,3,33,nullptr);
    if(FAILED(web->Navigate(startURL.c_str())))return fail(L"Impossible d'ouvrir la piste.");
    return S_OK;
}
static HRESULT onEnvironment(HRESULT status, ICoreWebView2Environment* env){
    if(FAILED(status)||!env)return fail(L"Installe Microsoft Edge WebView2 Runtime puis relance le jeu.");
    if(FAILED(env->CreateCoreWebView2Controller(windowHandle,Callback<ICoreWebView2CreateCoreWebView2ControllerCompletedHandler>(onControl).Get())))
        return fail(L"Erreur au lancement du moteur 3D.");
    return S_OK;
}
int WINAPI wWinMain(HINSTANCE inst,HINSTANCE,LPWSTR cmd,int){
    checking=wcscmp(cmd,L"--autotest")==0;
    if(checking){trace(L"Start");resultCode=11;}
    SetProcessDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
    if(FAILED(CoInitializeEx(nullptr,COINIT_APARTMENTTHREADED)))return 1;
    PWSTR local=nullptr;
    if(FAILED(SHGetKnownFolderPath(FOLDERID_LocalAppData,0,nullptr,&local)))return 2;
    fs::path data=fs::path(local)/L"NicoCircuit";CoTaskMemFree(local);
    if(checking)data/=L"Verification";
    fs::path file=data/L"jeu.html",user=data/L"WebView";
    try{
        fs::create_directories(data);
        auto resource=FindResourceW(inst,MAKEINTRESOURCEW(101),RT_RCDATA);
        auto bytes=LockResource(LoadResource(inst,resource));
        if(!bytes||!SizeofResource(inst,resource))return fail(L"Donn\u00e9es du jeu absentes.");
        std::ofstream out(file,std::ios::binary|std::ios::trunc);
        out.write(static_cast<const char*>(bytes),SizeofResource(inst,resource));out.close();
        if(!out)return fail(L"Enregistrement local impossible.");
    }catch(...){return fail(L"Impossible de pr\u00e9parer le dossier du jeu.");}
    gameFile=file;trace(L"Game extracted");
    wchar_t uri[4096]{};DWORD len=4096;
    if(FAILED(UrlCreateFromPathW(file.c_str(),uri,&len,0)))return fail(L"Chemin de jeu incorrect.");
    startURL=uri;
    WNDCLASSEXW wc{};wc.cbSize=sizeof(wc);wc.hInstance=inst;wc.lpszClassName=L"NicoCircuitWindow";wc.lpfnWndProc=handle;
    wc.hIcon=LoadIconW(inst,MAKEINTRESOURCEW(1));wc.hCursor=LoadCursorW(nullptr,IDC_ARROW);
    wc.hbrBackground=(HBRUSH)GetStockObject(BLACK_BRUSH);
    if(!RegisterClassExW(&wc))return 3;
    windowHandle=CreateWindowExW(0,wc.lpszClassName,L"Nico Circuit",WS_OVERLAPPEDWINDOW,CW_USEDEFAULT,CW_USEDEFAULT,1280,760,nullptr,nullptr,inst,nullptr);
    if(!windowHandle)return 4;
    ShowWindow(windowHandle,checking?SW_SHOWNORMAL:SW_MAXIMIZE);
    if(checking){
        SetTimer(windowHandle,2,65000,nullptr);
        LPWSTR version=nullptr;
        if(FAILED(GetAvailableCoreWebView2BrowserVersionString(nullptr,&version))||!version){trace(L"Runtime not installed");return 14;}
        trace(version);CoTaskMemFree(version);
    }
    HRESULT hr=CreateCoreWebView2EnvironmentWithOptions(nullptr,user.c_str(),nullptr,Callback<ICoreWebView2CreateCoreWebView2EnvironmentCompletedHandler>(onEnvironment).Get());
    if(FAILED(hr))return fail(L"Microsoft Edge WebView2 Runtime est requis.");
    MSG m{};while(GetMessageW(&m,nullptr,0,0)>0){TranslateMessage(&m);DispatchMessageW(&m);}
    web.Reset();controller.Reset();CoUninitialize();return resultCode;
}
