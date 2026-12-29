import{PRESETS,DEFAULT,normalize,mesh,createHistory}from "./model.mjs";
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search).get("study");
const history=createHistory(Object.hasOwn(PRESETS,query)?PRESETS[query]:DEFAULT);
const strength=$("strength"),density=$("density");
const ns="http://www.w3.org/2000/svg";
function node(tag,attrs){
  const e=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));
  return e;
}
function coords(p){return [200+120*p.x,200+120*p.y];}
function draw(target,m,warped){
  const group=$(target);group.replaceChildren();
  for(const [type,lines] of [["row",m.rows],["col",m.cols]]){
    for(let i=0;i<lines.length;i++){
      const selected=warped?lines[i]:lines[i].map((p,j)=>{
        const fixed=-1+2*i/(m.state.density-1),s=-1+j/8;
        return type==="row"?{x:s,y:fixed}:{x:fixed,y:s};
      });
      const points=selected.map(coords).map(pair=>pair.join(",")).join(" ");
      group.append(node("polyline",{points,"data-kind":type,"data-line":i}));
    }
  }
  for(const pt of m.points){
    const p=warped?pt.warped:pt;
    const [cx,cy]=coords(p);
    group.append(node("circle",{cx,cy,r:2.8,"data-x":pt.x,"data-y":pt.y}));
  }
}
function draft(){return normalize({density:density.value,strength:strength.value});}
function reportDraft(){
  const d=draft(),c=history.current;
  $("draft-value").textContent=String(d.strength);
  $("draft-status").textContent=d.density===c.density&&d.strength===c.strength?
    "Applied settings":"Draft differs from applied settings";
}
function paint(){
  const m=mesh(history.current);
  draw("reference",m,false);draw("warped",m,true);
  $("applied").textContent=m.state.density+" × "+m.state.density+" / "+m.state.strength;
  $("count").textContent=String(m.points.length);
  $("factor").textContent=m.radialRatio.toFixed(3);
  $("shift").textContent=m.cornerShift.toFixed(4);
  $("corner").textContent=m.corner.x.toFixed(3)+", "+m.corner.y.toFixed(3);
  $("undo").disabled=!history.canUndo;
}
function sync(){
  const s=history.current;density.value=String(s.density);strength.value=String(s.strength);
  reportDraft();paint();
}
density.addEventListener("change",reportDraft);strength.addEventListener("input",reportDraft);
$("apply").addEventListener("click",()=>{history.apply(draft());sync();});
$("undo").addEventListener("click",()=>{history.undo();sync();});
$("reset").addEventListener("click",()=>{history.reset();sync();});
sync();
