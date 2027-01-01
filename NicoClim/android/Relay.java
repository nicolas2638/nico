package be.nicoclim.relay;

import android.app.*;
import android.content.*;
import android.os.*;
import android.net.nsd.*;
import android.net.wifi.WifiManager;
import android.hardware.ConsumerIrManager;
import android.bluetooth.*;
import android.bluetooth.le.*;
import java.util.*;
import java.util.concurrent.*;
import java.net.*;
import java.io.*;
import java.text.SimpleDateFormat;

public final class Relay extends Service {
    static final String STOP="be.nicoclim.STOP", CHANNEL="relay";
    static volatile boolean running;
    static volatile String wifi="Inactif", ble="Inactif", ip="";
    static volatile String last="Aucune commande reçue";
    private SharedPreferences prefs;
    private Wire wire;
    private ScheduledExecutorService work;
    private ExecutorService clients;
    private ServerSocket listener;
    private NsdManager.RegistrationListener registration;
    private PowerManager.WakeLock cpu;
    private WifiManager.WifiLock radio;
    private BluetoothLeAdvertiser advertiser;
    private BluetoothGattServer gatt;
    private volatile long nextBle;
    private volatile boolean bleFailed;
    private final Map<BluetoothDevice,byte[]> answers=new ConcurrentHashMap<>();
    private boolean started;
    private volatile boolean closed;
    private long nextNet;
    private int restartCheck;

    public IBinder onBind(Intent intent){return null;}
    public int onStartCommand(Intent intent,int flags,int startId) {
        prefs=getSharedPreferences("nc",MODE_PRIVATE);
        if((intent!=null && STOP.equals(intent.getAction())) || !prefs.contains("secret") ||
            (intent==null && !prefs.getBoolean("enabled",false))) {
            prefs.edit().putBoolean("enabled",false).apply();
            stopSelf(); return START_NOT_STICKY;
        }
        if(started) { nextBle=0;bleFailed=true;return START_STICKY; }
        started=true;
        wire=new Wire(prefs.getString("secret",""));
        NotificationManager nm=getSystemService(NotificationManager.class);
        nm.createNotificationChannel(new NotificationChannel(CHANNEL,"Relais actif",NotificationManager.IMPORTANCE_LOW));
        PendingIntent open=PendingIntent.getActivity(this,0,new Intent(this,Home.class),PendingIntent.FLAG_IMMUTABLE);
        PendingIntent stop=PendingIntent.getService(this,1,new Intent(this,Relay.class).setAction(STOP),PendingIntent.FLAG_IMMUTABLE);
        startForeground(23,new Notification.Builder(this,CHANNEL)
            .setSmallIcon(be.nicoclim.relay.R.drawable.status)
            .setContentTitle("Nico Clim · Relais actif")
            .setContentText("Wi-Fi et Bluetooth · Touchez pour gérer le relais")
            .setContentIntent(open).setOngoing(true)
            .addAction(new Notification.Action.Builder((android.graphics.drawable.Icon)null,"Arrêter le relais",stop).build())
            .build());
        prefs.edit().putBoolean("enabled",true).apply();
        try {
            cpu=getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK,"NicoClim:Relay");
            cpu.setReferenceCounted(false); cpu.acquire();
            radio=getApplicationContext().getSystemService(WifiManager.class)
                .createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF,"NicoClim:Local");
            radio.setReferenceCounted(false); radio.acquire();
        } catch(RuntimeException ignored) {}
        work=Executors.newSingleThreadScheduledExecutor();
        clients=new ThreadPoolExecutor(1,3,15,TimeUnit.SECONDS,new ArrayBlockingQueue<Runnable>(5));
        running=true;
        work.scheduleWithFixedDelay(()->{
            if(closed)return;
            try {manageWifi();}catch(Exception ex){wifi="Connexion à vérifier";}
            try {manageBle();}catch(Exception ex){bleFailed=true;ble="Autorisation ou Bluetooth à vérifier";nextBle=SystemClock.elapsedRealtime()+8000;}
            try {fireTimers();}catch(Exception ex){last="Vérifie les horaires";}
        },0,2,TimeUnit.SECONDS);
        return START_STICKY;
    }
    static String time(long millis){return new SimpleDateFormat("HH:mm",Locale.FRANCE).format(new Date(millis));}
    static boolean hasIR(Context c) {
        try {
            ConsumerIrManager ir=c.getSystemService(ConsumerIrManager.class);
            return ir!=null && ir.hasIrEmitter();
        }catch(Exception e){return false;}
    }
    static synchronized boolean sendIR(Context c,int cmd,int profile) {
        try {
            ConsumerIrManager ir=c.getSystemService(ConsumerIrManager.class);
            if(ir==null || !ir.hasIrEmitter())return false;
            ir.transmit(Remote.HZ,Remote.pulses(cmd,profile)); return true;
        }catch(Exception e){return false;}
    }
    private void fireTimers() {
        for(int op=6;op<=7;op++) {
            long t=prefs.getLong("due"+op,0L);
            long now=System.currentTimeMillis();
            if(t<=0 || now<t)continue;
            int cmd=prefs.getInt("action"+op,Remote.STOP);
            if(!prefs.edit().remove("due"+op).commit())continue;
            if(now-t>90000){last="Horaire dépassé · commande ignorée";continue;}
            boolean ok=sendIR(this,cmd,prefs.getInt("profile",0));
            last=time(now)+" · Minuterie · "+Remote.label(cmd)+(ok?" · IR émis":" · Échec IR");
        }
    }
    private int perform(int cmd,int profile,String path) {
        int op=cmd>>>21;
        if(closed)return Wire.BUSY;
        long now=System.currentTimeMillis();
        String id=wire.name+":"+currentId;
        // Réduit également le risque de double émission après un redémarrage du processus.
        if(prefs.contains(id))return Wire.OLD;
        SharedPreferences.Editor replay=prefs.edit();
        for(String k:prefs.getAll().keySet()) if(k.startsWith("NicoClim-") && prefs.getLong(k,0)<now-190000)replay.remove(k);
        if(!replay.putLong(id,now).commit())return Wire.BUSY;
        if(op>=6) {
            int mins=((cmd>>>10)&2047)-1;
            String name=op==6?"Marche":"Arrêt";
            if(mins<0) {
                if(!prefs.edit().remove("due"+op).commit())return Wire.BUSY;
                last=name+" programmée annulée";return Wire.SUCCESS;
            }
            Calendar at=Calendar.getInstance();
            at.set(Calendar.HOUR_OF_DAY,mins/60);at.set(Calendar.MINUTE,mins%60);
            at.set(Calendar.SECOND,0);at.set(Calendar.MILLISECOND,0);
            if(at.getTimeInMillis()<=now)at.add(Calendar.DAY_OF_MONTH,1);
            int next=op==6 ? (Remote.ON<<21)|(cmd&511) : Remote.STOP;
            long ts=at.getTimeInMillis();
            if(!prefs.edit().putLong("due"+op,ts).putInt("action"+op,next).commit())return Wire.BUSY;
            last=path+" · "+name+" à "+time(ts);return Wire.SUCCESS;
        }
        boolean ok=sendIR(this,cmd,profile);
        last=time(now)+" · "+path+" · "+Remote.label(cmd)+(ok?" · IR émis":" · Échec IR");
        return ok?Wire.SUCCESS:Wire.IR_ERROR;
    }
    private String currentId;
    private byte[] handle(byte[] b,String path) {
        if(closed)return null;
        int profile=prefs.getInt("profile",0);
        currentId=b.length==20?Wire.hex(b,8):"";
        return wire.execute(b,System.currentTimeMillis()/1000,profile,cmd->perform(cmd,profile,path));
    }
    static String localIP(Context c) {
        try {
            android.net.ConnectivityManager cm=c.getSystemService(android.net.ConnectivityManager.class);
            for(android.net.Network n: cm.getAllNetworks()) {
                android.net.NetworkCapabilities caps=cm.getNetworkCapabilities(n);
                android.net.LinkProperties lp=cm.getLinkProperties(n);
                if(caps==null||lp==null||!caps.hasTransport(android.net.NetworkCapabilities.TRANSPORT_WIFI)
                        ||!caps.hasCapability(android.net.NetworkCapabilities.NET_CAPABILITY_NOT_VPN))continue;
                for(android.net.LinkAddress a:lp.getLinkAddresses()) {
                    InetAddress address=a.getAddress();
                    if(address instanceof Inet4Address && !address.isLoopbackAddress())return address.getHostAddress();
                }
            }
        }catch(Exception ignored){}
        return "";
    }
    private void manageWifi() {
        if(SystemClock.elapsedRealtime()<nextNet)return;
        nextNet=SystemClock.elapsedRealtime()+3500;
        String address=localIP(this);
        if(!address.isEmpty()&&address.equals(ip)&&listener!=null&&!listener.isClosed())return;
        closeWifi();
        if(address.isEmpty()){wifi="En attente du Wi-Fi";return;}
        try {
            ServerSocket s=new ServerSocket(); listener=s;
            s.setReuseAddress(true);s.bind(new InetSocketAddress(InetAddress.getByName(address),Wire.PORT),5);
            ip=address;wifi=address;
            new Thread(()->{
                try {
                    while(!closed&&!s.isClosed()) {
                        Socket socket=s.accept();
                        try {clients.execute(()->client(socket));}catch(RejectedExecutionException e){socket.close();}
                    }
                }catch(IOException ignored){}finally{try{s.close();}catch(IOException ignored){}}
            },"NicoClim-WiFi").start();
            NsdServiceInfo info=new NsdServiceInfo();
            info.setServiceName(wire.name);info.setServiceType("_nicoclim._tcp.");info.setPort(Wire.PORT);
            registration=new NsdManager.RegistrationListener(){
                public void onRegistrationFailed(NsdServiceInfo i,int reason){if(!s.isClosed())wifi=address+" · IP directe";}
                public void onUnregistrationFailed(NsdServiceInfo i,int reason){}
                public void onServiceRegistered(NsdServiceInfo i){}
                public void onServiceUnregistered(NsdServiceInfo i){}
            };
            getSystemService(NsdManager.class).registerService(info,NsdManager.PROTOCOL_DNS_SD,registration);
        }catch(Exception ex){wifi=ip.isEmpty()?"Wi-Fi indisponible":ip+" · IP directe";}
    }
    private void client(Socket s) {
        try(Socket client=s) {
            client.setSoTimeout(1800);
            byte[] b=new byte[20]; new DataInputStream(client.getInputStream()).readFully(b);
            byte[] out=work.submit(()->handle(b,"Wi-Fi")).get(3,TimeUnit.SECONDS);
            if(out!=null)client.getOutputStream().write(out);
        } catch(Exception ignored){}
    }
    private void closeWifi() {
        if(listener!=null)try{listener.close();}catch(IOException ignored){}
        listener=null;ip="";
        if(registration!=null)try{getSystemService(NsdManager.class).unregisterService(registration);}catch(Exception ignored){}
        registration=null;
    }
    private void manageBle() {
        if(SystemClock.elapsedRealtime()<nextBle)return;
        if(Build.VERSION.SDK_INT>=31 && (checkSelfPermission("android.permission.BLUETOOTH_ADVERTISE")!=0 ||
            checkSelfPermission("android.permission.BLUETOOTH_CONNECT")!=0)) {
            ble="Permission requise";return;
        }
        BluetoothManager manager=getSystemService(BluetoothManager.class);
        BluetoothAdapter adapter=manager==null?null:manager.getAdapter();
        if(adapter==null||!adapter.isEnabled()){closeBle();ble="Active le Bluetooth";return;}
        if(gatt!=null && !bleFailed)return;
        closeBle();bleFailed=false;
        nextBle=SystemClock.elapsedRealtime()+5000;
        advertiser=adapter.getBluetoothLeAdvertiser();
        if(advertiser==null){ble="Diffusion BLE indisponible";return;}
        ble="Démarrage…";
        gatt=manager.openGattServer(this,callback);
        BluetoothGattService srv=new BluetoothGattService(wire.service,BluetoothGattService.SERVICE_TYPE_PRIMARY);
        srv.addCharacteristic(new BluetoothGattCharacteristic(Wire.IO,
          BluetoothGattCharacteristic.PROPERTY_WRITE|BluetoothGattCharacteristic.PROPERTY_READ,
          BluetoothGattCharacteristic.PERMISSION_WRITE|BluetoothGattCharacteristic.PERMISSION_READ));
        if(gatt==null||!gatt.addService(srv)){ble="Réessai en cours";bleFailed=true;}
    }
    private final AdvertiseCallback advertising=new AdvertiseCallback(){
        public void onStartSuccess(AdvertiseSettings settings){ble="Prêt";}
        public void onStartFailure(int error){ble="Échec BLE "+error;bleFailed=true;}
    };
    private void answer(BluetoothDevice d,int id,int status,byte[] response){
        BluetoothGattServer server=gatt;
        if(server!=null)try{server.sendResponse(d,id,status,0,response);}catch(Exception ignored){}
    }
    private final BluetoothGattServerCallback callback=new BluetoothGattServerCallback() {
        public void onServiceAdded(int status,BluetoothGattService service){
            if(closed || advertiser==null)return;
            try {
                if(status!=0){bleFailed=true;ble="Échec service "+status;return;}
                AdvertiseData data=new AdvertiseData.Builder().setIncludeDeviceName(false)
                    .addServiceUuid(new ParcelUuid(wire.service)).build();
                AdvertiseSettings config=new AdvertiseSettings.Builder().setConnectable(true)
                    .setAdvertiseMode(AdvertiseSettings.ADVERTISE_MODE_BALANCED)
                    .setTxPowerLevel(AdvertiseSettings.ADVERTISE_TX_POWER_MEDIUM).setTimeout(0).build();
                advertiser.startAdvertising(config,data,advertising);
            } catch(Exception e){bleFailed=true;ble="Échec de diffusion";}
        }
        public void onConnectionStateChange(BluetoothDevice d,int status,int state){
            if(state==BluetoothProfile.STATE_DISCONNECTED)answers.remove(d);
        }
        public void onCharacteristicWriteRequest(BluetoothDevice d,int id,BluetoothGattCharacteristic ch,
                boolean prepared,boolean needsReply,int off,byte[] v) {
            if(closed||prepared||off!=0||v==null||v.length!=20||!Wire.IO.equals(ch.getUuid())) {
                if(needsReply)answer(d,id,BluetoothGatt.GATT_FAILURE,null);
                return;
            }
            byte[] b=v.clone();
            try {
                work.execute(()->{
                    byte[] out=handle(b,"Bluetooth");
                    if(out==null)answers.remove(d);else answers.put(d,out);
                    if(needsReply)answer(d,id,out==null?BluetoothGatt.GATT_FAILURE:0,null);
                });
            }catch(RejectedExecutionException ignored){}
        }
        public void onCharacteristicReadRequest(BluetoothDevice d,int id,BluetoothGattCharacteristic ch,int off) {
            byte[] out=answers.get(d);
            if(off!=0||out==null||!Wire.IO.equals(ch.getUuid()))answer(d,id,BluetoothGatt.GATT_FAILURE,null);
            else answer(d,id,0,out);
        }
    };
    private void closeBle(){
        if(advertiser!=null)try{advertiser.stopAdvertising(advertising);}catch(Exception ignored){}
        advertiser=null;
        if(gatt!=null)try{gatt.close();}catch(Exception ignored){}
        gatt=null;answers.clear();
    }
    public void onDestroy(){
        closed=true;running=false;started=false;
        if(work!=null)work.shutdownNow();
        if(clients!=null)clients.shutdownNow();
        closeWifi();closeBle();wifi=ble="Inactif";
        if(cpu!=null&&cpu.isHeld())cpu.release();
        if(radio!=null&&radio.isHeld())radio.release();
        stopForeground(STOP_FOREGROUND_REMOVE);
        super.onDestroy();
    }
}
