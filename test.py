from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome')
 page=b.new_page(color_scheme='light',reduced_motion='reduce')
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('request',lambda r:errors.append(r.url) if not r.url.startswith('file:') else None)
 page.goto(Path('index.html').resolve().as_uri())
 page.set_default_timeout(2500)
 page.evaluate('document.fonts.ready')
 assert page.evaluate("[...document.fonts].some(f=>f.family==='Inter' && f.status==='loaded')")
 assert page.inner_text('.brand')=='Th!kkPASSV2'
 previous=page.evaluate('[mode,paletteIndex]')
 for visit in range(2,7):
  page.reload()
  current=page.evaluate('[mode,paletteIndex]')
  assert all(a!=b for a,b in zip(current,previous))
  previous=current
  assert page.is_visible('#sampleReminder')==(visit==5)
  if visit==5:
   page.click('#sampleReminder button')
   assert not page.is_visible('#sampleReminder')
 page.emulate_media(color_scheme='dark')
 page.wait_for_timeout(150)
 assert page.evaluate('night && automatic')
 page.emulate_media(color_scheme='light')
 page.wait_for_timeout(150)
 assert page.evaluate('!night')
 page.click('#shuffle')
 assert page.evaluate('mode')!=previous[0] and page.evaluate('paletteIndex')!=previous[1]
 pair=page.evaluate('[mode,paletteIndex]')
 page.click('#night')
 assert page.evaluate('[mode,paletteIndex]')==pair and page.evaluate('night')
 page.reload()
 assert page.evaluate('night && !automatic')
 page.click('#options')
 before=page.evaluate('[mode,paletteIndex,accentColor]')
 page.click('#shape')
 after=page.evaluate('[mode,paletteIndex,accentColor]')
 assert before[0]!=after[0] and before[1:]==after[1:]
 page.click('#palette')
 assert page.evaluate('mode')==after[0] and page.evaluate('accentColor')!=after[2]
 page.click('#auto')
 assert page.evaluate('automatic && !night')
 page.keyboard.press('Escape')
 assert page.is_hidden('#choices')
 page.fill('#entry','Example!23456')
 assert not errors,errors
 for w,h in [(1280,720),(375,667),(390,844),(1024,768),(360,640)]:
  page.set_viewport_size(dict(width=w,height=h))
  if w in (1280,375): page.screenshot(path='preview.png' if w==1280 else 'mobile.png')
  for i in range(16):
   page.evaluate('i=>{mode=i;paletteIndex=(i+5)%16;night=!!(i%2);scene()}',i)
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight'),(w,i,page.evaluate('document.documentElement.scrollHeight'))
 assert page.inner_text('#score')=='5.8'
 page.click('#details')
 assert 'Example' not in page.inner_text('dialog')
 page.click('#content button')
 assert 'Example' in page.inner_text('dialog')
 page.keyboard.press('Escape')
 page.click('#colors')
 assert not page.text_content('#preview')
 page.click('#content button')
 assert page.text_content('#preview')=='Example!23456'
 page.keyboard.press('Escape')
 assert not page.locator('#research,#study').count()
 assert page.evaluate("getComputedStyle(document.querySelector('h1')).fontFamily.includes('Inter')")
 page.click('#reveal')
 assert page.get_attribute('#entry','type')=='text'
 assert page.inner_text('#paint')=='Example!23456'
 assert page.locator('#paint span').evaluate_all('items=>new Set(items.map(el=>el.className)).size')==4
 page.evaluate('document.fonts.ready')
 assert page.evaluate("[...document.fonts].some(f=>f.family==='IBM Plex Mono' && f.status==='loaded')")
 for light in [False,True]:
  page.evaluate('light=>{mode=0;paletteIndex=0;night=!light;scene()}',light)
  page.screenshot(path='mobile.png' if light else 'preview.png')
 page.fill('#entry','x'*101)
 assert page.get_attribute('#entry','type')=='password'
 assert 'No score' in page.inner_text('#status')
 assert not page.text_content('#paint')
 page.click('#clear')
 assert not page.input_value('#entry')
 for i in range(16):
  page.evaluate('i=>{mode=i;paletteIndex=(i+5)%16;night=!!(i%2);scene()}',i)
  colors=set()
  for sample,level in [('a','Weak'),('Example!23456','Moderate'),('Tonic7!Pear','Strong'),('Jade+4_purple?Sky#7','Very strong')]:
   page.fill('#entry',sample)
   assert page.inner_text('#status')==level
   assert page.locator('.summary small').evaluate_all(
    "els=>els.length===2 && els.every(el=>getComputedStyle(el).textShadow==='none')")
   assert page.locator('#tip,#range').evaluate_all(
    "els=>els.length===2 && els.every(el=>getComputedStyle(el).color===getComputedStyle(document.querySelector('#total')).color && getComputedStyle(el).textShadow!=='none')")
   colors.add(page.evaluate('color'))
   assert page.evaluate('progress===target && density===desiredDensity && cohesion===desiredCohesion')
  assert len(colors)==4
 page.click('#clear')
 assert page.evaluate('scores===null && progress===0')
 for i in range(16):
  for dark in (True,False):
   page.evaluate('([i,d])=>{paletteIndex=i;night=d;scene()}',[i,dark])
   assert page.evaluate("document.body.classList.contains('light')!==night")
 page.emulate_media(reduced_motion='no-preference')
 page.click('#night')
 page.wait_for_timeout(350)
 assert page.evaluate("getComputedStyle(document.querySelector('#night'),'::before').transform.includes('32')")
 page.mouse.move(5,5)
 assert page.evaluate('x<-.4 && y<-.4')
 page.locator('#entry').press_sequentially('Tonic7!Pear')
 page.wait_for_timeout(900)
 assert page.evaluate('phase>0 && Math.abs(progress-target)<.01')
 page.emulate_media(reduced_motion='reduce')
 page.wait_for_timeout(150)
 assert page.evaluate('progress===target')
 frozen=page.evaluate('phase')
 page.wait_for_timeout(150)
 assert page.evaluate('phase')==frozen
 assert not errors,errors
 print('OK')
