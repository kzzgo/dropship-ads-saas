import re,sys,os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
F=TTFont(sys.argv[2] if len(sys.argv)>2 else 'apps/web/node_modules/geist/dist/fonts/geist-sans/Geist-SemiBold.ttf')
cmap=F.getBestCmap(); gs=F.getGlyphSet(); hm=F['hmtx']
TEXT='catchr'  # wordmark en minúsculas (spec CMO)
ALIGN=os.environ.get('ALIGN','asc')  # 'asc': ascendentes t/h = glifo (24 u) · 'x': x-height = glifo
BASE=44; TRACK=-0.025
SIZE=24/(0.710 if ALIGN=='asc' else 0.534)  # ascender de h = 710/1000, x-height = 534/1000 (Geist SemiBold)
GAP=int(os.environ.get('GAP','12'))
def word(ink_left):
    sc=SIZE/1000; c0=gs[cmap[ord(TEXT[0])]]; bp=BoundsPen(gs); c0.draw(bp)
    x=ink_left-bp.bounds[0]*sc; d=[]; right=0
    for i,ch in enumerate(TEXT):
        g=cmap[ord(ch)]; pen=SVGPathPen(gs); gs[g].draw(TransformPen(pen,(sc,0,0,-sc,x,BASE))); d.append(pen.getCommands())
        b=BoundsPen(gs); gs[g].draw(b); right=x+b.bounds[2]*sc
        x+=hm[g][0]*sc+(TRACK*SIZE if i<len(TEXT)-1 else 0)
    d=' '.join(d); d=re.sub(r'-?\d+\.\d+',lambda m:('%.2f'%float(m.group(0))).rstrip('0').rstrip('.'),d)
    return d,right
GLY='<path d="M22 20v24" stroke-width="5"/><path d="M30 26c6 0 10 4 10 6s-4 6-10 6" stroke-width="4"/><path d="M30 20c12 0 18 7 18 12s-6 12-18 12" stroke-width="3.5" opacity="0.85"/>'
def defs(p): return f'<defs><linearGradient id="{p}-chip" x1="0%" y1="0%" x2="0%" y2="100%"><stop offset="0%" stop-color="#1A1A1A"/><stop offset="100%" stop-color="#0A0A0A"/></linearGradient><filter id="{p}-glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>'
def chip(p): return f'<rect x="4" y="4" width="56" height="56" rx="12" fill="url(#{p}-chip)" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="1"/><g fill="none" stroke="#F5F5F5" stroke-linecap="round" stroke-linejoin="round" filter="url(#{p}-glow)">{GLY}</g>'
def svg(vb,w,h,body,style=''):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{w}" height="{h}" role="img" aria-label="catchr"{style}><title>catchr</title>{body}</svg>\n'
d,right=word(60+GAP); W=int(-(-right//1))+4
out={}
out['catchr-logo-horizontal.svg']=svg(f'0 0 {W} 64',W,64,defs('cl')+chip('cl')+f'<path d="{d}" fill="#F5F5F5"/>')
out['catchr-logo-horizontal-on-light.svg']=svg(f'0 0 {W} 64',W,64,defs('cll')+chip('cll')+f'<path d="{d}" fill="#09090B"/>')
dm,rm=word(50+GAP); Wm=int(-(-rm//1))+4-16
out['catchr-logo-horizontal-mono.svg']=svg(f'16 16 {Wm} 32',Wm,32,f'<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">{GLY}</g><path d="{dm}" fill="currentColor"/>')
o=sys.argv[1] if len(sys.argv)>1 else '.'
for k,v in out.items(): open(os.path.join(o,k),'w').write(v)
print('SIZE',round(SIZE,3),'track',TRACK,'W',W,'right',round(right,2),'Wm',Wm,'rm',round(rm,2))
