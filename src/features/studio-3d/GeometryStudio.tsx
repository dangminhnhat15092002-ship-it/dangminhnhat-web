"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

type Point = { id: string; name: string; x: number; y: number; z: number; color: string };
type Edge = { id: string; a: string; b: string; color: string; dashed: boolean; width: number };
type Face = { id: string; points: [string, string, string]; color: string; opacity: number };
type GeoObject = { id: string; type: "point" | "edge" | "face"; name: string };
type Model = { name: string; points: Point[]; edges: Edge[]; faces: Face[] };
type Tool = "select" | "point" | "segment" | "plane" | "presets" | "equation";
const palette = ["#38bdf8", "#f59e0b", "#34d399", "#f472b6", "#a78bfa", "#fb7185"];
const uid = () => `obj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const pairId = (a: string, b: string) => [a, b].sort().join("~");
const fmt = (n: number) => Number(n.toFixed(3)).toString();
const dist = (a: Point, b: Point) => Math.hypot(a.x-b.x, a.y-b.y, a.z-b.z);
function preset(kind: string): Model {
  const p = (name: string, x: number, y: number, z: number, i: number): Point => ({ id: name, name, x, y, z, color: palette[i % palette.length] });
  const points = kind === "cube"
    ? [p("A",-2,0,-2,0),p("B",2,0,-2,1),p("C",2,0,2,2),p("D",-2,0,2,3),p("A′",-2,4,-2,4),p("B′",2,4,-2,5),p("C′",2,4,2,0),p("D′",-2,4,2,1)]
    : kind === "prism"
    ? [p("A",-2,0,-1,0),p("B",2,0,-1,1),p("C",0,0,2,2),p("A′",-2,3,-1,3),p("B′",2,3,-1,4),p("C′",0,3,2,5)]
    : kind === "pyramid"
    ? [p("A",-2,0,-2,0),p("B",2,0,-2,1),p("C",2,0,2,2),p("D",-2,0,2,3),p("S",0,4,0,4)]
    : [p("A",-2,0,-1,0),p("B",2,0,-1,1),p("C",0,0,2,2),p("S",0,4,0,3)];
  const pairs: [string,string][] = kind === "cube"
    ? [["A","B"],["B","C"],["C","D"],["D","A"],["A′","B′"],["B′","C′"],["C′","D′"],["D′","A′"],["A","A′"],["B","B′"],["C","C′"],["D","D′"]]
    : kind === "prism"
    ? [["A","B"],["B","C"],["C","A"],["A′","B′"],["B′","C′"],["C′","A′"],["A","A′"],["B","B′"],["C","C′"]]
    : kind === "pyramid"
    ? [["A","B"],["B","C"],["C","D"],["D","A"],["S","A"],["S","B"],["S","C"],["S","D"]]
    : [["A","B"],["B","C"],["C","A"],["S","A"],["S","B"],["S","C"]];
  const triples: [string,string,string][] = kind === "cube"
    ? [["A","B","C"],["A","C","D"],["A′","B′","C′"],["A′","C′","D′"],["A","B","B′"],["A","B′","A′"],["B","C","C′"],["B","C′","B′"],["C","D","D′"],["C","D′","C′"],["D","A","A′"],["D","A′","D′"]]
    : kind === "prism"
    ? [["A","B","C"],["A′","B′","C′"],["A","B","B′"],["A","B′","A′"],["B","C","C′"],["B","C′","B′"],["C","A","A′"],["C","A′","C′"]]
    : kind === "pyramid"
    ? [["A","B","C"],["A","C","D"],["S","A","B"],["S","B","C"],["S","C","D"],["S","D","A"]]
    : [["A","B","C"],["S","A","B"],["S","B","C"],["S","C","A"]];
  return { name: ({cube:"Hình lập phương",prism:"Lăng trụ tam giác",pyramid:"Hình chóp tứ giác",tetra:"Tứ diện"} as Record<string,string>)[kind] ?? "Tứ diện",
    points, edges:pairs.map(([a,b])=>({id:pairId(a,b),a,b,color:"#cbd5e1",dashed:false,width:2})),
    faces:triples.map(([a,b,c])=>({id:[a,b,c].sort().join("~"),points:[a,b,c],color:"#38bdf8",opacity:.16})) };
}

export default function GeometryStudio() {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene|null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera|null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer|null>(null);
  const orbitRef = useRef<OrbitControls|null>(null);
  const objectsRef = useRef(new Map<string, THREE.Object3D>());
  const stateRef = useRef<{model:Model; selected:string[]; tool:Tool}>({model:preset("tetra"),selected:["A"],tool:"select"});
  const [model,setModel] = useState<Model>(()=>preset("tetra"));
  const [selected,setSelected] = useState<string[]>(["A"]);
  const [tool,setTool] = useState<Tool>("select");
  const [command,setCommand] = useState("");
  const [notice,setNotice] = useState("");
  const [menu,setMenu] = useState<{x:number;y:number;ids:string[]}|null>(null);
  const [showGrid,setShowGrid] = useState(true);
  const [showLabels,setShowLabels] = useState(true);
  const [view,setView] = useState("3D");
  const [rename,setRename] = useState("");
  const pointMap = useMemo(()=>new Map(model.points.map(p=>[p.id,p])),[model.points]);
  const selectedObject = useMemo(()=>{
    const id=selected[0];
    return model.points.find(p=>p.id===id) ?? model.edges.find(e=>e.id===id) ?? model.faces.find(f=>f.id===id) ?? null;
  },[model,selected]);

  useEffect(()=>{stateRef.current={model,selected,tool};},[model,selected,tool]);

  const notify = useCallback((s:string)=>{setNotice(s); window.setTimeout(()=>setNotice(""),2800);},[]);
  const setModelAndSelect = (next:Model, ids:string[]=[])=>{setModel(next);setSelected(ids);};

  useEffect(()=>{
    const host=mountRef.current; if(!host)return;
    const scene=new THREE.Scene(); scene.background=new THREE.Color("#0b1220"); sceneRef.current=scene;
    const camera=new THREE.PerspectiveCamera(42,host.clientWidth/Math.max(host.clientHeight,1),.1,1000);
    camera.position.set(9,7,10); cameraRef.current=camera;
    const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:"default"});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)); renderer.setSize(host.clientWidth,host.clientHeight); host.appendChild(renderer.domElement); rendererRef.current=renderer;
    scene.add(new THREE.HemisphereLight(0xffffff,0x334155,2));
    const light=new THREE.DirectionalLight(0xffffff,1.3); light.position.set(8,12,10); scene.add(light);
    const grid=new THREE.GridHelper(20,20,0x64748b,0x263449); grid.name="grid"; scene.add(grid);
    const axes=new THREE.AxesHelper(8); axes.name="axes"; scene.add(axes);
    const orbit=new OrbitControls(camera,renderer.domElement); orbit.enableDamping=true; orbit.dampingFactor=.075; orbit.mouseButtons.LEFT=THREE.MOUSE.ROTATE; orbit.mouseButtons.RIGHT=THREE.MOUSE.PAN; orbitRef.current=orbit;
    const ray=new THREE.Raycaster(); ray.params.Line={threshold:.09};
    const pointer=new THREE.Vector2();
    const pick=(ev:MouseEvent)=>{
      const r=renderer.domElement.getBoundingClientRect(); pointer.set((ev.clientX-r.left)/r.width*2-1,-((ev.clientY-r.top)/r.height*2-1));
      ray.setFromCamera(pointer,camera);
      const hits=ray.intersectObjects([...objectsRef.current.values()],false);
      return hits[0]?.object.userData.objectId as string|undefined;
    };
    const onClick=(ev:MouseEvent)=>{
      if(ev.button!==0 || (ev.target as HTMLElement).closest("[data-overlay]"))return;
      const id=pick(ev); if(!id)return;
      const cur=stateRef.current.selected;
      setSelected(ev.shiftKey?(cur.includes(id)?cur.filter(x=>x!==id):[...cur,id]):[id]);
    };
    const onContext=(ev:MouseEvent)=>{
      ev.preventDefault(); const id=pick(ev); const cur=stateRef.current.selected;
      const ids=id?(cur.includes(id)?cur:[id]):cur;
      if(id && !cur.includes(id))setSelected([id]);
      const r=host.getBoundingClientRect(); setMenu({x:Math.min(ev.clientX-r.left,r.width-210),y:Math.min(ev.clientY-r.top,r.height-190),ids});
    };
    renderer.domElement.addEventListener("click",onClick);
    renderer.domElement.addEventListener("contextmenu",onContext);
    const resize=()=>{const w=host.clientWidth,h=Math.max(host.clientHeight,1);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
    const observer=new ResizeObserver(resize); observer.observe(host);
    let raf=0; const animate=()=>{raf=requestAnimationFrame(animate);orbit.update();renderer.render(scene,camera);}; animate();
    return ()=>{cancelAnimationFrame(raf);observer.disconnect();renderer.domElement.removeEventListener("click",onClick);renderer.domElement.removeEventListener("contextmenu",onContext);orbit.dispose();renderer.dispose();objectsRef.current.forEach(o=>{const m=o as THREE.Mesh; m.geometry?.dispose(); const mat=m.material; if(Array.isArray(mat))mat.forEach(x=>x.dispose()); else mat?.dispose();});objectsRef.current.clear();if(renderer.domElement.parentNode===host)host.removeChild(renderer.domElement);sceneRef.current=null;};
  },[]);

  useEffect(()=>{
    const scene=sceneRef.current;if(!scene)return;
    objectsRef.current.forEach(o=>{scene.remove(o);const m=o as THREE.Mesh;m.geometry?.dispose();const mat=m.material;if(Array.isArray(mat))mat.forEach(x=>x.dispose());else mat?.dispose();});objectsRef.current.clear();
    const add=(id:string,obj:THREE.Object3D)=>{obj.userData.objectId=id;scene.add(obj);objectsRef.current.set(id,obj);};
    model.faces.forEach(f=>{const pts=f.points.map(id=>pointMap.get(id)).filter(Boolean) as Point[];if(pts.length!==3)return;
      const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(pts.flatMap(p=>[p.x,p.y,p.z]),3));g.computeVertexNormals();
      add(f.id,new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:f.color,transparent:true,opacity:f.opacity,side:THREE.DoubleSide,depthWrite:false})));
    });
    model.edges.forEach(e=>{const a=pointMap.get(e.a),b=pointMap.get(e.b);if(!a||!b)return;const g=new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a.x,a.y,a.z),new THREE.Vector3(b.x,b.y,b.z)]);
      const mat=e.dashed?new THREE.LineDashedMaterial({color:e.color,dashSize:.18,gapSize:.12,linewidth:e.width}):new THREE.LineBasicMaterial({color:e.color,linewidth:e.width});
      const line=new THREE.Line(g,mat);if(e.dashed)line.computeLineDistances();add(e.id,line);
    });
    model.points.forEach(p=>{const mesh=new THREE.Mesh(new THREE.SphereGeometry(.105,18,14),new THREE.MeshStandardMaterial({color:p.color,roughness:.45}));
      mesh.position.set(p.x,p.y,p.z);add(p.id,mesh);
      if(showLabels){const canvas=document.createElement("canvas");canvas.width=256;canvas.height=96;const ctx=canvas.getContext("2d");if(ctx){ctx.font="bold 48px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=7;ctx.strokeStyle="#0b1220";ctx.strokeText(p.name,128,48);ctx.fillStyle="#f8fafc";ctx.fillText(p.name,128,48);}
        const tex=new THREE.CanvasTexture(canvas);const sprite=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,transparent:true,depthTest:false}));sprite.raycast=()=>{};sprite.scale.set(.72,.27,1);sprite.position.set(p.x+.16,p.y+.2,p.z);add("label:"+p.id,sprite);}
    });
    const grid=scene.getObjectByName("grid"),axes=scene.getObjectByName("axes");if(grid)grid.visible=showGrid;if(axes)axes.visible=showGrid;
  },[model,showLabels,showGrid,pointMap]);

  useEffect(()=>{const camera=cameraRef.current,orbit=orbitRef.current;if(!camera||!orbit)return;const d=14; if(view==="Oxy")camera.position.set(0,0,d);else if(view==="Oxz")camera.position.set(0,d,.01);else if(view==="Oyz")camera.position.set(d,0,0);else camera.position.set(9,7,10);orbit.target.set(0,0,0);camera.lookAt(0,0,0);orbit.update();},[view]);

  const createEdge=(a:string,b:string)=>{if(!a||!b||a===b){notify("Hãy chọn hai điểm khác nhau.");return;}const id=pairId(a,b);if(model.edges.some(e=>e.id===id)){notify("Đoạn thẳng đã tồn tại.");return;}setModel(m=>({...m,edges:[...m.edges,{id,a,b,color:"#e2e8f0",dashed:false,width:2}]}));setSelected([id]);notify("Đã nối đoạn thẳng.");};
  const createFace=(ids:string[])=>{if(ids.length!==3||new Set(ids).size!==3||ids.some(id=>!pointMap.has(id))){notify("Cần chọn đúng 3 điểm.");return;}const id=[...ids].sort().join("~");if(model.faces.some(f=>f.id===id)){notify("Mặt tam giác đã tồn tại.");return;}setModel(m=>({...m,faces:[...m.faces,{id,points:ids as [string,string,string],color:"#38bdf8",opacity:.2}]}));setSelected([id]);notify("Đã tạo mặt phẳng tam giác.");};
  const deleteObjects=(ids:string[])=>{const pointIds=ids.filter(id=>pointMap.has(id));setModel(m=>({...m,points:m.points.filter(p=>!pointIds.includes(p.id)),edges:m.edges.filter(e=>!ids.includes(e.id)&&!pointIds.includes(e.a)&&!pointIds.includes(e.b)),faces:m.faces.filter(f=>!ids.includes(f.id)&&!f.points.some(p=>pointIds.includes(p)))}));setSelected([]);setMenu(null);notify("Đã xóa đối tượng.");};
  const midpoint=(ids:string[])=>{const [a,b]=ids.map(id=>pointMap.get(id));if(!a||!b||a.id===b.id)return;let name="M",i=1;while(model.points.some(p=>p.name===name))name="M"+(++i);const p={id:uid(),name,x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:(a.z+b.z)/2,color:"#fbbf24"};setModel(m=>({...m,points:[...m.points,p]}));setSelected([p.id]);setMenu(null);notify("Đã tạo trung điểm.");};
  const updatePoint=(id:string,axis:"x"|"y"|"z",v:string)=>{const n=Number(v);if(!Number.isFinite(n))return;setModel(m=>({...m,points:m.points.map(p=>p.id===id?{...p,[axis]:n}:p)}));};
  const runCommand=()=>{const raw=command.trim();if(!raw)return;
    const m=raw.match(/^(?:([A-Za-z][A-Za-z0-9′']*)\s*=\s*)?\(\s*(-?\d+(?:\.\d+)?)\s*[,;]\s*(-?\d+(?:\.\d+)?)\s*[,;]\s*(-?\d+(?:\.\d+)?)\s*\)$/);
    if(m){let name=m[1]||"P";let i=1,base=name;while(model.points.some(p=>p.name===name))name=base+(++i);const p={id:uid(),name,x:+m[2],y:+m[3],z:+m[4],color:palette[model.points.length%palette.length]};setModel(v=>({...v,points:[...v.points,p]}));setSelected([p.id]);setCommand("");notify("Đã thêm điểm "+name);return;}
    const plane=raw.match(/^([+-]?\d*\.?\d*)x\s*([+-]\s*\d*\.?\d*)y\s*([+-]\s*\d*\.?\d*)z\s*=\s*(-?\d+(?:\.\d+)?)$/i);
    if(plane){const coeff=(s:string)=>{const value=s.replace(/\s/g,"");if(value===""||value==="+")return 1;if(value==="-")return -1;return Number(value);};const A=coeff(plane[1]),B=coeff(plane[2]),C=coeff(plane[3]),D=Number(plane[4]);const normal=new THREE.Vector3(A,B,C);if(normal.lengthSq()<1e-8){notify("Phương trình mặt phẳng không hợp lệ.");return;}const center=normal.clone().multiplyScalar(D/normal.lengthSq());const geom=new THREE.PlaneGeometry(12,12);const mat=new THREE.MeshBasicMaterial({color:"#a78bfa",transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false});const mesh=new THREE.Mesh(geom,mat);mesh.position.copy(center);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),normal.normalize());const id=uid();mesh.userData.objectId=id;sceneRef.current?.add(mesh);objectsRef.current.set(id,mesh);notify("Đã dựng mặt phẳng từ phương trình. Mặt phẳng được hiển thị trong không gian.");setCommand("");return;}
    notify("Cú pháp chưa hỗ trợ. Dùng S = (1.5, 1, 3.5) hoặc 2x + y - z = 0.");
  };
  const addPoint=()=>{let name="P"+(model.points.length+1);let i=1,base=name;while(model.points.some(p=>p.name===name))name=base+(++i);const p={id:uid(),name,x:0,y:1,z:0,color:palette[model.points.length%palette.length]};setModel(m=>({...m,points:[...m.points,p]}));setSelected([p.id]);setTool("select");notify("Đã thêm điểm "+name+". Chỉnh tọa độ ở bảng thuộc tính.");};
  const load=(kind:string)=>{const next=preset(kind);setModelAndSelect(next,[next.points[0].id]);setTool("select");setMenu(null);notify("Đã nạp "+next.name.toLowerCase()+".");};
  const objectName=(id:string)=>{const p=pointMap.get(id);if(p)return "Điểm "+p.name;const e=model.edges.find(x=>x.id===id);if(e)return "Đoạn "+(pointMap.get(e.a)?.name??e.a)+(pointMap.get(e.b)?.name??e.b);const f=model.faces.find(x=>x.id===id);if(f)return "Mặt ("+f.points.map(x=>pointMap.get(x)?.name??x).join(", ")+")";return "Mặt phẳng phương trình";};
  const selectedPoints=selected.filter(id=>pointMap.has(id));
  const selectedEdge=model.edges.find(e=>selected.includes(e.id));
  const selectedFace=model.faces.find(f=>selected.includes(f.id));
  const menuEdge=menu ? model.edges.find(e=>e.id===menu.ids[0]) : undefined;
  const applyRename=()=>{const id=selected[0];if(!id||!rename.trim())return;setModel(m=>({...m,points:m.points.map(p=>p.id===id?{...p,name:rename.trim()}:p)}));notify("Đã đổi tên.");};
  const contextAction=(action:string)=>{const ids=menu?.ids??selected;const pts=ids.filter(id=>pointMap.has(id));if(action==="edge"&&pts.length===2)createEdge(pts[0],pts[1]);if(action==="mid"&&pts.length===2)midpoint(pts);if(action==="face"&&pts.length===3)createFace(pts);if(action==="triangle"&&pts.length===3){createFace(pts);setModel(m=>({...m,faces:m.faces.map(f=>f.id===[...pts].sort().join("~")?{...f,color:"#f59e0b",opacity:.38}:f)}));}if(action==="distance"&&pts.length===2){const a=pointMap.get(pts[0])!,b=pointMap.get(pts[1])!;notify("AB = "+fmt(dist(a,b))+" đơn vị.");}if(action==="dash"&&menuEdge)setModel(m=>({...m,edges:m.edges.map(e=>e.id===menuEdge.id?{...e,dashed:!e.dashed}:e)}));if(action==="delete")deleteObjects(ids);setMenu(null);};

  return <div className="flex min-h-[calc(100vh-3.5rem)] flex-col bg-[#0b1220] text-slate-100">
    <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 py-2">
      <div className="flex items-center gap-1">{["3D","Oxy","Oxz","Oyz"].map(v=><button key={v} onClick={()=>setView(v)} className={`rounded-lg px-3 py-2 text-xs ${view===v?"bg-blue-600 text-white":"text-slate-300 hover:bg-slate-800"}`}>{v==="3D"?"Phối cảnh":v}</button>)}</div>
      <div className="flex items-center gap-3 text-xs text-slate-300"><label className="flex gap-1"><input type="checkbox" checked={showGrid} onChange={e=>setShowGrid(e.target.checked)}/> Lưới & trục</label><label className="flex gap-1"><input type="checkbox" checked={showLabels} onChange={e=>setShowLabels(e.target.checked)}/> Tên điểm</label><button onClick={()=>{setView("3D");const c=cameraRef.current,o=orbitRef.current;if(c&&o){c.position.set(9,7,10);o.target.set(0,0,0);o.update();}}} className="rounded-md bg-slate-800 px-2 py-1.5">Đặt lại góc nhìn</button></div>
    </header>
    <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[76px_minmax(0,1fr)_310px]">
      <nav className="order-2 flex flex-row gap-1 overflow-x-auto border-t border-slate-800 bg-slate-900 p-2 lg:order-1 lg:flex-col lg:border-r lg:border-t-0" aria-label="Công cụ dựng hình">
        {([{id:"select",label:"Chọn",icon:"↖"},{id:"point",label:"Chấm điểm",icon:"＋"},{id:"segment",label:"Nối đoạn",icon:"／"},{id:"plane",label:"Mặt phẳng",icon:"△"},{id:"presets",label:"Kho hình mẫu",icon:"◇"},{id:"equation",label:"Phương trình",icon:"ƒ"}] as {id:Tool;label:string;icon:string}[]).map(t=><button key={t.id} title={t.label} onClick={()=>{setTool(t.id);setMenu(null);if(t.id==="point")addPoint();if(t.id==="presets")notify("Chọn hình mẫu trong bảng bên phải.");if(t.id==="equation")document.getElementById("geo-command")?.focus();if(t.id==="segment")notify("Chọn 2 điểm (Shift + click), sau đó dùng chuột phải → Nối đoạn thẳng.");if(t.id==="plane")notify("Chọn 3 điểm (Shift + click), sau đó dùng chuột phải → Tạo mặt phẳng.");}} className={`flex min-w-[64px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-3 text-[10px] transition ${tool===t.id?"bg-blue-500/15 text-blue-300 ring-1 ring-blue-400/40":"text-slate-400 hover:bg-slate-800 hover:text-white"}`}><span className="text-xl">{t.icon}</span><span>{t.label}</span></button>)}
        <div className="hidden flex-1 lg:block"/><div className="hidden px-1 pb-2 text-center text-[9px] leading-4 text-slate-600 lg:block">SHIFT + CLICK<br/>Chọn nhiều</div>
      </nav>
      <section className="relative order-1 min-h-[480px] overflow-hidden bg-[#0b1220] lg:order-2 lg:min-h-0">
        <div ref={mountRef} className="absolute inset-0"/>
        <div className="pointer-events-none absolute left-3 top-3 rounded-lg border border-slate-700/80 bg-slate-900/85 px-3 py-2 text-[11px] text-slate-300"><b className="text-red-400">X</b> · <b className="text-green-400">Y</b> · <b className="text-blue-400">Z</b><p className="mt-1 text-slate-400">Kéo để xoay · Shift + click để chọn nhiều · Chuột phải để thao tác</p></div>
        <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-slate-700/80 bg-slate-900/85 px-3 py-2 text-xs"><span className="text-slate-400">{model.name}</span><span className="ml-3">{model.points.length} điểm · {model.edges.length} cạnh · {model.faces.length} mặt</span></div>
        {menu&&<div data-overlay className="absolute z-30 min-w-[205px] rounded-xl border border-slate-700 bg-slate-900 p-1.5 shadow-2xl" style={{left:menu.x,top:menu.y}} onContextMenu={e=>e.preventDefault()}>
          <p className="px-2 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">{menu.ids.length} đối tượng được chọn</p>
          {menu.ids.filter(id=>pointMap.has(id)).length===2&&<>{[["edge","Nối đoạn thẳng"],["mid","Lấy trung điểm"],["distance","Đo khoảng cách"]].map(([a,b])=><button key={a} onClick={()=>contextAction(a)} className="block w-full rounded-lg px-2.5 py-2 text-left text-xs hover:bg-slate-800">{b}</button>)}</>}
          {menu.ids.filter(id=>pointMap.has(id)).length===3&&<>{[["face","Tạo mặt phẳng qua 3 điểm"],["triangle","Tô màu tam giác"]].map(([a,b])=><button key={a} onClick={()=>contextAction(a)} className="block w-full rounded-lg px-2.5 py-2 text-left text-xs hover:bg-slate-800">{b}</button>)}</>}
          {menu.ids.length===1&&<>{menuEdge&&<button onClick={()=>contextAction("dash")} className="block w-full rounded-lg px-2.5 py-2 text-left text-xs hover:bg-slate-800">Đổi nét liền / nét đứt</button>}{pointMap.has(menu.ids[0])&&<button onClick={()=>{setRename(pointMap.get(menu.ids[0])?.name??"");setMenu(null);document.getElementById("geo-rename")?.focus();}} className="block w-full rounded-lg px-2.5 py-2 text-left text-xs hover:bg-slate-800">Đổi tên</button>}<button onClick={()=>contextAction("delete")} className="block w-full rounded-lg px-2.5 py-2 text-left text-xs text-rose-300 hover:bg-rose-500/10">Xóa đối tượng</button></>}
          <button onClick={()=>setMenu(null)} className="mt-1 block w-full border-t border-slate-800 px-2.5 py-2 text-left text-[11px] text-slate-500">Đóng</button>
        </div>}
        {notice&&<div className="absolute bottom-3 right-3 max-w-[75%] rounded-lg border border-blue-400/30 bg-slate-900/95 px-3 py-2 text-xs text-blue-100 shadow-xl">{notice}</div>}
      </section>
      <aside className="order-3 max-h-[50vh] space-y-3 overflow-y-auto border-t border-slate-800 bg-slate-900/95 p-3 lg:max-h-none lg:border-l lg:border-t-0">
        <div><div className="mb-2 flex items-center justify-between"><h2 className="text-sm font-bold">Thuộc tính & đối tượng</h2><span className="text-[10px] text-emerald-300">Trực tiếp</span></div>
          <form onSubmit={e=>{e.preventDefault();runCommand();}} className="space-y-1.5"><label className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Lệnh / phương trình</label><div className="flex gap-1"><input id="geo-command" value={command} onChange={e=>setCommand(e.target.value)} placeholder="S = (1.5, 1, 3.5)" className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs outline-none focus:border-blue-500"/><button className="rounded-lg bg-blue-600 px-3 text-xs font-semibold">↵</button></div><p className="text-[9px] leading-4 text-slate-500">Hỗ trợ tọa độ điểm và mặt phẳng dạng ax + by + cz = d.</p></form>
        </div>
        {tool==="presets"&&<div className="rounded-xl border border-slate-700 bg-slate-800/50 p-2"><p className="mb-2 text-[10px] font-bold uppercase text-slate-400">Kho hình mẫu</p><div className="grid grid-cols-2 gap-1.5">{[["tetra","Tứ diện"],["pyramid","Chóp tứ giác"],["prism","Lăng trụ"],["cube","Lập phương"]].map(([id,n])=><button key={id} onClick={()=>load(id)} className="rounded-lg border border-slate-700 bg-slate-900 px-2 py-2 text-xs hover:border-blue-500">{n}</button>)}</div></div>}
        <div><p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Cây đối tượng · {model.points.length+model.edges.length+model.faces.length}</p>
          <div className="space-y-1">
            <p className="px-1 py-1 text-[10px] font-semibold text-sky-300">ĐIỂM ({model.points.length})</p>
            {model.points.map(p=><button key={p.id} onClick={()=>setSelected([p.id])} className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs ${selected.includes(p.id)?"bg-blue-500/15 text-blue-200":"text-slate-300 hover:bg-slate-800"}`}><span className="h-2 w-2 rounded-full" style={{background:p.color}}/>{p.name}<span className="ml-auto font-mono text-[9px] text-slate-500">({fmt(p.x)}, {fmt(p.y)}, {fmt(p.z)})</span></button>)}
            <p className="px-1 py-1 text-[10px] font-semibold text-amber-300">ĐOẠN THẲNG ({model.edges.length})</p>
            {model.edges.map(e=><button key={e.id} onClick={()=>setSelected([e.id])} className={`w-full rounded-lg px-2 py-1.5 text-left text-xs ${selected.includes(e.id)?"bg-blue-500/15 text-blue-200":"text-slate-300 hover:bg-slate-800"}`}>{pointMap.get(e.a)?.name} – {pointMap.get(e.b)?.name}</button>)}
            <p className="px-1 py-1 text-[10px] font-semibold text-violet-300">MẶT PHẲNG ({model.faces.length})</p>
            {model.faces.map(f=><button key={f.id} onClick={()=>setSelected([f.id])} className={`w-full rounded-lg px-2 py-1.5 text-left text-xs ${selected.includes(f.id)?"bg-blue-500/15 text-blue-200":"text-slate-300 hover:bg-slate-800"}`}>({f.points.map(id=>pointMap.get(id)?.name).join(", ")})</button>)}
          </div>
        </div>
        <div className="border-t border-slate-800 pt-3">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">Thuộc tính đang chọn</p>
          {!selectedObject?<p className="text-xs text-slate-500">Chọn một đối tượng trên hình hoặc cây đối tượng.</p>:pointMap.has(selected[0])?(()=>{const p=pointMap.get(selected[0])!;return <div className="space-y-2"><label className="block text-[10px] text-slate-400">Tên điểm<input id="geo-rename" value={rename||p.name} onChange={e=>setRename(e.target.value)} onBlur={()=>{if(rename.trim()&&rename!==p.name)applyRename();setRename("");}} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-white"/></label><div className="grid grid-cols-3 gap-1.5">{(["x","y","z"] as const).map(axis=><label key={axis} className="text-[10px] uppercase text-slate-400">{axis}<input type="number" step="any" value={p[axis]} onChange={e=>updatePoint(p.id,axis,e.target.value)} className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-2 text-xs text-white"/></label>)}</div><p className="font-mono text-[10px] text-slate-500">P({fmt(p.x)}; {fmt(p.y)}; {fmt(p.z)})</p></div>;})():selectedEdge?<div className="space-y-2"><p className="text-xs font-semibold">{objectName(selectedEdge.id)}</p><label className="flex items-center justify-between text-xs text-slate-300">Nét đứt<input type="checkbox" checked={selectedEdge.dashed} onChange={e=>setModel(m=>({...m,edges:m.edges.map(x=>x.id===selectedEdge.id?{...x,dashed:e.target.checked}:x)}))}/></label><label className="block text-[10px] text-slate-400">Màu cạnh<input type="color" value={selectedEdge.color} onChange={e=>setModel(m=>({...m,edges:m.edges.map(x=>x.id===selectedEdge.id?{...x,color:e.target.value}:x)}))} className="mt-1 h-8 w-full rounded bg-transparent"/></label><p className="text-xs text-slate-400">Độ dài: {fmt(dist(pointMap.get(selectedEdge.a)!,pointMap.get(selectedEdge.b)!))}</p></div>:selectedFace?<div className="space-y-2"><p className="text-xs font-semibold">{objectName(selectedFace.id)}</p><label className="block text-[10px] text-slate-400">Màu mặt<input type="color" value={selectedFace.color} onChange={e=>setModel(m=>({...m,faces:m.faces.map(x=>x.id===selectedFace.id?{...x,color:e.target.value}:x)}))} className="mt-1 h-8 w-full rounded bg-transparent"/></label><label className="block text-[10px] text-slate-400">Độ trong suốt<input type="range" min=".05" max=".8" step=".05" value={selectedFace.opacity} onChange={e=>setModel(m=>({...m,faces:m.faces.map(x=>x.id===selectedFace.id?{...x,opacity:Number(e.target.value)}:x)}))} className="mt-2 w-full"/><span>{Math.round((1-selectedFace.opacity)*100)}% trong suốt</span></label></div>:<p className="text-xs text-slate-400">{objectName(selected[0])}</p>}
        </div>
        <div className="grid grid-cols-2 gap-1.5 border-t border-slate-800 pt-3"><button onClick={addPoint} className="rounded-lg bg-blue-600 px-2 py-2 text-xs font-semibold">＋ Thêm điểm</button><button onClick={()=>deleteObjects(selected)} disabled={!selected.length} className="rounded-lg border border-rose-500/30 px-2 py-2 text-xs text-rose-300 disabled:opacity-40">Xóa chọn</button></div>
      </aside>
    </div>
  </div>;
}
