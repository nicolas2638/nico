package be.nicoclim.relay;

import java.util.Arrays;

/** Formats IR candidats. Les profils ne sont jamais essayés automatiquement. */
final class Remote {
    static final String[] NAMES={"Coolix 24", "Midea 48", "Midea 48 B"};
    static final String[] MODES={"Froid", "Déshumidification", "Auto", "Chauffage", "Ventilation"};
    private static final int[] TEMP={0,1,3,2,6,7,5,4,12,13,9,8,10,11};
    private static final int[] FAN={5,4,2,1};
    static final int HZ=38000;
    static final int PING=0, ON=1, OFF=2, SWING=3, TURBO=4, LIGHT=5, PLAN_ON=6, PLAN_OFF=7;
    static final int TEST = (ON<<21) | (4<<6) | (1<<4) | 7; // ventilation douce
    static final int STOP = OFF<<21;

    static boolean valid(int cmd) {
        int op=cmd>>>21;
        if(op>7 || (cmd&0x200)!=0 || ((cmd>>>6)&7)>4 || (cmd&15)>13) return false;
        int time=(cmd>>>10)&2047;
        return time <= (op>=PLAN_ON ? 1440 : 0);
    }
    static String label(int cmd) {
        switch(cmd>>>21) {
            case OFF:return "Arrêt";
            case SWING:return "Oscillation";
            case TURBO:return "Turbo";
            case LIGHT:return "Affichage";
            case PING:return "Test de liaison";
            default:
                int m=(cmd>>>6)&7;
                return MODES[m]+(m==4 ? "" : " · "+(17+(cmd&15))+" °C");
        }
    }
    static int[] bytes(int cmd, int profile) {
        int op=cmd>>>21, mode=(cmd>>>6)&7, fan=(cmd>>>4)&3, temp=cmd&15;
        if(!valid(cmd) || op<ON || op>LIGHT || profile<0 || profile>=NAMES.length)
            throw new IllegalArgumentException("Commande invalide");
        if(mode==1 || mode==2) fan=0;
        if(profile==0) {
            int value;
            switch(op) {
                case OFF: value=0xb27be0; break;
                case SWING: value=0xb26be0; break;
                case TURBO: value=0xb5f5a2; break;
                case LIGHT: value=0xb5f5a5; break;
                default:
                    int speed=(mode==1 || mode==2)?0:FAN[fan];
                    int settings=mode==4 ? 0xe4 : TEMP[temp]<<4 | mode<<2;
                    value=0xb21f00 | speed<<13 | settings;
            }
            int[] block=new int[6];
            for(int i=0;i<3;i++) {
                block[2*i]=(value>>>(16-8*i))&255;
                block[2*i+1]=255^block[2*i];
            }
            return block;
        }
        int[] block={0xa1, (op==ON?128:0) | (profile==2?32:0) | fan<<3 | mode,
                      64+temp, 255, 255, 0};
        if(op>=SWING) {
            block[0]=0xa2;
            block[1]=op==SWING?1:op==TURBO?9:8;
            block[2]=255;
        }
        int sum=0;
        for(int i=0;i<5;i++) sum+=Integer.reverse(block[i])>>>24;
        block[5]=Integer.reverse(-sum)>>>24;
        return block;
    }
    static int[] pulses(int cmd, int profile) {
        int[] frame=bytes(cmd,profile);
        boolean coolix=profile==0;
        int unit=coolix?552:560;
        int[] out=new int[200]; int i=0;
        for(int r=0;r<2;r++) {
            out[i++]=coolix?4692:4480; out[i++]=coolix?4416:4480;
            for(int value:frame) {
                if(r==1 && !coolix) value^=255;
                for(int bit=7;bit>=0;bit--) {
                    out[i++]=unit;
                    out[i++]=((value>>bit)&1)==1 ? unit*3 : unit;
                }
            }
            out[i++]=unit;
            out[i++]=coolix?5244:5600;
        }
        return Arrays.copyOf(out,i);
    }
}
