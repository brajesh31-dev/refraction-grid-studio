const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/refraction-grid-studio/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id);
  const text=async(id,x)=>assert.equal(await l(id).textContent(),String(x));
  const corner=id=>page.locator("#"+id+' circle[data-x="1"][data-y="1"]');
  const cx=async(id,x)=>{
    assert.equal(Number(await corner(id).getAttribute("cx")),x);
    assert.equal(Number(await corner(id).getAttribute("cy")),x);
  };
  await text("applied","5 × 5 / 0");await text("count",25);
  await text("factor","1.000");await text("shift","0.0000");await cx("warped",320);
  assert.equal(await l("warped").locator("polyline").count(),10);
  assert.equal(await l("warped").locator("circle").count(),25);
  const mesh=await l("warped").locator("polyline").first().evaluate(e=>{
    const style=getComputedStyle(e);
    return {points:e.points.numberOfItems,length:e.getTotalLength(),
      stroke:style.stroke,display:style.display,opacity:style.opacity};
  });
  assert.equal(mesh.points,17);assert.ok(mesh.length>0&&mesh.stroke!=="none");
  assert.notEqual(mesh.display,"none");assert.ok(Number(mesh.opacity)>0);
  await l("strength").focus();await page.keyboard.press("End");
  await text("draft-value",30);await text("applied","5 × 5 / 0");await cx("warped",320);
  if(width<=390)await l("apply").tap();else await l("apply").click();
  await text("applied","5 × 5 / 30");await text("factor","1.300");
  await text("shift","0.4243");await text("corner","1.300, 1.300");
  await cx("warped",356);await cx("reference",320);
  const p=await l("warped").locator('circle[data-x="0.5"][data-y="0.5"]').evaluate(
    e=>({x:Number(e.getAttribute("cx")),y:Number(e.getAttribute("cy"))}));
  assert.ok(Math.abs(p.x-264.5)<1e-9&&Math.abs(p.y-264.5)<1e-9);
  const mid=await l("warped").locator('circle[data-x="0"][data-y="0"]').evaluate(
    e=>[Number(e.getAttribute("cx")),Number(e.getAttribute("cy"))]);
  assert.deepEqual(mid,[200,200]);
  await l("density").selectOption("9");await l("strength").focus();
  await page.keyboard.press("Home");await l("apply").click();
  await text("applied","9 × 9 / -30");await text("count",81);
  await text("factor","0.700");await cx("warped",284);
  assert.equal(await l("warped").locator("polyline").count(),18);
  assert.equal(await l("warped").locator("circle").count(),81);
  await l("undo").click();await text("applied","5 × 5 / 30");await cx("warped",356);
  await l("reset").click();await text("applied","5 × 5 / 0");await cx("warped",320);
  assert.equal(await l("undo").isDisabled(),true);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"work.html")).status(),200);
  await page.locator('a[href="bench.html?study=outward"]').click();
  await text("applied","7 × 7 / 25");await text("count",49);await cx("warped",350);
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"missing")).status(),404);
  assert.equal(await page.locator("main h1").count(),1);
  await fit(page,width,motion);assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,
    headless:true,args:["--no-sandbox"]});
  try{
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [320,390,768,1440])
      for(const motion of ["reduce","no-preference"])await journey(browser,url,width,motion);
    console.log("Eight hosted warp journeys passed.");
  }finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
