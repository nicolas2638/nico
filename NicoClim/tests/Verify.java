package be.nicoclim.relay;

import java.util.Arrays;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;
public class Verify {
    static void check(boolean ok){if(!ok)throw new AssertionError();}
    public static void main(String[] args) throws Exception {
        Wire w=new Wire("000102030405060708090a0b0c0d0e0f");
        check(w.service.toString().equals("be45cb26-05bf-36be-bde6-84841a28f0fd"));
        byte[] b=new byte[20];String src="66372800a52000078ff5df33ceaede0b6553ff31";
        for(int i=0;i<20;i++)b[i]=(byte)Integer.parseInt(src.substring(i*2,i*2+2),16);
        check(w.authentic(b) && Wire.command(b)==(1<<21|7));
        AtomicInteger hits=new AtomicInteger();
        Wire.Action run=cmd->{hits.incrementAndGet();return 0;};
        Callable<byte[]> wifi=()->w.execute(b,Wire.seconds(b),0,run);
        ExecutorService pool=Executors.newFixedThreadPool(2);
        Future<byte[]> a=pool.submit(wifi),c=pool.submit(wifi);
        pool.shutdown();
        check(Arrays.equals(a.get(),c.get())&&hits.get()==1);
        check(Wire.hex(a.get(),20).equals("66372800a5000001557aab2c113fb385d0c5c671"));
        check(w.execute(b,Wire.seconds(b)+91,0,run)[5]==Wire.CLOCK);
        b[7]^=1;check(w.execute(b,Wire.seconds(b),0,run)==null && hits.get()==1);
        check(!Remote.valid(15) && !Remote.valid(5<<6) && !Remote.valid((7<<21)|(1441<<10)));
        check(Remote.valid((6<<21)|(1440<<10)|13));
        check(Arrays.equals(Remote.bytes((1<<21)|7,0),new int[]{0xb2,0x4d,0xbf,0x40,0x40,0xbf}));
        check(Arrays.equals(Remote.bytes(Remote.STOP,0),new int[]{0xb2,0x4d,0x7b,0x84,0xe0,0x1f}));
        check(Arrays.equals(Remote.bytes(Remote.SWING<<21,1),new int[]{162,1,255,255,255,124}));
        check(Arrays.equals(Remote.bytes(Remote.LIGHT<<21,1),new int[]{162,8,255,255,255,117}));
        int n=0;
        for(int p=0;p<3;p++)for(int t=0;t<14;t++)for(int m=0;m<5;m++)for(int f=0;f<4;f++)
          for(int op=1;op<=5;op++){
            int cmd=op<<21|m<<6|f<<4|t;
            int[] pulse=Remote.pulses(cmd,p);
            int total=0;for(int u:pulse){check(u>0);total+=u;}
            check(total<2000000 && pulse.length==200);
            for(int i=3;i<99;i+=2)check((pulse[i]==pulse[i+100])==(p==0));
            n++;
          }
        System.out.println("OK · "+n+" configurations de trames IR · intégrité, horloge et doublon simultané Wi-Fi/BLE");
    }
}
