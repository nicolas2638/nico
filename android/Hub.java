package be.nicolashub.app;

import android.app.*;
import android.content.*;
import android.content.res.Configuration;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.view.*;
import android.webkit.*;
import java.util.concurrent.*;
import java.io.*;
import java.net.*;
import java.security.*;
import java.util.Locale;
import org.json.*;

public final class Hub extends Activity {
    private static final String FEED="https://raw.githubusercontent.com/nicolas2638/nico/main/catalogue.json";
    private static final String LINK="https://github\\.com/nicolas2638/nico/releases/download/[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}/[a-zA-Z0-9][a-zA-Z0-9._-]{0,149}\\.(exe|ipa|dmg|apk)";
    private WebView web;
    private final ExecutorService queue=Executors.newFixedThreadPool(2);
    private String pending;
    private boolean tv;

    @Override public void onCreate(Bundle b){
        super.onCreate(b);
        tv=(getResources().getConfiguration().uiMode & Configuration.UI_MODE_TYPE_MASK)==Configuration.UI_MODE_TYPE_TELEVISION;
        int bg=Color.rgb(12,13,19);
        getWindow().setStatusBarColor(bg);
        getWindow().setNavigationBarColor(bg);
        web=new WebView(this);
        web.setBackgroundColor(bg);
        web.setOnApplyWindowInsetsListener((v,i)->{
            if(android.os.Build.VERSION.SDK_INT>=35){
                android.graphics.Insets a=i.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout()|WindowInsets.Type.ime());
                v.setPadding(a.left,a.top,a.right,a.bottom);
            }
            return i;
        });
        setContentView(web);
        WebSettings settings=web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        web.setWebViewClient(new WebViewClient(){
            public boolean shouldOverrideUrlLoading(WebView w,WebResourceRequest req){return true;}
        });
        web.addJavascriptInterface(new Bridge(),"HubBridge");
        try(InputStream in=getAssets().open("Hub.html")){
            String doc=new String(read(in,3000000),"UTF-8");
            String script="<script>window.HUB_OS='"+(tv?"tv":"android")+"'</script>";
            web.loadDataWithBaseURL("https://hub.invalid/",doc.replace("<body>","<body>"+script),"text/html","UTF-8",null);
        }catch(Exception e){throw new IllegalStateException(e);}
        web.requestFocus();
        File[] old=getCacheDir().listFiles();
        if(old!=null)for(File f:old)if((f.getName().endsWith(".apk")||f.getName().endsWith(".part"))&&f.lastModified()<System.currentTimeMillis()-86400000L)f.delete();
    }
    void js(String s){runOnUiThread(()->{if(!isDestroyed()&&web!=null)web.evaluateJavascript(s,null);});}
    void emit(String key,Object value){js("window.hubEvent("+JSONObject.quote(key)+","+(value instanceof String ? JSONObject.quote((String)value) : String.valueOf(value))+")");}
    @Override protected void onResume(){
        super.onResume();
        if(web!=null)js("window.hubResume && window.hubResume()");
    }
    @Override public void onBackPressed(){js("window.hubEvent('back')");}
    @Override public void onDestroy(){
        queue.shutdownNow();
        if(web!=null){web.removeJavascriptInterface("HubBridge");web.destroy();web=null;}
        super.onDestroy();
    }
    private static byte[] read(InputStream is,int max)throws IOException{
        ByteArrayOutputStream data=new ByteArrayOutputStream();
        byte[] buff=new byte[16384];int n;
        while((n=is.read(buff))!=-1){if(data.size()+n>max)throw new IOException();data.write(buff,0,n);}
        return data.toByteArray();
    }
    private static HttpURLConnection connect(String s,boolean redirect)throws IOException{
        URL u=new URL(s);
        for(int i=0;i<5;i++){
            HttpURLConnection c=(HttpURLConnection)u.openConnection();
            c.setInstanceFollowRedirects(false);
            c.setUseCaches(false);c.setConnectTimeout(12000);c.setReadTimeout(20000);
            c.setRequestProperty("Accept-Encoding","identity");
            int status=c.getResponseCode();
            if(status==200)return c;
            String target=c.getHeaderField("Location");c.disconnect();
            if(!redirect||status<300||status>=400||target==null)throw new IOException();
            u=new URL(u,target);
            String host=u.getHost().toLowerCase(Locale.ROOT);
            if(!u.getProtocol().equals("https")||!(host.equals("github.com")||host.endsWith(".githubusercontent.com"))||u.getUserInfo()!=null)throw new IOException();
        }
        throw new IOException();
    }
    void catalogue(){
        try{
            HttpURLConnection c=connect(FEED,false);
            try(InputStream in=c.getInputStream()){
                emit("feed",new JSONObject(new String(read(in,1500000),"UTF-8")));
            }finally{c.disconnect();}
        }catch(Exception e){emit("feed",JSONObject.NULL);}
    }
    private void download(String url,String sha,long size){
        File work=null;
        try{
            if(!url.endsWith(".apk")||!sha.matches("[a-f0-9]{64}")||size<1||size>=2147483648L)throw new IOException();
            work=File.createTempFile("hub",".part",getCacheDir());
            File dest=new File(getCacheDir(),sha+".apk");
            HttpURLConnection c=connect(url,true);
            MessageDigest digest=MessageDigest.getInstance("SHA-256");
            long count=0,last=-1;
            try(InputStream in=c.getInputStream();FileOutputStream stream=new FileOutputStream(work)){
                byte[] buf=new byte[65536];int n;
                while((n=in.read(buf))!=-1){
                    count+=n;if(count>size||Thread.currentThread().isInterrupted())throw new IOException();
                    digest.update(buf,0,n);
                    stream.write(buf,0,n);
                    long pct=count*100/size;if(pct!=last){emit("progress",pct);last=pct;}
                }
            }finally{c.disconnect();}
            StringBuilder hex=new StringBuilder();
            for(byte b:digest.digest())hex.append(String.format(Locale.ROOT,"%02x",b&255));
            if(count!=size||!sha.equals(hex.toString())){emit("error","Fichier non conforme. Installation annulée.");return;}
            if(!work.renameTo(dest))throw new IOException();
            runOnUiThread(()->{if(!isDestroyed()){emit("done","APK vérifié. Confirme dans Android.");install(dest.getName());}});
        }catch(Exception e){emit("error","Téléchargement impossible. Vérifie le réseau et l’espace disponible.");}
        finally{if(work!=null)work.delete();}
    }
    private void install(String name){
        try{
            if(!getPackageManager().canRequestPackageInstalls()){
                pending=name;
                startActivityForResult(new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,Uri.parse("package:"+getPackageName())),42);
                return;
            }
            Uri file=Uri.parse(PackageFile.ROOT+name);
            Intent it=new Intent(Intent.ACTION_VIEW).setDataAndType(file,PackageFile.MIME);
            it.setClipData(ClipData.newRawUri("APK",file));
            it.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivity(it);
        }catch(Exception e){pending=null;emit("error","Android ne propose pas l’installation. Vérifie les autorisations de Nicolas Hub.");}
    }
    @Override public void onActivityResult(int request,int result,Intent data){
        super.onActivityResult(request,result,data);
        if(request==42&&pending!=null){
            String name=pending;pending=null;
            if(getPackageManager().canRequestPackageInstalls())install(name);
            else emit("error","Autorisation non donnée. Le fichier n’a pas été installé.");
        }
    }
    public final class Bridge{
        @JavascriptInterface public void post(String message){
            try{
                JSONObject o=new JSONObject(message);String cmd=o.getString("cmd");
                if(cmd.equals("exit")){runOnUiThread(()->finish());return;}
                if(cmd.equals("sync")){queue.execute(()->catalogue());return;}
                if(cmd.equals("private")){
                    runOnUiThread(()->{
                        try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse("https://nicolas-hub-mobile.espace-de-tr-0924.chatgpt.site/")));}
                        catch(Exception e){emit("toast","Aucun navigateur disponible sur cet appareil.");}
                    });
                    return;
                }
                String url=o.getString("url");
                if(!url.equals("https://github.com/nicolas2638/auralis-ios/raw/ccab5b15c81ab2a4334426dd2dc0635a998c4807/Distributions/Auralis-5.2.0-unsigned.ipa")&&!url.matches(LINK))throw new IOException();
                if(cmd.equals("download")){
                    String hash=o.getString("hash");long size=o.getLong("size");
                    queue.execute(()->download(url,hash,size));
                }else if(cmd.equals("copy"))runOnUiThread(()->{
                    ClipboardManager c=(ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
                    c.setPrimaryClip(ClipData.newPlainText("Nicolas Hub",url));emit("toast","Lien copié");
                });
                else if(cmd.equals("open"))runOnUiThread(()->{
                    try{startActivity(new Intent(Intent.ACTION_VIEW,Uri.parse(url)));}
                    catch(Exception e){emit("error","Aucun navigateur disponible sur cet appareil.");}
                });
            }catch(Exception e){emit("error","Commande invalide.");}
        }
    }
}
