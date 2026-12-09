import json, sys, time, urllib.request, uuid, io
from PIL import Image, ImageFilter, ImageChops
API='http://127.0.0.1:8000'
src=Image.open('E:/dev/tropical-site/web-app/public/dolly/dolly-tray.jpg').convert('RGB')
keep=Image.open('keep_full.png')
W,H=1080,1350
def layout(scale, cx, top):
    box=(0,380,1200,1490)
    s=src.crop(box); k=keep.crop(box)
    w,h=int(s.width*scale),int(s.height*scale)
    s=s.resize((w,h),Image.LANCZOS); k=k.resize((w,h),Image.LANCZOS)
    x=int(cx-w/2)
    comp=Image.new('RGB',(W,H),(200,180,150)); km=Image.new('L',(W,H),0)
    comp.paste(s,(x,top)); km.paste(k,(x,top))
    return comp, km
def upload(img,name):
    b=io.BytesIO(); img.save(b,'PNG'); bd='----'+uuid.uuid4().hex
    body=(f'--{bd}\r\nContent-Disposition: form-data; name="image"; filename="{name}"\r\nContent-Type: image/png\r\n\r\n').encode()+b.getvalue()+f'\r\n--{bd}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{bd}--\r\n'.encode()
    r=urllib.request.Request(API+'/upload/image',body,{'Content-Type':'multipart/form-data; boundary='+bd}); return json.load(urllib.request.urlopen(r))['name']
def run(comp_name,mask_name,prompt,seed,prefix):
    g={
     '1':{'class_type':'UNETLoader','inputs':{'unet_name':'z_image_turbo_bf16.safetensors','weight_dtype':'default'}},
     '2':{'class_type':'CLIPLoader','inputs':{'clip_name':'qwen_3_4b.safetensors','type':'lumina2'}},
     '3':{'class_type':'VAELoader','inputs':{'vae_name':'ae.safetensors'}},
     '4':{'class_type':'ModelSamplingAuraFlow','inputs':{'model':['1',0],'shift':3}},
     '5':{'class_type':'DifferentialDiffusion','inputs':{'model':['4',0]}},
     '6':{'class_type':'CLIPTextEncode','inputs':{'clip':['2',0],'text':prompt}},
     '7':{'class_type':'ConditioningZeroOut','inputs':{'conditioning':['6',0]}},
     '8':{'class_type':'LoadImage','inputs':{'image':comp_name}},
     '9':{'class_type':'LoadImageMask','inputs':{'image':mask_name,'channel':'red'}},
     '10':{'class_type':'VAEEncode','inputs':{'pixels':['8',0],'vae':['3',0]}},
     '11':{'class_type':'SetLatentNoiseMask','inputs':{'samples':['10',0],'mask':['9',0]}},
     '12':{'class_type':'KSampler','inputs':{'model':['5',0],'positive':['6',0],'negative':['7',0],'latent_image':['11',0],'seed':seed,'steps':9,'cfg':1,'sampler_name':'res_multistep','scheduler':'simple','denoise':1.0}},
     '13':{'class_type':'VAEDecode','inputs':{'samples':['12',0],'vae':['3',0]}},
     '14':{'class_type':'SaveImage','inputs':{'images':['13',0],'filename_prefix':prefix}}}
    r=urllib.request.Request(API+'/prompt',json.dumps({'prompt':g}).encode(),{'Content-Type':'application/json'})
    pid=json.load(urllib.request.urlopen(r))['prompt_id']
    while True:
        h=json.load(urllib.request.urlopen(API+'/history/'+pid))
        if pid in h:
            st=h[pid].get('status',{})
            if st.get('status_str')=='error': raise SystemExit(json.dumps(st)[:2000])
            im=h[pid]['outputs']['14']['images'][0]
            return Image.open(io.BytesIO(urllib.request.urlopen(f"{API}/view?filename={im['filename']}&subfolder={im['subfolder']}&type=output").read())).convert('RGB')
        time.sleep(2)
def make(tag, scale, cx, top, prompt, seed):
    comp, km = layout(scale,cx,top)
    genmask = ImageChops.invert(km.filter(ImageFilter.MinFilter(9)).filter(ImageFilter.GaussianBlur(6)))
    cn=upload(comp,f'dc_{tag}_in.png'); mn=upload(genmask.convert('RGB'),f'dc_{tag}_mask.png')
    out=run(cn,mn,prompt,seed,'dolly_class_'+tag)
    paste = km.filter(ImageFilter.MinFilter(7)).filter(ImageFilter.GaussianBlur(4))
    final = Image.composite(comp, out, paste)
    final.save(f'out_{tag}.png'); return final
if __name__=='__main__':
    cfg=json.load(open(sys.argv[1]))
    for c in cfg: make(**c); print('done',c['tag'],flush=True)
