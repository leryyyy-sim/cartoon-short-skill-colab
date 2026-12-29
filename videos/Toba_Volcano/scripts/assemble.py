# Clips + voice + subtitles + title -> final.mp4 (1080x1920, 30 fps).
# clips/01.mp4, 02a.mp4, 02b.mp4 ... 07b.mp4, 08.mp4. Without a "b" clip the "a" clip is slowed over the whole scene.
# SMOOTH=0 skips the in-between frames (fast test). CLIPS=<folder> OUT=<file> python3 scripts/assemble.py
# K4=<weights file> PY=<python with openvino> makes the 2160x3840 version: the same parts, every frame redrawn by upscale.py
import json,os,re,subprocess
from concurrent.futures import ThreadPoolExecutor
C=os.environ.get('CLIPS','clips'); OUT=os.environ.get('OUT','final.mp4'); K4=os.environ.get('K4'); T=os.environ.get('TMP_DIR','parts4k' if K4 else 'parts'); os.makedirs(T,exist_ok=True)
d=json.load(open('audio/words.json')); W=d['words']; total=d['total']
script=open('voice_text.txt').read().split(); script=[w for w in script if w!='—']
# the recogniser writes numbers as digits ("74" = two words); everything else is one to one
toks=[x for x in W if re.search(r'\w',x['w'])]; al=[]; i=0
for x in toks:
  k=2 if x['w']=='74' or 'вулкантоб' in x['w'] else 1; st=(x['b']-x['a'])/k
  for j in range(k): al.append((script[i],round(x['a']+j*st,2),round(x['a']+(j+1)*st,2))); i+=1
assert i==len(script),(i,len(script))
first=lambda w,n=0:[a for q,a,_ in al if q==w][n]
END=al[-5][1]                    # "И всё это было правдой."
TALK=2.85                        # second of clip 08 where he starts to speak
b=[0,first('Семьдесят')-.45,first('Это')-.12,first('Солнце')-.12,first('По')-.12,first('Но')-.12,first('Так')-.12,END-1.45,total]
X=.5; soft={0,6}                 # dissolves into the dream and out of it
TRIM={'03a':(0,3.6),'06a':(0,4.25)}
FPS=30
jobs=[]
for s in range(8):
  a,e=b[s],b[s+1]; n=f'{s+1:02d}'; L=e-a+(X if s in soft else 0)
  fs=['01a','01b','01c'] if s==0 else [n] if s==7 else [n+'a',n+'b']
  jobs.append((n,fs,round(L*FPS)))
R8=max(1,(b[8]-END)/(5.02-TALK))                   # the last clip is slowed so that it moves until the very end
TRIM['08']=(TALK-(END-b[7])/R8,5.04)
def dur(p): return float(subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
# "Небо потемнело": the light goes down at the end of scene 3
DARK=",eq=eval=frame:gamma='1-0.36*clip((t-3.2)/1.7,0,1)':saturation='1-0.4*clip((t-3.2)/1.7,0,1)'"
# a slow push-in while he falls asleep
RATE={'08':R8}
VIS=21                           # frames of the dissolve in which the volcano appears in the campfire
OPEN=[159,168]                    # frames of clips 01a and 01b; 01c takes the rest
ZOOM=",scale=2160:3840,zoompan=z='1+0.2*pow(clip((on-80)/100,0,1),2)*(3-2*clip((on-80)/100,0,1))':x='(iw-iw/zoom)*0.45':y='(ih-ih/zoom)*0.4':d=1:s=1080x1920:fps=30"
def part(q):
  name,m=q; p=f'{C}/{name}.mp4'; i0,i1=TRIM.get(name,(0,dur(p))); L=i1-i0; r=RATE.get(name,m/FPS/L)
  mi=f'minterpolate=fps={FPS}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none' if os.environ.get('SMOOTH','1')=='1' else f'fps={FPS}'
  base=f'trim={i0:.3f}:{i1:.3f},setpts={r:.5f}*(PTS-STARTPTS),{mi},tpad=stop_mode=clone:stop_duration=2,trim=end_frame={m},setpts=PTS-STARTPTS'
  if K4:
    low=f'{T}/low_{name}.mkv'
    if not os.path.exists(low): subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-vf',base+',format=yuv420p','-an','-frames:v',str(m),'-crf','6','-preset','veryfast',low+'.tmp.mkv'],check=True); os.replace(low+'.tmp.mkv',low)
    return name
  vf=f'trim={i0:.3f}:{i1:.3f},setpts={r:.5f}*(PTS-STARTPTS),{mi},tpad=stop_mode=clone:stop_duration=2,trim=end_frame={m},setpts=PTS-STARTPTS,scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,unsharp=5:5:0.5{DARK if name=="03b" else ZOOM if name=="01c" else ""},setsar=1,format=yuv420p'
  subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-vf',vf,'-an','-frames:v',str(m),'-crf','13','-preset','fast',f'{T}/{name}.tmp.mp4'],check=True); os.replace(f'{T}/{name}.tmp.mp4',f'{T}/{name}.mp4')
  return f'{name} x{r:.2f}'
parts=[]
for n,fs,N in jobs:
  if fs[0]=='01a': parts+=[('01a',OPEN[0]),('01b',OPEN[1]),('01c',N-sum(OPEN)+VIS)]; continue
  left=N
  for k,q in enumerate(fs):
    if len(fs)==2 and k==0:
      l=[TRIM.get(z,(0,5.04))[1]-TRIM.get(z,(0,5.04))[0] for z in fs]; m=round(N*l[0]/sum(l))
    else: m=left
    left-=m; parts.append((q,m))
only=os.environ.get('ONLY'); todo=[q for q in parts if not only or q[0] in only.split(',')]
if os.environ.get('PLAN'): print([(q,m,round(m/FPS,2)) for q,m in parts]); raise SystemExit
# finished parts are kept; FORCE=1 makes them again
todo=[q for q in todo if os.environ.get('FORCE') or not os.path.exists(f'{T}/{q[0]}.mp4')]
with ThreadPoolExecutor(4) as ex: print(*ex.map(part,todo),flush=True)
if K4:
  for name,m in todo:
    vf='scale=2160:3840:force_original_aspect_ratio=increase:flags=area,crop=2160:3840'+(DARK if name=='03b' else '')
    if name=='01c': vf='scale=2160:3840:force_original_aspect_ratio=increase:flags=area,crop=2160:3840'+ZOOM.replace('2160:3840','4320:7680').replace('1080x1920','2160x3840')
    subprocess.run([os.environ['PY'],'scripts/upscale.py',K4,f'{T}/low_{name}.mkv',f'{T}/{name}.tmp.mp4',vf],check=True); os.replace(f'{T}/{name}.tmp.mp4',f'{T}/{name}.mp4')
if only: raise SystemExit
# join the clips of a scene
subprocess.run(['ffmpeg','-v','error','-y','-i',f'{T}/01a.mp4','-i',f'{T}/01b.mp4','-i',f'{T}/01c.mp4','-filter_complex',
  f'[0:v][1:v]concat=n=2:v=1,fps=30,settb=AVTB[p];[2:v]settb=AVTB[q];[p][q]xfade=transition=fade:duration={VIS/FPS}:offset={(sum(OPEN)-VIS)/FPS:.4f},format=yuv420p[v]','-map','[v]','-crf','13','-preset','fast',f'{T}/01.mp4'],check=True)
for n,fs,N in jobs:
  if len(fs)==2:
    open(f'{T}/{n}.txt','w').write(''.join(f"file '{q}.mp4'\n" for q in fs))
    subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',f'{T}/{n}.txt','-c','copy',f'{T}/{n}.mp4'],check=True)
# subtitles: up to three words, never across a pause or a sentence end
G=[];g=[]
for w,a,e in al:
  if g and (len(g)>=3 or len(' '.join(q[0] for q in g)+w)>19 or a-g[-1][2]>.25 or re.search(r'[.?!:,»]$',g[-1][0])): G.append(g); g=[]
  g.append((w,a,e))
G.append(g)
# no lonely one-word tail like "лет." after "половиной миллиона"
k=1
while k<len(G):
  p,q=G[k-1],G[k]
  if len(q)==1 and len(q[0][0])<=9 and not re.search(r'[.?!:,»]$',p[-1][0]) and len(p)>1 and len(p[-1][0]+q[0][0])<18: q.insert(0,p.pop())
  k+=1
ts=lambda t:f'{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}'
ass='''[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: S,TobaDisplay,96,&H00DCF3FF,&H0,&H0030171B,&H0,0,0,0,0,100,100,0,0,1,7,0,2,60,60,360,1
Style: T,TobaDisplay,122,&H0084D5FF,&H0,&H0030171B,&H0,0,0,0,0,100,100,0,0,1,9,0,8,50,50,95,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
'''
ass+=f'Dialogue: 1,{ts(0)},{ts(3.9)},T,,0,0,0,,{{\\fad(0,250)}}ПОЧТИ\\NКОНЕЦ СВЕТА\n'
for k,g in enumerate(G):
  e=min(g[-1][2]+.3,G[k+1][0][1] if k+1<len(G) else total)
  ass+=f"Dialogue: 0,{ts(g[0][1])},{ts(e)},S,,0,0,0,,{' '.join(q[0] for q in g)}\n"
open(f'{T}/subs.ass','w').write(ass)
off=[0];acc=0; f='';prev='[0:v]'
for s in range(1,8):
  acc+=jobs[s-1][2]/FPS
  if s-1 in soft: acc-=X; f+=f'{prev}[{s}:v]xfade=transition=fade:duration={X}:offset={acc:.4f}[m{s}];'
  else: f+=f'{prev}[{s}:v]concat=n=2:v=1,fps=30,settb=AVTB[m{s}];'
  prev=f'[m{s}]'
f=''.join(f'[{s}:v]settb=AVTB[c{s}];' for s in range(8))+re.sub(r'\[(\d):v\](?!settb)',r'[c\1]',f)
f+=f'{prev}ass={T}/subs.ass:fontsdir=fonts[v]'
subprocess.run(['ffmpeg','-v','error','-y']+sum([['-i',f'{T}/{s+1:02d}.mp4'] for s in range(8)],[])+['-i','audio/voice_cut.wav','-filter_complex',f,'-map','[v]','-map','8:a','-c:v','libx264','-crf',os.environ.get('CRF','19'),'-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',str(total),'-movflags','+faststart',OUT],check=True)
print('scenes start',[round(x,2) for x in b]); print(OUT)
