using System;
using System.IO;
using System.Net.Http;
using System.Threading;
using System.Threading.Tasks;
using System.Windows.Forms;
using System.Text;
using System.Reflection;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Drawing;
using System.Security.Cryptography;
using System.Diagnostics;
using Microsoft.Web.WebView2.WinForms;
using Microsoft.Web.WebView2.Core;

namespace NicolasHub;

internal sealed class Fenetre: Form {
    const string Home="https://nicolas-hub.invalid/";
    const string Feed="https://raw.githubusercontent.com/nicolas2638/nico/main/catalogue.json";
    static readonly Regex Link=new(@"\Ahttps://github\.com/nicolas2638/nico/releases/download/[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}/[a-zA-Z0-9][a-zA-Z0-9._-]{0,149}\.(exe|ipa|apk|dmg)\z");
    readonly WebView2 web=new(){Dock=DockStyle.Fill,DefaultBackgroundColor=Color.FromArgb(12,13,19)};
    readonly HttpClient http=new(){Timeout=TimeSpan.FromMinutes(8)};
    readonly CancellationTokenSource life=new();
    bool downloading;
    public Fenetre(){
        Text="Nicolas Hub"; Size=new Size(1110,760);MinimumSize=new Size(430,550);
        Icon=System.Drawing.Icon.ExtractAssociatedIcon(Application.ExecutablePath);
        StartPosition=FormStartPosition.CenterScreen;
        Controls.Add(web);
        Shown+=Setup;
        FormClosed+=(_,_)=>{life.Cancel();http.Dispose();};
        Activated+=(_,_)=>{if(web.CoreWebView2!=null)_=web.ExecuteScriptAsync("window.hubResume?.()");};
    }
    async void Setup(object? sender,EventArgs e){
        try{
            string folder=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"NicolasHub","WebView");
            var env=await CoreWebView2Environment.CreateAsync(null,folder);
            await web.EnsureCoreWebView2Async(env);
            var view=web.CoreWebView2;
            view.Settings.AreDevToolsEnabled=false;
            view.Settings.AreDefaultContextMenusEnabled=false;
            view.Settings.AreHostObjectsAllowed=false;
            view.Settings.IsWebMessageEnabled=true;
            view.Settings.IsStatusBarEnabled=false;
            view.PermissionRequested+=(_,args)=>args.State=CoreWebView2PermissionState.Deny;
            view.NavigationStarting+=(_,args)=>args.Cancel=args.Uri!=Home;
            view.NewWindowRequested+=(_,args)=>args.Handled=true;
            view.AddWebResourceRequestedFilter(Home+"*",CoreWebView2WebResourceContext.All);
            view.WebResourceRequested+=(_,args)=>{
                if(args.Request.Uri!=Home){
                    args.Response=env.CreateWebResourceResponse(null,404,"Not found","");
                    return;
                }
                var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("Hub.html")!;
                args.Response=env.CreateWebResourceResponse(stream,200,"OK","Content-Type: text/html; charset=utf-8\r\nCache-Control: no-store");
            };
            await view.AddScriptToExecuteOnDocumentCreatedAsync("window.HUB_OS='windows'");
            view.WebMessageReceived+=Message;
            view.Navigate(Home);
        }catch(Exception){
            MessageBox.Show("Le composant Microsoft Edge WebView2 est requis. Vérifie son installation et relance Nicolas Hub.","Nicolas Hub");Close();
        }
    }
    void Emit(string kind,object? value){
        if(!IsDisposed&&!life.IsCancellationRequested)
            _=web.ExecuteScriptAsync("window.hubEvent(..."+JsonSerializer.Serialize(new[]{(object)kind,value})+")");
    }
    async Task RefreshData(){
        try{
            using var timeout=CancellationTokenSource.CreateLinkedTokenSource(life.Token);
            timeout.CancelAfter(TimeSpan.FromSeconds(18));
            using var r=await http.GetAsync(Feed,HttpCompletionOption.ResponseHeadersRead,timeout.Token);
            r.EnsureSuccessStatusCode();
            if(r.RequestMessage?.RequestUri?.Host!="raw.githubusercontent.com")throw new InvalidDataException();
            await r.Content.LoadIntoBufferAsync(1500000);
            using var json=JsonDocument.Parse(await r.Content.ReadAsStringAsync(timeout.Token));
            Emit("feed",json.RootElement);
        }catch{Emit("feed",null);}
    }
    async void Message(object? sender,CoreWebView2WebMessageReceivedEventArgs evt){
        if(evt.Source!=Home)return;
        try{
            using var input=JsonDocument.Parse(evt.WebMessageAsJson);
            var obj=input.RootElement;
            string cmd=obj.GetProperty("cmd").GetString()!;
            if(cmd=="sync"){await RefreshData();return;}
            if(cmd=="private"){
                Process.Start(new ProcessStartInfo("https://nicolas-hub-mobile.espace-de-tr-0924.chatgpt.site/"){UseShellExecute=true});return;
            }
            string url=obj.GetProperty("url").GetString()!;
            if(url!="https://github.com/nicolas2638/auralis-ios/raw/ccab5b15c81ab2a4334426dd2dc0635a998c4807/Distributions/Auralis-5.2.0-unsigned.ipa"&&!Link.IsMatch(url))throw new InvalidDataException();
            switch(cmd){
                case "open":
                    Process.Start(new ProcessStartInfo(url){UseShellExecute=true});break;
                case "copy":
                    Clipboard.SetText(url);Emit("toast","Lien copié");break;
                case "download":
                    if(downloading)return;
                    downloading=true;
                    try{await Save(new Uri(url),obj.GetProperty("hash").GetString()!,obj.GetProperty("size").GetInt64());}
                    finally{downloading=false;}
                    break;
            }
        }catch(Exception){Emit("error","Téléchargement interrompu ou fichier non conforme. Vérifie ta connexion et réessaie.");}
    }
    async Task Save(Uri uri,string hash,long size){
        if(size<1||size>=2147483648L||!uri.AbsolutePath.EndsWith(".exe")||!Regex.IsMatch(hash,@"\A[a-f0-9]{64}\z"))throw new InvalidDataException();
        using var pick=new SaveFileDialog {FileName=Path.GetFileName(uri.AbsolutePath),Filter="Application Windows|*.exe",AddExtension=true,OverwritePrompt=true,CheckPathExists=true};
        if(pick.ShowDialog(this)!=DialogResult.OK){Emit("error","Téléchargement annulé.");return;}
        string path=pick.FileName;
        if(!path.EndsWith(".exe",StringComparison.OrdinalIgnoreCase)||string.Equals(path,Application.ExecutablePath,StringComparison.OrdinalIgnoreCase)){
            Emit("error","Choisis un nouveau fichier EXE.");return;
        }
        string temp=Path.Combine(Path.GetDirectoryName(path)!,Guid.NewGuid().ToString("N")+".part");
        try{
            using var c=CancellationTokenSource.CreateLinkedTokenSource(life.Token);
            c.CancelAfter(TimeSpan.FromMinutes(10));
            using var res=await http.GetAsync(uri,HttpCompletionOption.ResponseHeadersRead,c.Token);
            res.EnsureSuccessStatusCode();
            var final=res.RequestMessage!.RequestUri!;
            if(final.Scheme!="https"||!(final.Host=="github.com"||final.Host.EndsWith(".githubusercontent.com",StringComparison.Ordinal)))throw new InvalidDataException();
            using var digest=IncrementalHash.CreateHash(HashAlgorithmName.SHA256);
            await using var input=await res.Content.ReadAsStreamAsync(c.Token);
            long count=0,last=-1;var buf=new byte[65536];
            await using(var output=new FileStream(temp,FileMode.CreateNew,FileAccess.Write,FileShare.None,65536,true)){
                int n;
                while((n=await input.ReadAsync(buf.AsMemory(),c.Token))>0){
                    count+=n;if(count>size)throw new InvalidDataException();
                    digest.AppendData(buf,0,n);
                    await output.WriteAsync(buf.AsMemory(0,n),c.Token);
                    if(last!=count*100/size){last=count*100/size;Emit("progress",last);}
                }
            }
            if(count!=size||!Convert.ToHexString(digest.GetHashAndReset()).Equals(hash,StringComparison.OrdinalIgnoreCase))
                throw new InvalidDataException();
            File.WriteAllText(temp+":Zone.Identifier","[ZoneTransfer]\r\nZoneId=3\r\nHostUrl="+uri.AbsoluteUri+"\r\n",Encoding.ASCII);
            File.Move(temp,path,true);
            Emit("done","Fichier vérifié et enregistré. Ouvre-le dans l’Explorateur pour continuer.");
            try{Process.Start(new ProcessStartInfo("explorer.exe","/select,\""+path+"\""){UseShellExecute=true});}catch{}
        }finally{if(File.Exists(temp))File.Delete(temp);}
    }
    [STAThread] static void Main(){
        ApplicationConfiguration.Initialize();Application.Run(new Fenetre());
    }
}
