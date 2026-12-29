export const PRESETS=Object.freeze({
  neutral:Object.freeze({density:5,strength:0}),
  inward:Object.freeze({density:5,strength:-25}),
  outward:Object.freeze({density:7,strength:25}),
  lattice:Object.freeze({density:9,strength:15})
});
export const DEFAULT=PRESETS.neutral;
function bound(v,lo,hi,fallback){
  const n=Number(v);
  return Number.isFinite(n)?Math.max(lo,Math.min(hi,Math.round(n))):fallback;
}
export function normalize(s){
  const density=bound(s.density,3,9,5);
  return {density:density%2?density:density+1,strength:bound(s.strength,-30,30,0)};
}
export function warp(x,y,strength){
  const factor=1+(strength/100)*(x*x+y*y)/2;
  return {x:x*factor,y:y*factor};
}
export function mesh(state){
  const s=normalize(state),positions=Array.from({length:s.density},(_,i)=>
    -1+2*i/(s.density-1));
  const samples=Array.from({length:17},(_,i)=>-1+i/8);
  const points=positions.flatMap(y=>positions.map(x=>({x,y,...{
    warped:warp(x,y,s.strength)
  }})));
  const rows=positions.map(y=>samples.map(x=>warp(x,y,s.strength)));
  const cols=positions.map(x=>samples.map(y=>warp(x,y,s.strength)));
  const corner=warp(1,1,s.strength);
  return {state:s,points,rows,cols,corner,radialRatio:corner.x,
    cornerShift:Math.hypot(corner.x-1,corner.y-1)};
}
export function createHistory(initial=DEFAULT){
  let current=normalize(initial),past=[];
  return{
    get current(){return {...current};},
    get canUndo(){return past.length>0;},
    apply(s){
      const next=normalize(s);
      if(next.density===current.density&&next.strength===current.strength)return false;
      past=[...past,current].slice(-30);current=next;return true;
    },
    undo(){if(!past.length)return false;current=past.pop();return true;},
    reset(){past=[];current=normalize(DEFAULT);}
  };
}
