"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

type Point = { id:string; name:string; x:number; y:number; z:number; color:string; locked?:boolean };
type Edge = { id:string; a:string; b:string; color:string; dashed?:boolean };
type Face = { id:string; points:string[]; color:string; opacity:number };
type Curve = { id:string; name:string; equation:string; color:string; kind:"2d"|"3d"; samples:[number,number,number][] };
type Model = { points:Point[]; edges:Edge[]; faces:Face[]; curves:Curve[] };
type Mode = "2D"|"3D";
type Tool = "select"|"point"|"segment"|"measure";
const COLORS=["#38bdf8","#f59e0b","#34d399","#f472b6","#a78bfa","#fb7185"];
const id=()=>crypto.randomUUID();
const fmt=(n:number)=>Number(n.toFixed(3)).toString();
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const initial:Model={points:[{id:"A",name:"A",x:-3,y:-2,z:0,color:COLORS[0]},{id:"B",name:"B",x:3,y:-2,z:0,color:COLORS[1]},{id:"C",name:"C",x:0,y:3,z:0,color:COLORS[2]}],edges:[{id:"AB",a:"A",b:"B",color:"#e4e4e7"},{id:"BC",a:"B",b:"C",color:"#e4e4e7"},{id:"CA",a:"C",b:"A",color:"#e4e4e7"}],faces:[{id:"ABC",points:["A","B","C"],color:"#38bdf8",opacity:.12}],curves:[]};

function sample2D(eq:string):[number,number,number][]|null {
  const s=eq.replace(/\s/g,"").toLowerCase();
  let fn:((x:number)=>number)|null=null;
  let circle:number|null=null;
  let m=s.match(/^y=([+-]?\d*\.?\d*)x([+-]\d*\.?\d+)?$/);
  if(m){const a=m[1]===""||m[1]==="+"?1:m[1]==="-"?-1:Number(m[1]);const b=Number(m[2]??0);fn=x=>a*x+b;}
  if(s==="y=x^2"||s==="y=x²")fn=x=>x*x;
  if(s==="y=-x^2"||s==="y=-x²")fn=x=>-x*x;
  m=s.match(/^x\^2\+y\^2=(\d+(?:\.\d+)?)$/);
  if(m)circle=Math.sqrt(Number(m[1]));
  if(circle!==null)return Array.from({length:181},(_,i)=>{const t=i/180*Math.PI*2;return[circle!*Math.cos(t),circle!*Math.sin(t),0] as [number,number,number];});
  if(fn)return Array.from({length:241},(_,i)=>{const x=-8+i/240*16;return[x,fn!(x),0] as [number,number,number];});
  return null;
}
function sample3D(eq:string):[number,number,number][]|null {
  const s=eq.replace(/\s/g,"").toLowerCase();
  const out:[number,number,number][]=[];
  if(s==="z=x+y"||s==="z=sin(x)cos(y)"||s==="z=sin(x)*cos(y)"){
    for(let i=0;i<=36;i++)for(let j=0;j<=36;j++){const x=-5+i*10/36,y=-5+j*10/36,z=s==="z=x+y"?x+y:Math.sin(x)*Math.cos(y);out.push([x,y,z]);}
    return out;
  }
  const m=s.match(/^x\^2\+y\^2\+z\^2=(\d+(?:\.\d+)?)$/);
  if(m){const r=Math.sqrt(Number(m[1]));for(let i=0;i<=24;i++){const phi=i/24*Math.PI;for(let j=0;j<=48;j++){const theta=j/48*Math.PI*2;out.push([r*Math.sin(phi)*Math.cos(theta),r*Math.cos(phi),r*Math.sin(phi)*Math.sin(theta)]);}}return out;}
  return null;
}

export default function GeometryLab(){
  const [mode,setMode]=useState<Mode>("3D");
  const [tool,setTool]=useState<Tool>("select");
  const [model,setModel]=useState<Model>(initial);
  const [selected,setSelected]=useState<string[]>([]);
  const [showGrid,setShowGrid]=useState(true);
  const [snap,setSnap]=useState(false);
  const [command,setCommand]=useState("");
  const [history,setHistory]=useState<Model[]>([]);
  const [future,setFuture]=useState<Model[]>([]);
  const [showMeasure,setShowMeasure]=useState(true);
  const [notice,setNotice]=useState("");
  const hostRef=useRef<HTMLDivElement>(null);
  const sceneRef=useRef<THREE.Scene|null>(null);
  const cameraRef=useRef<THREE.PerspectiveCamera|null>(null);
  const rendererRef=useRef<THREE.WebGLRenderer|null>(null);
  const orbitRef=useRef<OrbitControls|null>(null);
  const objectsRef=useRef(new Map<string,THREE.Object3D>());
  const stateRef=useRef({model,selected,tool});
  const dragRef=useRef<{id:string;plane:THREE.Plane;before:Model}|null>(null);
  const snapRef=useRef(snap);
  const pointDragRef=useRef<{id:string;before:Model}|null>(null);
  useEffect(()=>{snapRef.current=snap;},[snap]);
  const svgRef=useRef<SVGSVGElement>(null);
  const [viewBox,setViewBox]=useState({x:-10,y:-10,w:20,h:20});
  const [panStart,setPanStart]=useState<{x:number;y:number;vx:number;vy:number}|null>(null);
  const pointMap=useMemo(()=>new Map(model.points.map(p=>[p.id,p])),[model.points]);
  const picked=selected.length===1?(model.points.find(p=>p.id===selected[0])??model.edges.find(e=>e.id===selected[0])??model.faces.find(f=>f.id===selected[0])??model.curves.find(c=>c.id===selected[0])??null):null;
  useEffect(()=>{stateRef.current={model,selected,tool};},[model,selected,tool]);
  const inform=(s:string)=>{setNotice(s);window.setTimeout(()=>setNotice(""),2400);};
  const commit=(next:Model)=>{setHistory(h=>[...h,model].slice(-80));setFuture([]);setModel(next);};
  const updatePoint=(pid:string,patch:Partial<Point>,record=true)=>{const next={...model,points:model.points.map(p=>p.id===pid?{...p,...patch}:p)};if(record)commit(next);else setModel(next);};
  const addPoint=(x=0,y=0,z=0)=>{const name="P"+(model.points.length+1),p={id:id(),name,x:snap?Math.round(x):x,y:snap?Math.round(y):y,z,color:COLORS[model.points.length%COLORS.length]};commit({...model,points:[...model.points,p]});setSelected([p.id]);setTool("select");};
  const connectSelected=()=>{const ids=selected.filter(s=>pointMap.has(s));if(ids.length<2){inform("Chọn ít nhất hai điểm.");return;}const edges=[...model.edges];for(let i=1;i<ids.length;i++){const a=ids[i-1],b=ids[i],eid=[a,b].sort().join("~");if(!edges.some(e=>e.id===eid))edges.push({id:eid,a,b,color:"#e4e4e7"});}commit({...model,edges});setSelected([edges[edges.length-1].id]);};
  const removeSelected=()=>{const gone=new Set(selected),pointIds=new Set(model.points.filter(p=>gone.has(p.id)).map(p=>p.id));commit({...model,points:model.points.filter(p=>!gone.has(p.id)),edges:model.edges.filter(e=>!gone.has(e.id)&&!pointIds.has(e.a)&&!pointIds.has(e.b)),faces:model.faces.filter(f=>!gone.has(f.id)&&!f.points.some(p=>pointIds.has(p))),curves:model.curves.filter(c=>!gone.has(c.id))});setSelected([]);};
  const addEquation=()=>{const eq=command.trim();if(!eq)return;const samples=mode==="2D"?sample2D(eq):sample3D(eq);if(!samples){inform("Phương trình này chưa được hỗ trợ.");return;}const curve:Curve={id:id(),name:eq,equation:eq,color:"#a78bfa",kind:mode==="2D"?"2d":"3d",samples};commit({...model,curves:[...model.curves,curve]});setSelected([curve.id]);setCommand("");};
  const undo=()=>{if(!history.length)return;setFuture(f=>[model,...f]);setModel(history[history.length-1]);setHistory(h=>h.slice(0,-1));setSelected([]);};
  const redo=()=>{if(!future.length)return;setHistory(h=>[...h,model]);setModel(future[0]);setFuture(f=>f.slice(1));setSelected([]);};
  const exportJSON=()=>{const blob=new Blob([JSON.stringify({mode,model},null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="geometry-project.json";a.click();URL.revokeObjectURL(a.href);};
  const exportSVG=()=>{if(mode!=="2D"||!svgRef.current)return;const copy=svgRef.current.cloneNode(true) as SVGSVGElement;copy.setAttribute("xmlns","http://www.w3.org/2000/svg");const blob=new Blob([new XMLSerializer().serializeToString(copy)],{type:"image/svg+xml"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="geometry.svg";a.click();URL.revokeObjectURL(a.href);};
  const exportPNG=()=>{const canvas=rendererRef.current?.domElement;if(mode==="3D"&&canvas){const a=document.createElement("a");a.href=canvas.toDataURL("image/png");a.download="geometry.png";a.click();}else if(svgRef.current){const xml=new XMLSerializer().serializeToString(svgRef.current),url=URL.createObjectURL(new Blob([xml],{type:"image/svg+xml"})),img=new Image();img.onload=()=>{const c=document.createElement("canvas");c.width=1600;c.height=1200;const ctx=c.getContext("2d");if(ctx){ctx.fillStyle="#09090b";ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);const a=document.createElement("a");a.href=c.toDataURL("image/png");a.download="geometry.png";a.click();}URL.revokeObjectURL(url);};img.src=url;}};
  useEffect(()=>{const host=hostRef.current;if(!host)return;const scene=new THREE.Scene();scene.background=new THREE.Color("#09090b");sceneRef.current=scene;const camera=new THREE.PerspectiveCamera(45,host.clientWidth/Math.max(host.clientHeight,1),.1,500);camera.position.set(10,9,12);cameraRef.current=camera;const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));renderer.setSize(host.clientWidth,host.clientHeight);host.appendChild(renderer.domElement);rendererRef.current=renderer;scene.add(new THREE.HemisphereLight(0xffffff,0x3f3f46,2));const light=new THREE.DirectionalLight(0xffffff,1.1);light.position.set(8,12,10);scene.add(light);const grid=new THREE.GridHelper(24,24,0x52525b,0x27272a);grid.name="grid";scene.add(grid);const axes=new THREE.AxesHelper(8);axes.name="axes";scene.add(axes);const orbit=new OrbitControls(camera,renderer.domElement);orbit.enableDamping=true;orbit.dampingFactor=.08;orbitRef.current=orbit;
    const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();const pick=(e:PointerEvent)=>{const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(pointer,camera);return ray.intersectObjects([...objectsRef.current.values()],true).find(h=>h.object.userData.pointId)?.object.userData.pointId as string|undefined;};
    const down=(e:PointerEvent)=>{if(e.button!==0)return;const pid=pick(e);if(!pid&&stateRef.current.tool==="point"){const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(pointer,camera);const hit=new THREE.Vector3();if(ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),hit)){const cur=stateRef.current.model;const name="P"+(cur.points.length+1),p={id:crypto.randomUUID(),name,x:snapRef.current?Math.round(hit.x):hit.x,y:0,z:snapRef.current?Math.round(hit.z):hit.z,color:COLORS[cur.points.length%COLORS.length]};setHistory(h=>[...h,cur].slice(-80));setFuture([]);setModel({...cur,points:[...cur.points,p]});setSelected([p.id]);setTool("select");}return;}if(pid){const p=stateRef.current.model.points.find(x=>x.id===pid);if(!p)return;if(e.shiftKey)setSelected(s=>s.includes(pid)?s.filter(x=>x!==pid):[...s,pid]);else setSelected([pid]);if(!p.locked){const plane=new THREE.Plane(new THREE.Vector3(0,1,0),-p.y);dragRef.current={id:pid,plane,before:stateRef.current.model};orbit.enabled=false;}}};
    const move=(e:PointerEvent)=>{if(!dragRef.current)return;const r=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height)*2+1);ray.setFromCamera(pointer,camera);const hit=new THREE.Vector3();if(ray.ray.intersectPlane(dragRef.current.plane,hit)){const x=snapRef.current?Math.round(hit.x):hit.x,z=snapRef.current?Math.round(hit.z):hit.z;const cur=stateRef.current.model;const next={...cur,points:cur.points.map(p=>p.id===dragRef.current?.id?{...p,x,y:p.y,z}:p)};setModel(next);}};
    const up=()=>{const before=dragRef.current?.before;if(before){setHistory(h=>[...h,before].slice(-80));setFuture([]);}dragRef.current=null;orbit.enabled=true;};
    renderer.domElement.addEventListener("pointerdown",down);renderer.domElement.addEventListener("pointermove",move);window.addEventListener("pointerup",up);
    const resize=new ResizeObserver(()=>{const w=host.clientWidth,h=Math.max(host.clientHeight,1);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);});resize.observe(host);let raf=0;const animate=()=>{raf=requestAnimationFrame(animate);orbit.update();renderer.render(scene,camera);};animate();
    return()=>{cancelAnimationFrame(raf);resize.disconnect();renderer.domElement.removeEventListener("pointerdown",down);renderer.domElement.removeEventListener("pointermove",move);window.removeEventListener("pointerup",up);orbit.dispose();renderer.dispose();objectsRef.current.clear();if(renderer.domElement.parentNode===host)host.removeChild(renderer.domElement);};
  },[]);
  useEffect(()=>{const scene=sceneRef.current;if(!scene)return;for(const obj of objectsRef.current.values()){scene.remove(obj);const mesh=obj as THREE.Mesh;mesh.geometry?.dispose();const mat=mesh.material;if(Array.isArray(mat))mat.forEach(m=>m.dispose());else mat?.dispose();}objectsRef.current.clear();const add=(key:string,obj:THREE.Object3D)=>{obj.userData.objectKey=key;scene.add(obj);objectsRef.current.set(key,obj);};
    if(showGrid){const g=scene.getObjectByName("grid");if(g)g.visible=true;const a=scene.getObjectByName("axes");if(a)a.visible=true;}else{const g=scene.getObjectByName("grid");if(g)g.visible=false;const a=scene.getObjectByName("axes");if(a)a.visible=false;}
    model.faces.forEach(f=>{const ps=f.points.map(k=>pointMap.get(k)).filter(Boolean) as Point[];if(ps.length<3)return;const verts:number[]=[];for(let i=1;i<ps.length-1;i++)verts.push(ps[0].x,ps[0].y,ps[0].z,ps[i].x,ps[i].y,ps[i].z,ps[i+1].x,ps[i+1].y,ps[i+1].z);const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(verts,3));geo.computeVertexNormals();add(f.id,new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:f.color,transparent:true,opacity:f.opacity,side:THREE.DoubleSide,depthWrite:false})) );});
    model.edges.forEach(e=>{const a=pointMap.get(e.a),b=pointMap.get(e.b);if(!a||!b)return;const geo=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a.x,a.y,a.z),new THREE.Vector3(b.x,b.y,b.z)]);add(e.id,new THREE.Line(geo,new THREE.LineBasicMaterial({color:e.color})));});
    model.points.forEach(p=>{const mesh=new THREE.Mesh(new THREE.SphereGeometry(.13,16,12),new THREE.MeshStandardMaterial({color:selected.includes(p.id)?"#ffffff":p.color}));mesh.position.set(p.x,p.y,p.z);mesh.userData.pointId=p.id;add(p.id,mesh);});
    model.curves.filter(c=>c.kind==="3d").forEach(c=>{if(c.samples.length<2)return;const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.Float32BufferAttribute(c.samples.flat(),3));const isSphere=c.equation.replace(/\s/g,"").includes("x^2+y^2+z^2");const rows=isSphere?25:37,cols=isSphere?49:37;const indices:number[]=[];for(let i=0;i<rows-1;i++)for(let j=0;j<cols-1;j++){const a=i*cols+j,b=a+cols;indices.push(a,b,a+1,b,b+1,a+1);}geo.setIndex(indices);geo.computeVertexNormals();add(c.id,new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:c.color,transparent:true,opacity:.42,side:THREE.DoubleSide,roughness:.65})));});
  },[model,pointMap,selected,showGrid]);
  useEffect(()=>{const key=(e:KeyboardEvent)=>{if((e.target as HTMLElement)?.matches("input,textarea"))return;if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="z"){e.preventDefault();e.shiftKey?redo():undo();return;}if(e.key==="Escape"){setSelected([]);return;}if(e.key==="Delete"||e.key==="Backspace"){removeSelected();return;}if(e.key.toLowerCase()==="v")setTool("select");if(e.key.toLowerCase()==="p")setTool("point");if(e.key.toLowerCase()==="l")setTool("segment");};window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);});
  const toSvgPoint=(e:React.PointerEvent<SVGSVGElement>)=>{const p=svgRef.current!.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svgRef.current!.getScreenCTM()!.inverse());return{x:q.x,y:-q.y};};
  const svgDown=(e:React.PointerEvent<SVGSVGElement>)=>{if(e.button===1||e.altKey){setPanStart({x:e.clientX,y:e.clientY,vx:viewBox.x,vy:viewBox.y});return;}const p=toSvgPoint(e);if(tool==="point"){addPoint(p.x,p.y,0);return;}const target=(e.target as SVGElement).closest("[data-point]") as SVGElement|null;if(target){const pid=target.getAttribute("data-point")!;if(e.shiftKey)setSelected(s=>s.includes(pid)?s.filter(x=>x!==pid):[...s,pid]);else{setSelected([pid]);if(tool==="select"&&!pointMap.get(pid)?.locked)pointDragRef.current={id:pid,before:model};}return;}setSelected([]);};
  const svgMove=(e:React.PointerEvent<SVGSVGElement>)=>{if(pointDragRef.current){const p=toSvgPoint(e),pid=pointDragRef.current.id;setModel(m=>({...m,points:m.points.map(v=>v.id===pid?{...v,x:snap?Math.round(p.x):p.x,y:snap?Math.round(p.y):p.y}:v)}));return;}if(panStart){const rect=svgRef.current!.getBoundingClientRect(),dx=(e.clientX-(panStart.x))*viewBox.w/rect.width,dy=(e.clientY-panStart.y)*viewBox.h/rect.height;setViewBox(v=>({...v,x:panStart.vx-dx,y:panStart.vy+dy}));return;}};
  const svgUp=()=>{const before=pointDragRef.current?.before;if(before){setHistory(h=>[...h,before].slice(-80));setFuture([]);}pointDragRef.current=null;setPanStart(null);};
  const zoom2D=(e:React.WheelEvent<SVGSVGElement>)=>{e.preventDefault();const factor=e.deltaY>0?1.12:.89;setViewBox(v=>{const w=v.w*factor,h=v.h*factor;return{x:v.x-(w-v.w)/2,y:v.y-(h-v.h)/2,w,h};});};
  return <div className="flex h-[calc(100vh-3.5rem)] min-h-[620px] flex-col bg-[#09090b] text-zinc-100">
    <header className="flex min-h-14 flex-wrap items-center justify-between gap-2 border-b border-[#27272a] bg-[#09090b] px-4 py-2">
      <div className="flex items-center gap-2"><span className="text-sm font-semibold tracking-tight">GEOMETRY <span className="text-zinc-500">STUDIO</span></span><span className="h-4 w-px bg-zinc-700"/><div className="flex rounded-lg border border-zinc-800 p-0.5">{(["2D","3D"] as Mode[]).map(v=><button key={v} onClick={()=>{setMode(v);setSelected([]);}} className={`rounded-md px-4 py-1.5 text-xs font-semibold ${mode===v?"bg-zinc-100 text-zinc-950":"text-zinc-400 hover:text-white"}`}>{v}</button>)}</div></div>
      <div className="flex items-center gap-1.5"><button onClick={undo} disabled={!history.length} className="rounded-md border border-zinc-800 px-2.5 py-1.5 text-xs text-zinc-300 disabled:opacity-30">↶</button><button onClick={redo} disabled={!future.length} className="rounded-md border border-zinc-800 px-2.5 py-1.5 text-xs text-zinc-300 disabled:opacity-30">↷</button><button onClick={()=>setShowGrid(v=>!v)} className={`rounded-md border px-2.5 py-1.5 text-xs ${showGrid?"border-zinc-700 text-zinc-200":"border-zinc-800 text-zinc-500"}`}>Lưới</button><button onClick={()=>setSnap(v=>!v)} className={`rounded-md border px-2.5 py-1.5 text-xs ${snap?"border-sky-500/60 text-sky-300":"border-zinc-800 text-zinc-500"}`}>Bám lưới</button><button onClick={exportPNG} className="rounded-md border border-zinc-800 px-2.5 py-1.5 text-xs text-zinc-300">PNG</button><button onClick={exportSVG} disabled={mode!=="2D"} className="rounded-md border border-zinc-800 px-2.5 py-1.5 text-xs text-zinc-300 disabled:opacity-30">SVG</button><button onClick={exportJSON} className="rounded-md bg-zinc-100 px-2.5 py-1.5 text-xs font-semibold text-zinc-950">JSON</button></div>
    </header>
    <div className="grid min-h-0 flex-1 transition-[grid-template-columns] duration-200" style={{gridTemplateColumns:picked?"58px minmax(0,1fr) 280px":"58px minmax(0,1fr) 0px"}}>
      <nav className="flex flex-col items-center gap-1 border-r border-[#27272a] bg-[#0c0c0e] py-3">{([{id:"select",label:"Chọn",key:"V"},{id:"point",label:"Điểm",key:"P"},{id:"segment",label:"Nối",key:"L"},{id:"measure",label:"Đo",key:"M"}] as {id:Tool;label:string;key:string}[]).map(t=><button key={t.id} onClick={()=>setTool(t.id)} title={t.label+" · "+t.key} className={`w-11 rounded-lg px-1 py-3 text-[10px] ${tool===t.id?"bg-zinc-800 text-white":"text-zinc-500 hover:bg-zinc-900 hover:text-zinc-200"}`}><span className="block text-base">{t.id==="select"?"↖":t.id==="point"?"＋":t.id==="segment"?"／":"⌖"}</span>{t.label}</button>)}<div className="mt-auto text-[9px] text-zinc-600">ESC</div></nav>
      <main className="relative min-w-0 overflow-hidden bg-[#09090b]">
        <div ref={hostRef} className={`absolute inset-0 ${mode==="3D"?"":"hidden"}`} onContextMenu={e=>e.preventDefault()}/>{mode==="2D"&&<svg ref={svgRef} viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`} className="absolute inset-0 h-full w-full touch-none" onPointerDown={svgDown} onPointerMove={svgMove} onPointerUp={svgUp} onPointerCancel={svgUp} onWheel={zoom2D}>
          {showGrid&&<g opacity=".55">{Array.from({length:61},(_,i)=>i-30).map(n=><g key={n}><line x1={n} y1="-30" x2={n} y2="30" stroke={n===0?"#71717a":"#27272a"} strokeWidth={n===0 ? 0.025 : 0.012}/><line x1="-30" y1={n} x2="30" y2={n} stroke={n===0?"#71717a":"#27272a"} strokeWidth={n===0 ? 0.025 : 0.012}/></g>)}</g>}
          <g transform="scale(1,-1)"><g stroke="#a1a1aa" strokeWidth=".035"><line x1="-30" y1="0" x2="30" y2="0"/><line x1="0" y1="-30" x2="0" y2="30"/></g>
          {model.curves.filter(c=>c.kind==="2d").map(c=><polyline key={c.id} points={c.samples.map(p=>p.slice(0,2).join(",")).join(" ")} fill="none" stroke={c.color} strokeWidth=".055" vectorEffect="non-scaling-stroke"/> )}
          {model.edges.map(e=>{const a=pointMap.get(e.a),b=pointMap.get(e.b);return a&&b?<line key={e.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={e.color} strokeWidth=".045" vectorEffect="non-scaling-stroke"/>:null;})}
          {model.faces.map(f=>{const pts=f.points.map(k=>pointMap.get(k)).filter(Boolean) as Point[];return <polygon key={f.id} points={pts.map(p=>p.x+","+p.y).join(" ")} fill={f.color} fillOpacity={f.opacity} stroke={f.color} strokeWidth=".025"/>;})}
          {model.points.map(p=><g key={p.id} data-point={p.id} onPointerDown={e=>{e.stopPropagation();e.currentTarget.ownerSVGElement?.setPointerCapture(e.pointerId);if(e.shiftKey)setSelected(s=>s.includes(p.id)?s.filter(x=>x!==p.id):[...s,p.id]);else{setSelected([p.id]);if(tool==="select"&&!p.locked)pointDragRef.current={id:p.id,before:model};}}}><circle cx={p.x} cy={p.y} r={selected.includes(p.id) ? 0.16 : 0.11} fill={p.color} stroke="#09090b" strokeWidth=".035"/></g>)}
          </g>
          {model.points.map(p=><text key={"label-"+p.id} x={p.x+.18} y={-p.y+.18} fill="#e4e4e7" fontSize=".32" stroke="#09090b" strokeWidth=".025" paintOrder="stroke">{p.name}</text>)}
          <text x={viewBox.x+1} y={viewBox.y+1} fill="#71717a" fontSize=".3">X →   Y ↑</text>
        </svg>}
        <div className="pointer-events-none absolute left-3 top-3 rounded-md border border-zinc-800 bg-[#09090b]/85 px-2.5 py-2 font-mono text-[10px] text-zinc-500">{mode} · {model.points.length} P · {model.edges.length} SEG · {model.curves.length} EQ</div>
        {notice&&<div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-xs text-zinc-200 shadow-xl">{notice}</div>}
        <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-xl border border-zinc-700 bg-zinc-900/95 p-1.5 shadow-xl backdrop-blur">{<button onClick={connectSelected} className="rounded-lg px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-800">Nối điểm</button>}<button onClick={()=>setTool("point")} className="rounded-lg px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-800">＋ Điểm</button><button onClick={()=>setShowMeasure(v=>!v)} className="rounded-lg px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-800">Đo</button><button onClick={removeSelected} className="rounded-lg px-3 py-2 text-xs text-rose-300 hover:bg-rose-500/10">Xóa</button></div>
      </main>
      {picked&&<aside className="overflow-y-auto border-l border-[#27272a] bg-[#0c0c0e] p-4"><div className="mb-4 flex items-center justify-between"><h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">Inspector</h2><button onClick={()=>setSelected([])} className="text-xs text-zinc-500 hover:text-white">×</button></div>
        {"x" in picked?<><div className="mb-3 text-sm font-semibold">{picked.name}</div><div className="grid grid-cols-2 gap-2">{(["x","y","z"] as const).map(axis=><label key={axis} className="text-[10px] uppercase text-zinc-500">{axis}<input type="number" step="any" value={picked[axis]} onChange={e=>updatePoint(picked.id,{[axis]:Number(e.target.value)})} className="mt-1 w-full rounded-md border border-zinc-800 bg-zinc-950 px-2 py-2 font-mono text-xs text-zinc-100"/></label>)}</div><label className="mt-3 flex items-center gap-2 text-xs text-zinc-400"><input type="checkbox" checked={!!picked.locked} onChange={e=>updatePoint(picked.id,{locked:e.target.checked})}/> Khóa vị trí</label><p className="mt-3 font-mono text-[10px] text-zinc-500">({fmt(picked.x)}, {fmt(picked.y)}, {fmt(picked.z)})</p></>:<div className="text-xs text-zinc-300">{ "equation" in picked?picked.equation:"Đối tượng hình học"}</div>}
        <button onClick={removeSelected} className="mt-5 w-full rounded-md border border-rose-900/60 px-3 py-2 text-xs text-rose-300 hover:bg-rose-950/40">Xóa đối tượng</button>
        {showMeasure&&"a" in picked&&<p className="mt-3 font-mono text-xs text-zinc-400">Độ dài: {fmt(distance(pointMap.get(picked.a)!,pointMap.get(picked.b)!))}</p>}
      </aside>}
    </div>
    <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-[#27272a] bg-[#09090b] px-4 py-2"><form className="flex min-w-0 flex-1 items-center gap-2" onSubmit={e=>{e.preventDefault();addEquation();}}><span className="font-mono text-xs text-violet-400">ƒx</span><input value={command} onChange={e=>setCommand(e.target.value)} placeholder={mode==="2D"?"y = 2x + 1   ·   y = x^2   ·   x^2 + y^2 = 25":"z = x + y   ·   z = sin(x)cos(y)   ·   x^2 + y^2 + z^2 = 16"} className="min-w-0 flex-1 bg-transparent py-1.5 font-mono text-xs text-zinc-200 outline-none placeholder:text-zinc-600"/><button className="rounded-md bg-zinc-100 px-3 py-1.5 text-xs font-semibold text-zinc-950">+ Phương trình</button></form><span className="font-mono text-[9px] text-zinc-600">V · P · L · DEL · ESC</span></footer>
  </div>;
}
