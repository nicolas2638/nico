package be.nicoclim.relay;

import android.app.*;
import android.content.*;
import android.graphics.*;
import android.graphics.drawable.GradientDrawable;
import android.os.*;
import android.view.*;
import android.widget.*;
import java.util.ArrayList;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.common.BitMatrix;

public final class Home extends Activity {
    private static final int BG=0xff0a1525, PANEL=0xff13263c, BUTTON=0xff213b56;
    private static final int MINT=0xff65f1cb, WHITE=0xfff0f7ff, MUTED=0xffafc6db, PEACH=0xffffbc98;
    private final Handler timer=new Handler(Looper.getMainLooper());
    private TextView heading,link,history,profile,plan,result;
    private Button start;
    private Boolean shownLive;
    private static void setIfChanged(TextView v,String text) {
        if(!text.contentEquals(v.getText()))v.setText(text);
    }
    private SharedPreferences prefs;
    private int dp(int n){return Math.round(getResources().getDisplayMetrics().density*n);}
    private GradientDrawable bg(int color,int r){
        GradientDrawable g=new GradientDrawable();g.setColor(color);g.setCornerRadius(dp(r));return g;
    }
    private LinearLayout group(LinearLayout parent,boolean row) {
        LinearLayout l=new LinearLayout(this);
        l.setOrientation(row?LinearLayout.HORIZONTAL:LinearLayout.VERTICAL);
        if(parent!=null)parent.addView(l,new LinearLayout.LayoutParams(-1,-2));return l;
    }
    private LinearLayout card(LinearLayout parent){
        LinearLayout c=group(parent,false);c.setPadding(dp(18),dp(14),dp(18),dp(16));
        ((LinearLayout.LayoutParams)c.getLayoutParams()).topMargin=dp(14);
        c.setBackground(bg(PANEL,22));return c;
    }
    private TextView label(LinearLayout parent,String text,int size,int color){
        TextView t=new TextView(this);
        t.setText(text);t.setTextColor(color);t.setTextSize(size);t.setPadding(0,dp(4),0,dp(4));
        t.setLineSpacing(0,1.1f);if(size>=18||size<13)t.setTypeface(Typeface.DEFAULT_BOLD);
        parent.addView(t,new LinearLayout.LayoutParams(-1,-2));return t;
    }
    private Button button(LinearLayout parent,String title,View.OnClickListener tap){
        Button b=new Button(this);b.setText(title);b.setAllCaps(false);b.setTextSize(15);
        b.setMinHeight(dp(50));b.setTextColor(WHITE);b.setTypeface(Typeface.DEFAULT_BOLD);
        b.setPadding(dp(8),dp(10),dp(8),dp(10));b.setBackground(bg(BUTTON,15));b.setOnClickListener(tap);
        boolean row=parent.getOrientation()==LinearLayout.HORIZONTAL;
        LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(row?0:-1,-2,row?1:0);
        p.topMargin=dp(9);if(row&&parent.getChildCount()>0)p.leftMargin=dp(8);parent.addView(b,p);
        return b;
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        prefs=getSharedPreferences("nc",MODE_PRIVATE);
        if(!prefs.contains("secret"))prefs.edit().putString("secret",Wire.newKey()).commit();
        getWindow().setStatusBarColor(BG);getWindow().setNavigationBarColor(BG);
        ScrollView scroll=new ScrollView(this);scroll.setBackgroundColor(BG);
        LinearLayout root=group(null,false);scroll.addView(root);
        root.setPadding(dp(18),dp(20),dp(18),dp(36));
        if(Build.VERSION.SDK_INT>=35)scroll.setOnApplyWindowInsetsListener((v,insets)->{
            Insets cut=insets.getInsets(WindowInsets.Type.systemBars()|WindowInsets.Type.displayCutout());
            scroll.setPadding(cut.left,cut.top,cut.right,cut.bottom);return insets;
        });
        setContentView(scroll);
        label(root,"N I C O   C L I M     /     R E L A I S",12,MINT);
        heading=label(root,"Relais en pause",30,WHITE);
        label(root,"Pointe le haut du Huawei vers la clim. Laisse le téléphone dans la pièce.",15,MUTED);
        start=button(root,"Démarrer le relais",v->toggle());
        LinearLayout net=card(root);
        label(net,"CONNEXIONS",12,MINT);link=label(net,"",16,WHITE);
        button(net,"Associer un iPhone",v->showPair());
        history=label(net,"",14,MUTED);
        LinearLayout ir=card(root);
        label(ir,"INFRAROUGE   /   ARISTON",12,MINT);
        label(ir,"ALYS PLUS 35",21,WHITE);
        profile=label(ir,"",15,MUTED);
        button(ir,"Choisir le profil infrarouge",v->new AlertDialog.Builder(this).setTitle("Profil à essayer")
            .setSingleChoiceItems(Remote.NAMES,prefs.getInt("profile",0),(d,i)->{
                prefs.edit().putInt("profile",i).apply();d.dismiss();
                result.setText("Vérifie la réaction de la clim avec ce profil.");refresh();
            }).setNegativeButton("Retour",null).show());
        LinearLayout test=group(ir,true);
        button(test,"Ventiler",v->test(Remote.TEST));
        button(test,"Arrêt",v->test(Remote.STOP));
        result=label(ir,Relay.hasIR(this)?"Teste les deux touches. Si la clim ne réagit pas, essaie le profil suivant.":"Émetteur IR inaccessible à Android.",14,PEACH);
        LinearLayout schedules=card(root);
        label(schedules,"HORAIRES À VENIR",12,MINT);
        plan=label(schedules,"",16,WHITE);
        button(schedules,"Annuler les horaires",v->{prefs.edit().remove("due6").remove("due7").apply();refresh();});
        LinearLayout battery=card(root);
        label(battery,"ÉCRAN ÉTEINT",12,MINT);
        label(battery,"Le relais utilise une notification permanente et maintient le processeur actif. La batterie se décharge plus vite.",15,WHITE);
        label(battery,"Sur Huawei, cherche « Lancement d’application » dans les paramètres. Gère Nico Clim manuellement et autorise son exécution en arrière-plan. Relance le relais après un redémarrage.",14,MUTED);
        button(battery,"Réglages de l’application",v->startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS,
            android.net.Uri.parse("package:"+getPackageName()))));
        button(root,"Oublier les iPhone associés",v->new AlertDialog.Builder(this).setTitle("Renouveler la clé ?")
            .setMessage("Le relais sera arrêté et tous les horaires annulés. Scanne ensuite le nouveau code sur ton iPhone.")
            .setPositiveButton("Renouveler",(d,x)->{
                stopRelay();prefs.edit().clear().putString("secret",Wire.newKey()).apply();
                Relay.last="Nouvelle clé créée";refresh();
            }).setNegativeButton("Annuler",null).show());
        label(root,"Nico Clim  0.1.0   ·   Test local   ·   QR avec ZXing",12,MUTED).setGravity(Gravity.CENTER);
        refresh();
    }
    private void stopRelay() {
        prefs.edit().putBoolean("enabled",false).apply();
        stopService(new Intent(this,Relay.class));
    }
    private void test(int cmd){
        int p=prefs.getInt("profile",0);
        new Thread(()->{
            boolean ok=Relay.sendIR(this,cmd,p);
            timer.post(()->result.setText(ok?"IR émis · "+Remote.label(cmd)+". Vérifie le résultat sur la clim.":"Émission impossible. Contrôle l’accès infrarouge."));
        }).start();
    }
    private void showPair(){
        String key=prefs.getString("secret","");
        String addr=Relay.localIP(this);
        ScrollView sv=new ScrollView(this);LinearLayout col=group(null,false);sv.addView(col);
        col.setPadding(dp(20),dp(8),dp(20),dp(20));col.setBackgroundColor(PANEL);
        label(col,"Scanne ce code dans Nico Clim sur ton iPhone. Garde-le privé.",15,WHITE);
        try {
            BitMatrix qr=new QRCodeWriter().encode("NC1:"+key+":"+addr,BarcodeFormat.QR_CODE,600,600);
            Bitmap bmp=Bitmap.createBitmap(qr.getWidth(),qr.getHeight(),Bitmap.Config.ARGB_8888);
            for(int y=0;y<qr.getHeight();y++)for(int x=0;x<qr.getWidth();x++)bmp.setPixel(x,y,qr.get(x,y)?Color.BLACK:Color.WHITE);
            ImageView image=new ImageView(this);image.setImageBitmap(bmp);image.setAdjustViewBounds(true);
            image.setContentDescription("Code à scanner avec Nico Clim");col.addView(image,new LinearLayout.LayoutParams(-1,dp(240)));
        }catch(Exception e){label(col,"Utilise la saisie manuelle.",15,PEACH);}
        label(col,"CLÉ MANUELLE",12,MINT);
        TextView t=label(col,key.toUpperCase(java.util.Locale.US).replaceAll("(.{4})","$1 ").trim(),17,WHITE);
        t.setTypeface(Typeface.MONOSPACE);
        label(col,"IP Wi-Fi   "+(addr.isEmpty()?"facultative":addr),15,MUTED);
        AlertDialog d=new AlertDialog.Builder(this).setTitle("Associer l’iPhone").setView(sv).setPositiveButton("Terminé",null).create();
        d.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);d.show();
    }
    private void toggle() {
        if(Relay.running){stopRelay();return;}
        ArrayList<String> permissions=new ArrayList<>();
        if(Build.VERSION.SDK_INT>=31) {
            permissions.add("android.permission.BLUETOOTH_ADVERTISE");
            permissions.add("android.permission.BLUETOOTH_CONNECT");
        }
        if(Build.VERSION.SDK_INT>=33)permissions.add("android.permission.POST_NOTIFICATIONS");
        permissions.removeIf(p->checkSelfPermission(p)==0);
        if(permissions.isEmpty())launch();else requestPermissions(permissions.toArray(new String[0]),72);
    }
    public void onRequestPermissionsResult(int code,String[] p,int[] result) {
        super.onRequestPermissionsResult(code,p,result);if(code==72)launch();
    }
    private void launch(){
        try{startForegroundService(new Intent(this,Relay.class));}
        catch(RuntimeException e){Toast.makeText(this,"Démarrage refusé. Vérifie les autorisations.",Toast.LENGTH_LONG).show();}
    }
    private void refresh(){
        boolean live=Relay.running;
        // Les événements d’accessibilité et le rendu suivent les changements réels.
        if(shownLive==null || shownLive!=live) {
            shownLive=live;
            heading.setText(live?"Relais actif":"Relais en pause");
            start.setText(live?"Arrêter le relais":"Démarrer le relais");
            start.setBackground(bg(live?BUTTON:MINT,16));start.setTextColor(live?WHITE:BG);
        }
        setIfChanged(link,"Wi-Fi     "+Relay.wifi+"\nBluetooth     "+Relay.ble);
        setIfChanged(history,Relay.last);
        setIfChanged(profile,"Profil   "+Remote.NAMES[prefs.getInt("profile",0)]+"   ·   38 kHz");
        long a=prefs.getLong("due6",0), b=prefs.getLong("due7",0);
        setIfChanged(plan,"Marche   "+(a==0?"—":Relay.time(a)+" · "+Remote.label(prefs.getInt("action6",0)))+
          "\nArrêt        "+(b==0?"—":Relay.time(b))+(live?"":"\nLes horaires exigent un relais actif."));
    }
    private final Runnable tick=new Runnable(){public void run(){refresh();timer.postDelayed(this,1000);}};
    protected void onResume(){super.onResume();timer.post(tick);}
    protected void onPause(){timer.removeCallbacks(tick);super.onPause();}
}
