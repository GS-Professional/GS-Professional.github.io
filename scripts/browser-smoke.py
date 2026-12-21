from playwright.sync_api import sync_playwright
import os
from pathlib import Path
with sync_playwright() as p:
 launch=lambda: p.chromium.launch(executable_path=os.environ.get('CHROMIUM_EXECUTABLE'),headless=True,args=['--no-sandbox','--disable-gpu','--single-process','--no-zygote'] if os.environ.get('CHROMIUM_SINGLE_PROCESS') else [])
 browser=launch()
 errors=[]
 for name,viewport,mobile in [('desktop',{'width':1440,'height':900},False),('tablet',{'width':768,'height':1024},False),('mobile',{'width':390,'height':844},True),('small',{'width':360,'height':640},True)]:
  page=browser.new_page(viewport=viewport,device_scale_factor=1,is_mobile=mobile,has_touch=mobile)
  page.on('pageerror', lambda e:errors.append(str(e)))
  page.on('response', lambda r: errors.append(f'HTTP {r.status}: {r.url}') if r.status>=400 else None)
  page.goto(os.environ.get('PORTFOLIO_URL','http://127.0.0.1:4173/'), wait_until='networkidle')
  page.locator('canvas.is-ready').wait_for(timeout=10000)
  assert page.locator('.hero-poster').evaluate("e=>getComputedStyle(e).visibility")=='hidden'
  page.locator('html.lenis').wait_for(timeout=10000)
  assert page.evaluate("getComputedStyle(document.documentElement).scrollBehavior")=='auto'
  page.screenshot(path=f'/tmp/portfolio-{name}-hero.png')
  assert page.evaluate('document.documentElement.scrollWidth === innerWidth'),name+' overflow'
  initial=page.locator('canvas').get_attribute('data-frame')
  assert initial=='0',initial
  assert page.locator('canvas').get_attribute('data-scene')=='0'
  wave_first=page.locator('canvas').get_attribute('data-wave')
  page.wait_for_function("before=>document.querySelector('canvas').dataset.wave!==before",arg=wave_first,timeout=5000)
  assert page.locator('canvas').get_attribute('data-frame')=='0'
  if not mobile:
   page.mouse.move(600,350)
   page.mouse.wheel(0,680)
   page.wait_for_timeout(80)
   intermediate=page.evaluate('scrollY')
   assert 0<intermediate<660, f'wheel did not ease: {intermediate}'
   page.wait_for_function("Math.abs(scrollY-680)<3 && !document.documentElement.classList.contains('lenis-smooth')", timeout=6000)
   assert int(page.locator('canvas').get_attribute('data-frame'))>0
   page.get_by_role('link',name='Goru Sanjay — home').click()
   page.wait_for_function("scrollY===0 && document.querySelector('canvas').dataset.frame==='0' && !document.documentElement.classList.contains('lenis-smooth')", timeout=5000)
   assert page.evaluate('location.hash')=='#home'
   print('Lenis wheel easing passed:',intermediate)

  page.evaluate("window.scrollTo(0,(document.querySelector('.scroll-film').offsetHeight-innerHeight)*.25)")
  page.wait_for_function("document.querySelector('canvas').dataset.transition==='0-1'")
  page.screenshot(path=f'/tmp/portfolio-{name}-transition-1.png')
  page.evaluate("window.scrollTo(0,(document.querySelector('.scroll-film').offsetHeight-innerHeight)*.42)")
  page.wait_for_timeout(950)
  mid=page.locator('canvas').get_attribute('data-frame')
  page.screenshot(path=f'/tmp/portfolio-{name}-mid.png')
  assert 33<=int(mid)<=42,mid
  assert page.locator('canvas').get_attribute('data-scene')=='1'
  page.evaluate("window.scrollTo(0,(document.querySelector('.scroll-film').offsetHeight-innerHeight)*.94)")
  page.wait_for_function("Number(document.querySelector('canvas').dataset.frame)>80")
  end=page.locator('canvas').get_attribute('data-frame')
  assert page.locator('canvas').get_attribute('data-scene')=='1'
  page.screenshot(path=f'/tmp/portfolio-{name}-end.png')
  page.evaluate('window.scrollTo(0,0)')
  page.wait_for_function("document.querySelector('canvas').dataset.scene==='0'")
  assert not page.locator('.skip-film,.chapter-track,.hero-actions,.nav-github').count()
  assert page.locator('h1').inner_text().split()==['Hi,','Sanjay','here.']
  assert page.locator('#contact a').count()==1
  assert page.locator('#achievements article').count()==7
  assert 'IOQM' in page.locator('#achievements h4').all_text_contents()
  assert 'PRMO' not in page.locator('#achievements').inner_text()
  assert page.locator('.draft-note,.footer>span').count()==0
  assert page.locator('.edu').count()==4
  assert '93.6%' in page.locator('.edu').nth(2).inner_text()
  assert '9.5/10' in page.locator('.edu').nth(3).inner_text()
  assert 'IIT (ISM) Dhanbad' in page.locator('.scene-middle p').inner_text()
  assert page.evaluate("performance.getEntriesByType('resource').some(r=>r.name.endsWith('/sequence/turn.webp'))")
  assert page.evaluate("performance.getEntriesByType('resource').some(r=>r.name.endsWith('/sequence/angles.webp'))")
  heading=page.locator('.scene-middle h2').inner_text()
  assert heading.index('IIT (ISM) Dhanbad')<heading.index('NITK Surathkal')
  assert '8.95/10' in page.locator('#about').inner_text()
  assert page.locator('.scroll-prompt').count()==0
  assert page.locator('.scene-final').count()==0
  assert 'agentic AI' in page.locator('#about').inner_text()
  assert 'trade-offs' in page.locator('#projects').inner_text()
  assert 'Android APKs' in page.locator('.interests').inner_text()
  if mobile: page.locator('.menu-button').click()
  page.get_by_role('navigation').get_by_role('link',name='Projects').click()
  page.wait_for_function("document.activeElement.id==='projects'",timeout=6000)
  assert page.locator('#projects').evaluate('(e)=>e.getBoundingClientRect().top')<110
  assert page.evaluate("location.hash")=='#projects'
  assert page.evaluate("document.activeElement.id")=='projects'
  page.screenshot(path=f'/tmp/portfolio-{name}-work.png')
  assert page.locator('#projects .project').count()==4
  assert page.locator('#projects h3').all_text_contents()[0]=='CampusHive'
  courses=page.locator('.coursework li').all_text_contents()
  assert len(set(courses))==len(courses)==10 and not page.locator('.edu ul').count()
  assert sum('Probability' in s for s in courses)==sum('Data Structures' in s for s in courses)==1
  assert all(s in page.locator('.focus-panel').inner_text() for s in ['MongoDB','Express.js','React','Node.js','edge cases'])
  assert 'over 500' in page.locator('.solved').inner_text()
  assert page.locator('.result .project-copy strong').all_text_contents()[:4]==['1,341','1,610','5,632','1,628']
  assert not any(c.isdigit() for c in page.locator('#achievements').evaluate("e=>Array.from(e.querySelectorAll('.result-art'),n=>n.textContent).join('')"))
  page.locator('.project-details summary').first.click()
  assert page.locator('.project-details').first.get_attribute('open') is not None
  if mobile:
   page.locator('.menu-button').click()
   assert page.get_by_role('navigation').get_by_role('link',name='About').is_visible()
   page.get_by_role('navigation').get_by_role('link',name='About').click()
   page.wait_for_function("document.activeElement.id==='about'",timeout=6000)
   assert page.locator('.menu-button').get_attribute('aria-expanded')=='false'
   assert page.locator('#about').evaluate('(e)=>e.getBoundingClientRect().top')<100
   assert page.evaluate('location.hash')=='#about'
   assert page.evaluate('document.activeElement.id')=='about'
  if mobile: page.locator('.menu-button').click()
  nav=page.get_by_role('navigation').get_by_role('link',name='Achievements')
  nav.click()
  page.wait_for_function("document.activeElement.id==='achievements'",timeout=6000)
  assert page.locator('nav a[href="#achievements"]').get_attribute('aria-current')=='location'
  assert page.evaluate('location.hash')=='#achievements'
  page.locator('#achievements').screenshot(path=f'/tmp/{name}-results.png')
  print(name, initial,mid,end, 'navigation and card detail passed')
  page.close()
  browser.close()
  browser=launch()
 page=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce')
 page.goto(os.environ.get('PORTFOLIO_URL','http://127.0.0.1:4173/'),wait_until='networkidle')
 assert page.locator('.scroll-film').evaluate('(e)=>e.offsetHeight')<=850
 assert not page.locator('html.lenis').count()
 assert page.evaluate("getComputedStyle(document.documentElement).scrollBehavior")=='auto'
 assert page.locator('.scene-middle,.studio-orbits').count()==0
 page.locator('canvas.is-ready').wait_for(timeout=10000)
 assert page.locator('.hero-poster').evaluate("e=>getComputedStyle(e).visibility")=='hidden'
 assert page.locator('canvas').get_attribute('data-wave')=='0'
 page.wait_for_timeout(500)
 assert page.locator('canvas').get_attribute('data-wave')=='0'
 page.screenshot(path='/tmp/portfolio-reduced.png')
 page.close()
 print('reduced motion passed; errors:',errors); assert not errors
 browser.close()
