# Generates Android launcher icons and splash screens for the Capacitor project (run from repo root).
from PIL import Image, ImageDraw
import glob, os
BG=(10,15,29,255); ACC=(62,230,196,255); ACC2=(90,169,255,255); AMB=(255,181,71,255)
def mark(d, S, r_frac):
    c=S/2; r=S*r_frac; pts=[(c,c-r),(c+r,c),(c,c+r),(c-r,c)]; w=max(2,int(S*0.035*r_frac/0.34))
    for i in range(4): d.line([pts[i],pts[(i+1)%4]],fill=ACC2,width=w)
    for p in pts: d.line([p,(c,c)],fill=ACC2,width=w)
    nr=S*0.085*r_frac/0.34
    for p in pts: d.ellipse([p[0]-nr,p[1]-nr,p[0]+nr,p[1]+nr],fill=ACC)
    cr=S*0.13*r_frac/0.34; d.ellipse([c-cr,c-cr,c+cr,c+cr],fill=AMB)
def img(size, bg, r_frac, round_=False, rounded=False):
    S=size*4; im=Image.new("RGBA",(S,S),(0,0,0,0)); d=ImageDraw.Draw(im)
    if bg:
        if round_: d.ellipse([0,0,S-1,S-1],fill=BG)
        elif rounded: d.rounded_rectangle([0,0,S-1,S-1],radius=S*0.2,fill=BG)
        else: d.rectangle([0,0,S,S],fill=BG)
    mark(d,S,r_frac); return im.resize((size,size),Image.LANCZOS)
R="android/app/src/main/res/"
for dens,legacy in {"mdpi":48,"hdpi":72,"xhdpi":96,"xxhdpi":144,"xxxhdpi":192}.items():
    fg=int(legacy*108/48)
    img(fg,False,0.22).save(f"{R}mipmap-{dens}/ic_launcher_foreground.png")
    img(legacy,True,0.32,rounded=True).save(f"{R}mipmap-{dens}/ic_launcher.png")
    img(legacy,True,0.30,round_=True).save(f"{R}mipmap-{dens}/ic_launcher_round.png")
for f in glob.glob(R+"drawable*/splash.png"):
    w,h=Image.open(f).size; im=Image.new("RGBA",(w,h),BG); m=min(w,h)//3
    im.alpha_composite(img(m,False,0.4),((w-m)//2,(h-m)//2)); im.convert("RGB").save(f)
open(R+"values/ic_launcher_background.xml","w").write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0A0F1D</color>\n</resources>\n')
print("icons + splash written")
