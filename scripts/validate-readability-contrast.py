"""Offline screenshot sampling of text against its immediately adjacent shadow/gradient."""
import io,json,os
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
out=Path(os.environ['READABILITY_OUT']);out.mkdir(parents=True,exist_ok=True)
def lum(rgb):
 values=[v/255 for v in rgb[:3]]
 return sum(w*(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4) for w,v in zip([.2126,.7152,.0722],values))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=r'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless=True,args=['--use-angle=swiftshader-webgl','--enable-unsafe-swiftshader','--disable-accelerated-video-decode'])
 page=b.new_page(viewport={'width':1280,'height':800});page.set_default_timeout(180000)
 page.goto('http://localhost:3001/?ship=on',wait_until='domcontentloaded');page.wait_for_selector('.chapter-navigation',state='visible');page.evaluate('document.fonts.ready')
 results=[]
 for width in [1024,1280,1440,1920]:
  page.set_viewport_size({'width':width,'height':800})
  for i,name in enumerate(['hero','toolkit','projects','research','experience','contact']):
   page.evaluate("name=>window.dispatchEvent(new CustomEvent('portfolio:flight-to',{detail:{sectionId:name,instant:true}}))",name)
   page.wait_for_function("i=>{const j=document.querySelector('[data-horizontal-journey]'),p=j.querySelectorAll('[data-journey-panel]')[i],t=j.querySelector('.horizontal-journey__track');return Math.abs(-new DOMMatrixReadOnly(getComputedStyle(t).transform).m41-p.offsetLeft)<1}",arg=i)
   page.wait_for_timeout(1000);page.wait_for_function("i=>{const v=document.querySelector('video');return v?.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-[0,.17,.38,.60,.81,1][i]*v.duration)<.06}",arg=i)
   samples=page.evaluate("""name=>{const root=document.querySelector(name==='hero'?'.chapter-introduction':'#'+name);const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const result=[];while(walker.nextNode()){const node=walker.currentNode,e=node.parentElement,s=getComputedStyle(e);if(!node.textContent.trim()||!['P','H1','H2','H3','H4','LI','A','SUMMARY'].includes(e.tagName))continue;let visible=true;for(let p=e;p;p=p.parentElement){const c=getComputedStyle(p);if(c.visibility==='hidden'||+c.opacity<.99||c.display==='none')visible=false}if(!visible)continue;const range=document.createRange();range.selectNodeContents(node);for(const r of range.getClientRects()){const x=r.x+r.width/2,y=r.y+r.height/2;if(x<0||x>=innerWidth||y<100||y>=innerHeight-60)continue;result.push({text:node.textContent.trim().slice(0,65),x,y,left:r.left,top:r.top,width:r.width,height:r.height,color:s.color,size:parseFloat(s.fontSize),weight:parseFloat(s.fontWeight)})}}return result}""",name)
   im=Image.open(io.BytesIO(page.screenshot())).convert('RGB')
   import re
   for sample in samples:
    fg=[float(v) for v in re.findall(r'[\d.]+',sample['color'])[:3]];bg=im.getpixel((int(sample['x']),int(sample['y'])));a,c=sorted([lum(fg),lum(bg)])
    ratios=[]
    # Use the first glyph's outer left contour: pixels inside a thick stem or
    # between adjacent strokes are foreground, not the WCAG background.
    for xx in range(max(3,int(sample['left'])),min(im.width-3,int(sample['left']+sample['width']))):
     points=[yy for yy in range(max(3,int(sample['top'])),min(im.height-3,int(sample['top']+sample['height']))) if max(abs(im.getpixel((xx,yy))[k]-fg[k]) for k in range(3))<=3]
     if not points:continue
     for yy in points:
      darkest=min(lum(im.getpixel((xx+dx,yy+dy))) for dx in range(-3,4) for dy in range(-3,4))
      ratios.append((lum(fg)+.05)/(darkest+.05))
     break
    sample.update(ratio=round(min(ratios),2) if ratios else None,pixels=len(ratios),background=bg,target=3 if sample['size']>=24 or sample['size']>=18.66 and sample['weight']>=700 else 4.5)
   results.append({'width':width,'name':name,'time':page.locator('video').evaluate('e=>e.currentTime'),'samples':samples});print('CONTRAST',width,name,min([s['ratio'] for s in samples if s['ratio'] is not None],default=0),flush=True)
 (out/'contrast.json').write_text(json.dumps({'method':'Actual decoded-frame screenshot; unmodified native Edge/SwiftShader rendering. For each visible text run sample its first glyph outer left contour (foreground RGB within3), comparing to darkest support within3px, including the tight shadow. WCAG relative luminance calculation. Representative outlined-text samples, not certification of every glyph, antialiased edge or intermediate frame.','results':results},indent=2));b.close()
