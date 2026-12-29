# audio/voice3.mp3 -> audio/voice_cut.wav + audio/words.json. Only the pauses are shortened (and speech is played TEMPO faster).
# Usage: voice.py <recognised words json>
import json,re,subprocess,sys
SRC='audio/voice3.mp3'; KEEP=.23; LEAD=.12; TAIL=.75; TEMPO=1.08
GAP={13.78:.4, 18.32:1.0, 93.46:1.45}  # source time of a word -> pause before it: he falls asleep; he wakes up
raw=json.load(open(sys.argv[1])); raw=raw if isinstance(raw,list) else raw['words']
dur=float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',SRC],capture_output=True,text=True).stdout)
log=subprocess.run(['ffmpeg','-hide_banner','-nostats','-i',SRC,'-af','silencedetect=n=-42dB:d=0.27','-f','null','-'],capture_output=True,text=True).stderr
st=[float(x) for x in re.findall(r'silence_start: (-?[\d.]+)',log)]; en=[float(x) for x in re.findall(r'silence_end: ([\d.]+)',log)]
en+=[dur]*(len(st)-len(en)); speech=[];p=0
for a,b in list(zip(st,en))+[(dur,dur)]:
  if a-p>.05: speech.append((max(0,p-.05),min(dur,a+.07)))
  p=b
out=[];t=LEAD
for a,b in speech:
  if out:
    g=next((v for k,v in GAP.items() if abs(k-a)<.35),KEEP); t+=g-.12
  out.append((a,b,t)); t+=b-a
total=t-.07+TAIL; n=len(out)
f=''.join(f"[0:a]atrim={a:.3f}:{b:.3f},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={b-a-.03:.3f}:d=0.03,adelay={int(s*1000)}:all=1[a{i}];" for i,(a,b,s) in enumerate(out))
f+=''.join(f'[a{i}]' for i in range(n))+f'amix={n}:normalize=0,apad,atrim=0:{total:.3f},atempo={TEMPO},aresample=48000[o]'
subprocess.run(['ffmpeg','-v','error','-y','-i',SRC,'-filter_complex',f,'-map','[o]','audio/voice_raw.wav'],check=True)
# loudness: a plain gain to -16 LUFS with a soft limiter
I=float(re.findall(r'I:\s+(-?[\d.]+) LUFS',subprocess.run(['ffmpeg','-hide_banner','-nostats','-i','audio/voice_raw.wav','-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr)[-1])
subprocess.run(['ffmpeg','-v','error','-y','-i','audio/voice_raw.wav','-af',f'volume={-16-I:.2f}dB,alimiter=limit=0.84:level=0:attack=3:release=60','-ar','48000','audio/voice_cut.wav'],check=True)
def m(x):
  a,b,s=min(out,key=lambda o:0 if o[0]<=x<=o[1] else min(abs(x-o[0]),abs(x-o[1])))
  return round((s+min(max(x-a,0),b-a))/TEMPO,2)
W=[{'w':x['w'].strip(),'a':m(x['a']),'b':m(x['b'])} for x in raw]
json.dump({'total':round(total/TEMPO,2),'words':W},open('audio/words.json','w'),ensure_ascii=False)
print('total',round(total/TEMPO,2),'segments',n,'gain',round(-16-I,1)); o='';p=0
for x in W:
  if x['a']-p>.3: o+=f"\n{x['a']:.2f} "
  o+=x['w']+' '; p=x['b']
print(o,p)
