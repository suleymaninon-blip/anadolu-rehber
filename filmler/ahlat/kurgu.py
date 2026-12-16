import subprocess,sys
U='/root/.claude/uploads/9f27b53d-87e9-5223-be32-d7934113bcd5/'
K=[U+'9d8f3bd3-gemini_generated_video_1.mp4']  # placeholder
SIRA=['da87b87a-gemini_generated_video_5.mp4','bfa3a512-gemini_generated_video_4.mp4','1795a4a5-gemini_generated_video_3.mp4','/tmp/claude-0/s/229094107549/scratchpad/ahlat/sahne4.mp4','9d8f3bd3-gemini_generated_video_1.mp4','696ced42-gemini_generated_video.mp4']
A='/tmp/claude-0/s/229094107549/scratchpad/ahlat/'
L=9.53; X=0.6
dil=sys.argv[1]; tempo=float(sys.argv[2])
inp=[]; f=[]
for i,s in enumerate(SIRA):
    inp+=['-ss','0.25','-t',str(L),'-i',s if s.startswith('/') else U+s]
    f.append(f'[{i}:v]scale=1280:720,fps=24,format=yuv420p,setsar=1[v{i}]')
    f.append(f'[{i}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.35[a{i}]')
inp+=['-ss',str(59.917-6.4),'-t','6.4','-i','/home/user/anadolu-rehber/assets/film/side-en.mp4']
f.append('[6:v]fps=24,format=yuv420p,setsar=1[v6]')
prev='v0'; off=0
for i in range(1,7):
    off+= (L if i<7 else 0)-X if i==1 else L-X
    f.append(f'[{prev}][v{i}]xfade=transition=fade:duration={X}:offset={off:.3f}[x{i}]'); prev=f'x{i}'
# ortam
pa='a0'
for i in range(1,6):
    f.append(f'[{pa}][a{i}]acrossfade=d={X}[c{i}]'); pa=f'c{i}'
f.append(f'[{pa}]apad=whole_dur=60,afade=t=out:st=52:d=3[ortam]')
# anlatım
n=7; nar=[]
inp+=['-i','/home/user/anadolu-rehber/assets/muzik/sinema.mp3']; mi=n; n+=1
t=1.0; parts=[]
import json
for k in range(1,7):
    w=A+f'ses/{dil}{k}.wav'
    d=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',w],capture_output=True,text=True).stdout)/tempo
    inp+=['-i',w]
    f.append(f'[{n}:a]atempo={tempo},aformat=sample_rates=44100:channel_layouts=stereo,adelay={int(t*1000)}|{int(t*1000)}[n{k}]')
    parts.append(f'[n{k}]'); print(dil,k,round(t,2),round(t+d,2)); t+=d+0.45; n+=1
f.append(''.join(parts)+f'amix=inputs=6:normalize=0[anlat]')
f.append(f'[{mi}:a]atrim=0:60,volume=0.22,afade=t=in:d=2,afade=t=out:st=56:d=4[muz]')
f.append('[anlat]asplit[an1][an2]')
f.append('[muz][an1]sidechaincompress=threshold=0.05:ratio=4:release=400[muzd]')
f.append('[an2][muzd][ortam]amix=inputs=3:normalize=0,atrim=0:59.98,loudnorm=I=-20.5:TP=-1.5[aout]')
cmd=['ffmpeg','-loglevel','error','-y']+inp+['-filter_complex',';'.join(f),'-map',f'[{prev}]','-map','[aout]','-t','59.98','-c:v','libx264','-crf','20','-preset','medium','-c:a','aac','-b:a','160k','-movflags','+faststart',A+f'ahlat-taslak-{dil}.mp4']
r=subprocess.run(cmd,capture_output=True,text=True); print(r.stderr[-1500:])
