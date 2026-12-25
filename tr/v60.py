import subprocess,io,sys;from PIL import Image
K=sys.argv[1].split(',');v=sys.argv[2] if len(sys.argv)>2 else 'play';n=8;o=Image.new('RGB',(n*244,len(K)*155),'#777')
for r,k in enumerate(K):
    f=f'/fnw/tr/c60/{k}.mp4' if v=='c' else f'/fnw/fn/{k}/img/{v}.mp4';d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
    for i in range(n):o.paste(Image.open(io.BytesIO(subprocess.check_output(['ffmpeg','-v','error','-ss',str(d*(i+.5)/n),'-i',f,'-frames:v','1','-vf','scale=240:150','-f','image2pipe','-c:v','png','-']))),(i*244,r*155))
o.save('/tmp/v.png')
