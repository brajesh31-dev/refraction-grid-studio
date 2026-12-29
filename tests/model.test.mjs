import assert from "node:assert/strict";
import{test}from "node:test";
import{mesh,normalize,warp,createHistory,DEFAULT,PRESETS}from "../site/model.mjs";
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-11,a+" differs from "+b);
// Independent polar representation uses hypot and atan2 rather than Cartesian factor.
function oracle(x,y,k){
  const r=Math.hypot(x,y);
  if(r===0)return {x:0,y:0};
  const theta=Math.atan2(y,x),R=r+(k*r*r*r)/200;
  return {x:R*Math.cos(theta),y:R*Math.sin(theta)};
}
test("all 244 bounded settings and every mesh sample",()=>{
  for(const density of [3,5,7,9])for(let strength=-30;strength<=30;strength++){
    const m=mesh({density,strength});
    assert.equal(m.points.length,density*density);
    assert.equal(m.rows.length,density);assert.equal(m.cols.length,density);
    for(const p of m.points){
      const q=oracle(p.x,p.y,strength);
      close(p.warped.x,q.x);close(p.warped.y,q.y);
    }
    for(let i=0;i<density;i++)for(let j=0;j<17;j++){
      const a=-1+2*i/(density-1),b=-1+j/8;
      const r=oracle(b,a,strength),c=oracle(a,b,strength);
      close(m.rows[i][j].x,r.x);close(m.rows[i][j].y,r.y);
      close(m.cols[i][j].x,c.x);close(m.cols[i][j].y,c.y);
    }
    close(m.cornerShift,Math.sqrt(2)*Math.abs(strength)/100);
    close(m.radialRatio,1+strength/100);
    close(warp(0,0,strength).x,0);close(warp(0,0,strength).y,0);
    for(let i=1;i<=20;i++){
      const p=warp(i/20,i/20,strength),q=warp((i-1)/20,(i-1)/20,strength);
      assert.ok(Math.hypot(p.x,p.y)>Math.hypot(q.x,q.y));
    }
  }
});
test("normalization and history",()=>{
  assert.deepEqual(normalize({density:100,strength:-100}),{density:9,strength:-30});
  assert.deepEqual(normalize({density:4,strength:NaN}),{density:5,strength:0});
  const h=createHistory();assert.deepEqual(h.current,DEFAULT);
  assert.equal(h.apply(DEFAULT),false);
  assert.equal(h.apply(PRESETS.inward),true);
  assert.equal(h.undo(),true);assert.deepEqual(h.current,DEFAULT);
  assert.equal(h.undo(),false);
  h.apply(PRESETS.lattice);h.reset();assert.deepEqual(h.current,DEFAULT);
});
