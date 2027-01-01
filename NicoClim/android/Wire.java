package be.nicoclim.relay;

import java.nio.ByteBuffer;
import java.security.*;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.util.*;

/** Une trame tient dans une écriture BLE même avec le MTU par défaut. */
final class Wire {
    static final int PORT=48321;
    static final int SUCCESS=0, IR_ERROR=1, CLOCK=2, INVALID=3, BUSY=4, OLD=5;
    static final UUID IO=UUID.fromString("6d62acb3-a7c4-402b-96ee-240f68acc502");
    final UUID service;
    final String name;
    private final byte[] key;
    Wire(String secret) {
        if(!secret.matches("(?i)[a-f0-9]{32}")) throw new IllegalArgumentException();
        key=new byte[16];
        for(int i=0;i<16;i++) key[i]=(byte) Integer.parseInt(secret.substring(2*i,2*i+2),16);
        try {
            ByteBuffer d=ByteBuffer.wrap(MessageDigest.getInstance("SHA-256").digest(key));
            service=new UUID(d.getLong(),d.getLong());
            name="NicoClim-"+service.toString().substring(0,8);
        } catch(GeneralSecurityException e){throw new IllegalStateException(e);}
    }
    static String newKey() {
        byte[] key=new byte[16];new SecureRandom().nextBytes(key);return hex(key,16);
    }
    static String hex(byte[] b,int length) {
        StringBuilder s=new StringBuilder();
        for(int i=0;i<length;i++)s.append(Integer.toHexString((b[i]&255)+256).substring(1));
        return s.toString();
    }
    byte[] tag(byte kind,byte[] req,byte[] reply) {
        try {
            Mac h=Mac.getInstance("HmacSHA256");
            h.init(new SecretKeySpec(key,"HmacSHA256")); h.update(kind); h.update(req,0,8);
            if(reply!=null)h.update(reply,0,8);
            return Arrays.copyOf(h.doFinal(),12);
        } catch(GeneralSecurityException e) {throw new IllegalStateException(e);}
    }
    boolean authentic(byte[] request) {
        return request.length==20 && MessageDigest.isEqual(Arrays.copyOfRange(request,8,20),tag((byte)1,request,null));
    }
    static long seconds(byte[] request){return ByteBuffer.wrap(request).getInt()&0xffffffffL;}
    static int command(byte[] request){return ByteBuffer.wrap(request).getInt(4)&0xffffff;}
    byte[] reply(byte[] request,int result,int profile) {
        byte[] b=Arrays.copyOf(request,20);
        b[5]=(byte)result; b[6]=(byte)profile;b[7]=1;
        System.arraycopy(tag((byte)2,request,b),0,b,8,12);return b;
    }
    interface Action {int run(int command);}
    private static final class Recent {
        final long until; final byte[] answer;
        Recent(long u,byte[] a){until=u;answer=a;}
    }
    private final Map<String,Recent> recent=new LinkedHashMap<>();
    // Les deux transports passent par la même file. Un nouvel essai récupère le reçu initial.
    synchronized byte[] execute(byte[] b,long now,int profile, Action action) {
        if(!authentic(b)) return null;
        if(Math.abs(seconds(b)-now)>90) return reply(b,CLOCK,profile);
        String id=hex(b,8);
        recent.values().removeIf(t->t.until<now);
        Recent hit=recent.get(id);
        if(hit!=null) return hit.answer;
        if(recent.size()>=256) return reply(b,BUSY,profile);
        int cmd=command(b), result;
        if(!Remote.valid(cmd)) result=INVALID;
        else if(cmd==0) result=SUCCESS;
        else {
            try {result=action.run(cmd);}
            catch(RuntimeException e){result=IR_ERROR;}
        }
        byte[] answer=reply(b,result,profile);
        recent.put(id,new Recent(seconds(b)+90,answer));
        return answer;
    }
}
