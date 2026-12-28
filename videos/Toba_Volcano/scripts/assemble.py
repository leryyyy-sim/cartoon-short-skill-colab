# Clips + voice + subtitles + title -> final.mp4 (1080x1920, 30 fps).
# clips/01.mp4, 02a.mp4, 02b.mp4 ... 07b.mp4, 08.mp4. Without a "b" clip the "a" clip is slowed over the whole scene.
# SMOOTH=0 skips the in-between frames (fast test). CLIPS=<folder> OUT=<file> python3 scripts/assemble.py
import json,os,re,subprocess
from concurrent.futures import ThreadPoolExecutor
C=os.environ.get('CLIPS','clips'); OUT=os.environ.get('OUT','final.mp4'); T=os.environ.get('TMP_DIR','parts'); os.makedirs(T,exist_ok=True)
d=json.load(open('audio/words.json')); W=d['words']; total=d['total']
script=open('voice_text.txt').read().split(); script=[w for w in script if w!='—']
# the recogniser wrote "74" for two words; everything else is one to one
toks=[x for x in W if re.search(r'\w',x['w'])]; al=[]; i=0
for x in toks:
  if x['w']=='74': m=(x['a']+x['b'])/2; al+= [(script[i],x['a'],m),(script[i+1],m,x['b'])]; i+=2
  else: al.append((script[i],x['a'],x['b'])); i+=1
assert i==len(script),(i,len(script))
at=lambda word,n=1:[a for w,a,_ in al if w.lower().startswith(word)][n-1]
b=[0,at('семьдесят')-.25,[a for w,a,_ in al if w=='Это'][0]-.15,at('солнце')-.12,[a for w,a,_ in al if w=='По'][0]-.15 if False else [a for w,a,_ in al if w=='По'][0]-.15,[a for w,a,_ in al if w=='Но'][0]-.15,[a for w,a,_ in al if w=='Так'][0]-.15,al[-5][1]-1.0,total]
X=.5; soft={0,6}  # dissolves into the dream and out of it
jobs=[]
for s in range(8):
  a,e=b[s],b[s+1]; n=f'{s+1:02d}'; L=e-a+(X if s in soft else 0)
  fs=[f'{C}/{n}.mp4'] if s in(0,7) else [p for p in(f'{C}/{n}a.mp4',f'{C}/{n}b.mp4') if os.path.exists(p)]
  assert fs and all(os.path.exists(p) for p in fs),f'no clip for scene {n}'
  jobs.append((n,fs,round(L*30)))
def dur(p): return float(subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','format=duration','-of','csv=p=0',p],capture_output=True,text=True).stdout)
def scene(j):
  n,fs,N=j; cmd=['ffmpeg','-v','error','-y']; f=''; left=N
  for k,p in enumerate(fs):
    cmd+=['-i',p]; m=round(left/(len(fs)-k)); left-=m; r=max(1,m/30/dur(p)); 
    slow=f'setpts={r:.4f}*(PTS-STARTPTS),'+('minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1,' if r>1.03 and os.environ.get('SMOOTH','1')=='1' else '')
    f+=f'[{k}:v]scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920,{slow}fps=30,tpad=stop_mode=clone:stop_duration=2,trim=end_frame={m},setpts=PTS-STARTPTS,setsar=1,format=yuv420p[v{k}];'
    print(n,p,'slowed x%.2f'%r,flush=True)
  f+=''.join(f'[v{k}]' for k in range(len(fs)))+f'concat=n={len(fs)}:v=1[v]'
  subprocess.run(cmd+['-filter_complex',f,'-map','[v]','-crf','14','-preset','fast',f'{T}/{n}.mp4'],check=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(scene,jobs))
# subtitles: up to three words, never across a pause or a sentence end
G=[];g=[]
for w,a,e in al:
  if g and (len(g)>=3 or len(' '.join(q[0] for q in g)+w)>19 or a-g[-1][2]>.25 or re.search(r'[.?!:,»]$',g[-1][0])): G.append(g); g=[]
  g.append((w,a,e))
G.append(g)
ts=lambda t:f'{int(t//3600)}:{int(t%3600//60):02d}:{t%60:05.2f}'
ass='''[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding
Style: S,TobaDisplay,96,&H00DCF3FF,&H0,&H0030171B,&H0,0,0,0,0,100,100,0,0,1,7,0,2,60,60,470,1
Style: T,TobaDisplay,150,&H0084D5FF,&H0,&H0030171B,&H0,0,0,0,0,100,100,0,0,1,9,0,8,50,50,250,1
[Events]
Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text
'''
ass+=f'Dialogue: 1,{ts(0)},{ts(3.9)},T,,0,0,0,,{{\\fad(0,250)}}ПОЧТИ\\NКОНЕЦ СВЕТА\n'
for k,g in enumerate(G):
  e=min(g[-1][2]+.25,G[k+1][0][1] if k+1<len(G) else total)
  ass+=f"Dialogue: 0,{ts(g[0][1])},{ts(e)},S,,0,0,0,,{' '.join(q[0] for q in g)}\n"
open(f'{T}/subs.ass','w').write(ass)
off=[0];acc=0; f='';prev='[0:v]'
for s in range(1,8):
  acc+=jobs[s-1][2]/30
  if s-1 in soft: acc-=X; f+=f'{prev}[{s}:v]xfade=transition=fade:duration={X}:offset={acc:.4f}[m{s}];'
  else: f+=f'{prev}[{s}:v]concat=n=2:v=1,fps=30,settb=AVTB[m{s}];'
  prev=f'[m{s}]'
f=''.join(f'[{s}:v]settb=AVTB[c{s}];' for s in range(8))+re.sub(r'\[(\d):v\](?!settb)',r'[c\1]',f)
f+=f'{prev}ass={T}/subs.ass:fontsdir=fonts[v]'
subprocess.run(['ffmpeg','-v','error','-y']+sum([['-i',f'{T}/{s+1:02d}.mp4'] for s in range(8)],[])+['-i','audio/voice_cut.wav','-filter_complex',f,'-map','[v]','-map','8:a','-c:v','libx264','-crf','17','-preset','medium','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-t',str(total),'-movflags','+faststart',OUT],check=True)
print('scenes start',[round(x,2) for x in b]); print(OUT)
