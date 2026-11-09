const {chromium}=require('../../../apps/web/node_modules/@playwright/test');
const fs=require('node:fs');
const path=require('node:path');
const out=path.resolve(process.env.HOVER_AUDIT_OUTPUT ?? '.codex-artifacts/hover-contrast');
fs.mkdirSync(out,{recursive:true});
function inspect(root) {
  const rgba=value=>{const v=value.match(/[\d.]+/g)?.map(Number);return v? [v[0],v[1],v[2],v[3]??1]:[0,0,0,0]};
  const over=(a,b)=>{const alpha=a[3]+b[3]*(1-a[3]);return alpha?[0,1,2].map(i=>(a[i]*a[3]+b[i]*b[3]*(1-a[3]))/alpha).concat(alpha):[0,0,0,0]};
  const lum=c=>c.slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0);
  const nodes=[root,...root.querySelectorAll('*')];const results=[];
  for(const e of nodes) {
    const texts=[...e.childNodes].filter(n=>n.nodeType===Node.TEXT_NODE&&n.textContent.trim());
    if(!texts.length||!e.checkVisibility({checkOpacity:true,checkVisibilityCSS:true})||e.closest('[disabled],[aria-disabled=true]'))continue;
    if(!texts.some(n=>{const r=document.createRange();r.selectNodeContents(n);return [...r.getClientRects()].some(b=>b.width&&b.height&&b.right>0&&b.left<innerWidth&&b.bottom>0&&b.top<innerHeight)}))continue;
    const s=getComputedStyle(e);let fg=rgba(s.color),bg=[0,0,0,0];
    for(let a=e;a;a=a.parentElement){const st=getComputedStyle(a),b=rgba(st.backgroundColor);fg=over(fg,b);bg=over(bg,b);fg[3]*=Number(st.opacity);bg[3]*=Number(st.opacity)}
    fg=over(fg,[255,255,255,1]);bg=over(bg,[255,255,255,1]);
    const a=lum(fg),b=lum(bg),ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    results.push({text:texts.map(n=>n.textContent.trim()).join(' ').slice(0,90),tag:e.tagName,cls:e.className,fg:fg.slice(0,3),bg:bg.slice(0,3),ratio:Number(ratio.toFixed(3))});
  }return results;
}
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true});const page=await browser.newPage({viewport:{width:1440,height:1000}});
 page.setDefaultTimeout(5000);page.setDefaultNavigationTimeout(60000);const errors=[];page.on('pageerror',e=>errors.push(e.message));const report=[];
 async function scan(label){
  const scope=await page.getByRole('listbox').isVisible().catch(()=>false)?page.getByRole('listbox'):await page.getByRole('dialog').isVisible().catch(()=>false)?page.getByRole('dialog'):page.locator('body');
  const targets=scope.locator('button,a[href],summary,[role=option],[role=tab],.resource-data-table tbody tr,.selection-card,.parameter-card');
  for(let i=0;i<await targets.count();i++){const t=targets.nth(i);if(!await t.isVisible()||await t.isDisabled())continue;console.log('CHECK '+label+' '+i+' '+(await t.textContent()).trim().slice(0,35));
   try{await t.hover({timeout:1500});await t.evaluate(async e=>{await Promise.race([Promise.all(e.getAnimations({subtree:true}).filter(a=>a.playState==='running'&&a.effect?.getComputedTiming().iterations!==Infinity).map(a=>a.finished.catch(()=>{}))),new Promise(r=>setTimeout(r,350))]);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
    const entries=await t.evaluate(inspect);const failures=entries.filter(x=>x.ratio<4.5);
    report.push({page:label,target:(await t.getAttribute('class'))?.slice(-100),name:await t.getAttribute('aria-label')|| (await t.textContent()).trim().slice(0,70),entries,failures});
    if(failures.length)await page.screenshot({path:path.join(out,`deployed-${report.length}.png`)});
   }catch(e){report.push({page:label,target:await t.getAttribute('class'),name:await t.getAttribute('aria-label')||(await t.textContent()).trim().slice(0,100),skip:String(e)})}
  }fs.writeFileSync(path.join(out,'deployed.json'),JSON.stringify({report,errors},null,2));
 }
 for(const route of ['overview','solution-templates','evaluation-templates','datasets','tasks','solutions','plans','runs']){console.log('ROUTE '+route);
  await page.goto(`http://127.0.0.1:5173/${route}`);await page.locator('.loading-state').waitFor({state:'hidden',timeout:15000});await scan(route);
  if(route!=='overview'){
   const first=page.locator('.resource-name-button').first();if(await first.count()){await first.click();await page.getByRole('dialog').waitFor();await scan(`${route}/detail`);await page.keyboard.press('Escape')}
   const create=page.locator('.page-header-actions .primary-button').first();if(await create.count()){await create.click();await page.getByRole('dialog').waitFor();await scan(`${route}/create`);const selects=page.locator('[role=dialog] .select__trigger');if(await selects.count()){await selects.first().click();await scan(`${route}/options`);await page.keyboard.press('Escape')}await page.keyboard.press('Escape')}
  }
  fs.writeFileSync(path.join(out,'deployed.json'),JSON.stringify({report,errors},null,2));console.log(JSON.stringify({route,checked:report.length,failures:report.filter(r=>r.failures?.length).length}));
 }
 console.log(JSON.stringify({failures:report.filter(r=>r.failures?.length),errors}));await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});

