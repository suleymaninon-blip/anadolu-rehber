import numpy as np, subprocess, sys
from PIL import Image
im=Image.open('f2.jpg').convert('RGB')
W,H=1280,720; N=240
p=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-i',sys.argv[1],'-map','0:v','-map','1:a','-t','10','-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-c:a','aac','sahne4.mp4'],stdin=subprocess.PIPE)
xs=np.arange(W)
def ease(u): return u*u*(3-2*u)
for f in range(N):
    u=ease(f/(N-1))
    cw=1640-200*u; ch=cw*9/16
    x0=20+380*u; y0=150+100*u
    s=cw/W
    fr=im.transform((W,H),Image.AFFINE,(s,0,x0,0,s,y0),resample=Image.BICUBIC)
    a=np.asarray(fr).astype(np.float32)
    pos=-300+1900*f/(N-1)
    g=np.exp(-((xs-pos)/280.0)**2)[None,:,None]
    a=a*(1+g*np.array([0.20,0.13,-0.02]))
    p.stdin.write(np.clip(a,0,255).astype(np.uint8).tobytes())
p.stdin.close(); p.wait()
