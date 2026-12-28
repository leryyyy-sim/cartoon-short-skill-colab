# Take 2 of the recording (79.9 s to the end), long pauses shortened, speech itself untouched.
# Speech is played 5 % faster to stay near 75 s. Leaves room for Kairat before the story and after the last words. Writes audio/voice_cut.wav and audio/words.json.
import json,re,subprocess,sys
SRC='audio/voice.mp3'; A,B=79.70,158.85; KEEP=.22; INTRO=1.1; AFTER1=2.0; BEFORE_END=.9; TAIL=1.9; TEMPO=1.05
log=subprocess.run(['ffmpeg','-hide_banner','-nostats','-ss',str(A),'-t',str(B-A),'-i',SRC,'-af','silencedetect=n=-42dB:d=0.27','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: (-?[\d.]+)',log)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
dur=B-A; sil=list(zip(st,en+[dur]*(len(st)-len(en)))); speech=[]; p=0
for a,b in sil:
  if a-p>.05: speech.append((max(0,p-.05),a+.07))
  p=b
if dur-p>.05: speech.append((max(0,p-.05),dur))
out=[];t=INTRO;n=len(speech)
for i,(a,b) in enumerate(speech):
  if i==1: t+=AFTER1-KEEP
  if i==n-1: t+=BEFORE_END-KEEP
  out.append((a,b,t)); t+=b-a+KEEP-.12
total=round(t-(KEEP-.12)+TAIL,2)
f=''.join(f"[0:a]atrim={a+A:.3f}:{b+A:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b-a-.03:.3f}:d=0.03,adelay={int(s*1000)}:all=1[a{i}];" for i,(a,b,s) in enumerate(out))
f+=''.join(f'[a{i}]' for i in range(n))+f'amix={n}:normalize=0,volume=5dB,alimiter=limit=0.89:level=0,apad,atrim=0:{total},atempo={TEMPO},aresample=48000[o]'
subprocess.run(['ffmpeg','-v','error','-y','-i',SRC,'-filter_complex',f,'-map','[o]','audio/voice_cut.wav'],check=True)
w=json.load(open(sys.argv[1])); w=w if isinstance(w,list) else w['words']; W=[]
for x in w:
  if x['a']<79.8: continue
  r=x['a']-A
  a,b,s=min(out,key=lambda o:0 if o[0]<=r<=o[1] else min(abs(r-o[0]),abs(r-o[1])))
  W.append({'w':x['w'].strip(),'a':round(s+min(max(r-a,0),b-a),2),'b':round(s+min(max(x['b']-A-a,0),b-a),2)})
for x in W: x['a']=round(x['a']/TEMPO,2); x['b']=round(x['b']/TEMPO,2)
total=round(total/TEMPO,2)
json.dump({'total':total,'words':W},open('audio/words.json','w'),ensure_ascii=False)
print('total',total,'segments',n)
o='';p=0
for x in W:
  if x['a']-p>.2 or re.search(r'[.?!]$',o.strip()[-1:]): o+=f"\n{x['a']:.2f} "
  o+=x['w']+' '; p=x['b']
print(o,p)
