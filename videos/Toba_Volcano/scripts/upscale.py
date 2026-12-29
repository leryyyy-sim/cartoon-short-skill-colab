# python3 upscale.py weights in.mkv out.mp4 "<ffmpeg filter>"   (needs: pip install openvino numpy)
# 4x redraw of every frame with Real-ESRGAN "realesr-animevideov3" on the CPU, ~0.7 s a frame, then the filter, then x264.
# weights: https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesr-animevideov3.pth
import sys,subprocess,threading,numpy as np,openvino as ov
import zipfile,pickle,numpy as np,openvino as ov,openvino.opset13 as o
def load(p):
  z=zipfile.ZipFile(p); root=[n for n in z.namelist() if n.endswith('data.pkl')][0][:-8]
  class U(pickle.Unpickler):
    def persistent_load(s,i): return np.frombuffer(z.read(f'{root}data/{i[2]}'),dict(FloatStorage='<f4',HalfStorage='<f2')[i[1]])
    def find_class(s,m,n):
      if n=='_rebuild_tensor_v2': return lambda st,off,size,stride,*a: np.lib.stride_tricks.as_strided(st[off:],size,[q*st.itemsize for q in stride]).copy().astype('f4')
      if n.endswith('Storage'): return n
      if n=='OrderedDict':
        import collections; return collections.OrderedDict
      raise pickle.UnpicklingError(m+'.'+n)
  d=U(z.open(root+'data.pkl')).load(); return d.get('params',d)
def build(p,h,w,hint='THROUGHPUT'):
  d=load(p); u8=o.parameter([1,h,w,3],np.uint8)
  x=o.divide(o.convert(o.transpose(u8,[0,3,1,2]),'f32'),np.float32(255)); inp=x
  ids=sorted({int(k.split('.')[1]) for k in d})
  for i in ids:
    wt=d[f'body.{i}.weight']
    if wt.ndim==4: x=o.add(o.convolution(x,o.constant(wt),[1,1],[1,1],[1,1],[1,1]),o.constant(d[f'body.{i}.bias'].reshape(1,-1,1,1)))
    else: x=o.prelu(x,o.constant(wt))
  x=o.depth_to_space(x,'depth_first',4)
  n=o.interpolate(inp,np.array([h*4,w*4]),'nearest','sizes',axes=[2,3],coordinate_transformation_mode='asymmetric',nearest_mode='floor')
  y=o.transpose(o.convert(o.clamp(o.add(o.multiply(o.add(x,n),np.float32(255)),np.float32(.5)),0.,255.),'u8'),[0,2,3,1])
  return ov.Core().compile_model(ov.Model([y],[u8]),'CPU',{'PERFORMANCE_HINT':hint}),ids
if __name__=='__main__':
  wts,src,dst,vf=sys.argv[1:5]
  W,H=map(int,subprocess.run(['ffprobe','-v','error','-select_streams','v','-show_entries','stream=width,height','-of','csv=p=0',src],capture_output=True,text=True).stdout.strip().split(','))
  m,_=build(wts,H,W); n=m.get_property('OPTIMAL_NUMBER_OF_INFER_REQUESTS'); q=ov.AsyncInferQueue(m,n)
  rd=subprocess.Popen(['ffmpeg','-v','error','-i',src,'-vf','scale=in_color_matrix=bt709','-fps_mode','passthrough','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
  wr=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W*4}x{H*4}','-r','30','-i','-','-vf',vf+',scale=out_color_matrix=bt709,setsar=1,format=yuv420p','-crf','12','-preset','veryfast','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',dst],stdin=subprocess.PIPE)
  out={}; cv=threading.Condition()
  def done(r,i):
    a=r.get_output_tensor().data.copy()
    with cv: out[i]=a; cv.notify_all()
  q.set_callback(done); sent=got=0; end=False
  while not end or got<sent:
    while not end and sent-got<n+2:
      b=rd.stdout.read(W*H*3)
      if len(b)<W*H*3: end=True; break
      q.start_async([np.frombuffer(b,'u1').reshape(1,H,W,3)],sent); sent+=1
    if got<sent:
      with cv: cv.wait_for(lambda: got in out); a=out.pop(got)
      wr.stdin.write(a.data); got+=1
  wr.stdin.close(); assert wr.wait()==0; print(src,got,flush=True)
