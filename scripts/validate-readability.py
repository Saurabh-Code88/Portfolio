"""Capture decoded destination frames in development or production."""
import sys,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
mode=sys.argv[1];out=Path(os.environ.get('READABILITY_OUT','docs/validation/readability'));out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('BROWSER_EXE',r'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'),headless=True,args=['--use-angle=swiftshader-webgl','--enable-unsafe-swiftshader','--disable-accelerated-video-decode'])
 page=b.new_page(viewport={'width':1280,'height':900});page.set_default_timeout(240000)
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 preview=os.environ.get('PORTFOLIO_PATH','/dev/flight?ship=on')
 page.goto(os.environ.get('PORTFOLIO_URL','http://localhost:3001')+preview,wait_until='domcontentloaded')
 if '/dev/flight' in preview:
  page.wait_for_function("document.querySelector('.flight-preview-controls output')?.dataset.stationLoaded==='true'")
 else:
  page.wait_for_function("performance.getEntriesByType('resource').some(e=>e.name.includes('/models/station.glb')&&e.responseEnd>0)")
  page.wait_for_timeout(10000)
 page.wait_for_selector('.chapter-navigation',state='visible');page.evaluate('document.fonts.ready')
 page.add_style_tag(content='.flight-preview-controls,nextjs-portal{visibility:hidden!important}')
 fonts=page.evaluate("[...document.fonts].map(f=>({family:f.family,status:f.status,weight:f.weight}))")
 assert any('Chakra' in f['family'] and 'Fallback' not in f['family'] and f['status']=='loaded' for f in fonts),fonts
 results=[]
 for width in [1024,1280,1440,1920]:
  page.set_viewport_size({'width':width,'height':900});page.wait_for_timeout(1500)
  for name in ['hero','toolkit','projects','research','experience','contact']:
   page.evaluate("name=>window.dispatchEvent(new CustomEvent('portfolio:flight-to',{detail:{sectionId:name,instant:true}}))",name)
   page.wait_for_timeout(5000)
   page.wait_for_function("i=>{const v=document.querySelector('video');return v?.readyState>=2&&!v.seeking&&Math.abs(v.currentTime-[0,.17,.38,.60,.81,1][i]*v.duration)<.06}",arg=['hero','toolkit','projects','research','experience','contact'].index(name))
   page.screenshot(path=str(out/f'{mode}-{width}-{name}.png'))
   result=page.evaluate("""name=>({name,time:document.querySelector('video')?.currentTime,ready:document.querySelector('video')?.readyState,diagnostics:document.querySelector('.flight-preview-controls output')?.dataset,heading:document.querySelector(name==='hero'?'.chapter-introduction h1':'#'+name+' h2')?.getBoundingClientRect().toJSON()})""",name)
   results.append({'width':width,**result});print(mode,width,name,result['time'],flush=True)
 (out/f'{mode}.json').write_text(json.dumps({'results':results,'errors':errors,'fonts':fonts,'rendering':'native Edge SwiftShader; unmodified draw methods'},indent=2))
 b.close()
