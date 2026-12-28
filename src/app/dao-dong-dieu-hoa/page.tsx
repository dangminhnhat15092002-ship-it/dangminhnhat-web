"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent } from "react";

type Tab = "spring" | "pendulum" | "circle";
type GraphMode = "x" | "v" | "a";
type Spring = { A:number; omega:number; phi:number; m:number; k:number };
type Pendulum = { l:number; m:number; g:number; alpha0:number; b:number; theta:number; omega:number };
type Circle = { A:number; omega:number; phi:number };
type Sample = number | { wd:number; wt:number; w:number };

const defaults = {
  spring: { A:8, omega:5, phi:0, m:.4, k:10 } as Spring,
  pendulum: { l:.8, m:.5, g:9.81, alpha0:25, b:0, theta:25*Math.PI/180, omega:0 } as Pendulum,
  circle: { A:6, omega:2.5, phi:Math.PI/4 } as Circle,
};
const clamp = (v:number,min:number,max:number) => Math.max(min,Math.min(max,v));
const signed = (v:number,d=2) => `${v>=0?"+":""}${Math.abs(v)<.005?(0).toFixed(d):v.toFixed(d)}`;

export default function HarmonicMotionPage() {
  const [tab,setTab] = useState<Tab>("spring");
  const [spring,setSpring] = useState<Spring>({...defaults.spring});
  const [pendulum,setPendulum] = useState<Pendulum>({...defaults.pendulum});
  const [circle,setCircle] = useState<Circle>({...defaults.circle});
  const [running,setRunning] = useState(true);
  const [speed,setSpeed] = useState(1);
  const [graphMode,setGraphMode] = useState<GraphMode>("x");
  const [time,setTime] = useState(0);
  const [showForce,setShowForce] = useState(true);
  const [showVelocity,setShowVelocity] = useState(true);
  const [showGuides,setShowGuides] = useState(true);
  const [dragging,setDragging] = useState(false);
  const simRef = useRef<HTMLCanvasElement>(null);
  const graphRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({tab,spring,pendulum,circle,running,speed,time,showForce,showVelocity,showGuides,dragging,graphMode});
  const timeRef = useRef(0);
  const pendThetaRef = useRef(defaults.pendulum.theta);
  const pendOmegaRef = useRef(0);
  const liveUpdateRef = useRef(0);
  const historyRef = useRef<Sample[]>([]);
  const frameRef = useRef(0);
  const [live,setLive]=useState({main:"x = 8.0·cos(5.0t + 0.00) (cm)",sub:"ω = √(k/m) = 5.00 rad/s • T = 1.26 s",values:["+8.00 cm","0.0 cm/s","-200.0 cm/s²","0.0000 J","0.0000 J","0.0000 J"]});

  const dragRef = useRef(false);

  useEffect(()=>{stateRef.current={tab,spring,pendulum,circle,running,speed,time,showForce,showVelocity,showGuides,dragging,graphMode};},[tab,spring,pendulum,circle,running,speed,time,showForce,showVelocity,showGuides,dragging,graphMode]);
  useEffect(()=>{pendThetaRef.current=pendulum.alpha0*Math.PI/180;pendOmegaRef.current=0;},[pendulum.alpha0]);

  const reset = useCallback((all=false)=>{
    timeRef.current=0; setTime(0); historyRef.current=[];
    if(all || tab==="pendulum"){pendThetaRef.current=defaults.pendulum.theta;pendOmegaRef.current=0;}
    if(all || tab==="spring") setSpring({...defaults.spring});
    if(all || tab==="pendulum") setPendulum({...defaults.pendulum});
    if(all || tab==="circle") setCircle({...defaults.circle});
  },[tab]);

  useEffect(()=>{
    const canvas=simRef.current, graph=graphRef.current;
    if(!canvas || !graph) return;
    const ctx=canvas.getContext("2d"), gx=graph.getContext("2d");
    if(!ctx || !gx) return;
    let w=0,h=0,gw=0,gh=0,last=0;
    const resize=()=>{
      const dpr=Math.min(window.devicePixelRatio||1,2);
      const a=canvas.getBoundingClientRect(),b=graph.getBoundingClientRect();
      w=Math.max(100,a.width);h=Math.max(100,a.height);gw=Math.max(100,b.width);gh=Math.max(100,b.height);
      canvas.width=w*dpr;canvas.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      graph.width=gw*dpr;graph.height=gh*dpr;gx.setTransform(dpr,0,0,dpr,0,0);
    };
    const ro=new ResizeObserver(resize);ro.observe(canvas);ro.observe(graph);resize();
    const arrow=(x:number,y:number,xx:number,yy:number,color:string,label="")=>{
      const a=Math.atan2(yy-y,xx-x),len=Math.hypot(xx-x,yy-y);if(len<4)return;
      ctx.strokeStyle=color;ctx.fillStyle=color;ctx.lineWidth=2.2;ctx.lineCap="round";
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(xx,yy);ctx.stroke();
      ctx.beginPath();ctx.moveTo(xx,yy);ctx.lineTo(xx-8*Math.cos(a-.5),yy-8*Math.sin(a-.5));ctx.lineTo(xx-8*Math.cos(a+.5),yy-8*Math.sin(a+.5));ctx.closePath();ctx.fill();
      if(label){ctx.font="600 11px monospace";ctx.fillText(label,xx+6,yy-6);}
    };
    const springLine=(x1:number,x2:number,y:number,stiffness:number)=>{
      const lead=16,body=Math.max(12,x2-x1-lead*2),turns=18,amp=clamp(7+stiffness*.18,8,15);
      const grad=ctx.createLinearGradient(x1,y-amp,x2,y+amp);grad.addColorStop(0,"#94a3b8");grad.addColorStop(.48,"#334155");grad.addColorStop(1,"#94a3b8");
      ctx.strokeStyle=grad;ctx.lineWidth=clamp(1.6+stiffness*.055,1.7,3.4);ctx.lineCap="round";ctx.lineJoin="round";ctx.beginPath();ctx.moveTo(x1,y);ctx.lineTo(x1+lead,y);
      for(let i=0;i<turns;i++){const xB=x1+lead+(i+.5)/turns*body,xC=x1+lead+(i+1)/turns*body,sign=i%2===0?-1:1;ctx.quadraticCurveTo(xB,y+sign*amp,xC,y);}
      ctx.lineTo(x2-lead,y);ctx.lineTo(x2,y);ctx.stroke();
    };
    const wave=(history:Sample[],amp:number,energy=false)=>{
      gx.clearRect(0,0,gw,gh);const l=46,r=16,t=36,b=22,ww=gw-l-r,hh=gh-t-b;
      gx.fillStyle="#ffffff";gx.fillRect(0,0,gw,gh);gx.strokeStyle="#eef0f3";gx.lineWidth=1;for(let i=0;i<=4;i++){const yy=t+i*hh/4;gx.beginPath();gx.moveTo(l,yy);gx.lineTo(l+ww,yy);gx.stroke();}for(let i=0;i<=6;i++){const xx=l+i*ww/6;gx.beginPath();gx.moveTo(xx,t);gx.lineTo(xx,t+hh);gx.stroke();}gx.strokeStyle="#94a3b8";gx.lineWidth=1.2;gx.beginPath();gx.moveTo(l,t);gx.lineTo(l,t+hh);gx.lineTo(l+ww,t+hh);gx.stroke();
      if(energy){
        const vals=history.filter((v):v is {wd:number;wt:number;w:number}=>typeof v!=="number");const max=Math.max(.01,...vals.map(v=>v.w))*1.15;
        (["wd","wt","w"] as const).forEach((key,i)=>{gx.strokeStyle=["#2563eb","#0d9488","#09090b"][i];gx.setLineDash(i===2?[4,4]:[]);gx.lineWidth=1.8;gx.beginPath();vals.forEach((v,j)=>{const x=l+j/(Math.max(1,239))*ww,y=t+hh-v[key]/max*hh;j?gx.lineTo(x,y):gx.moveTo(x,y);});gx.stroke();});gx.setLineDash([]);
        gx.font="10px monospace";gx.fillStyle="#71717a";gx.fillText(max.toFixed(2)+" J",4,t+4);return;
      }
      gx.font="10px monospace";gx.fillStyle="#71717a";gx.textAlign="right";gx.fillText("+"+amp.toFixed(1),l-6,t);gx.fillText("0",l-6,t+hh/2);gx.fillText("-"+amp.toFixed(1),l-6,t+hh);
      if(history.length<2)return;gx.strokeStyle="#09090b";gx.lineWidth=2;gx.beginPath();
      history.forEach((v,i)=>{const n=typeof v==="number"?v:0,x=l+i/239*ww,y=t+hh/2-n/amp*hh*.45;i?gx.lineTo(x,y):gx.moveTo(x,y);});gx.stroke();
      const v=history[history.length-1];gx.fillStyle="#0d9488";gx.beginPath();gx.arc(l+(history.length-1)/239*ww,t+hh/2-(typeof v==="number"?v:0)/amp*hh*.45,4,0,Math.PI*2);gx.fill();
    };
    const draw=()=>{
      const s=stateRef.current,t=timeRef.current;ctx.clearRect(0,0,w,h);
      if(s.tab==="spring"){
        const p=s.spring,x=p.A*Math.cos(p.omega*t+p.phi),v=-p.A*p.omega*Math.sin(p.omega*t+p.phi),a=-p.A*p.omega*p.omega*Math.cos(p.omega*t+p.phi),xm=x/100,vm=v/100,wd=.5*p.m*vm*vm,wt=.5*p.k*xm*xm;
        const cy=h*.5,wall=Math.max(36,w*.1),cx=w*.56,scale=Math.min(20,Math.max(10,w*.34/14)),bx=cx+x*scale;
        ctx.fillStyle="#f4f4f5";ctx.fillRect(wall-16,cy-42,16,84);ctx.strokeStyle="#52525b";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(wall,cy-42);ctx.lineTo(wall,cy+42);ctx.stroke();
        ctx.strokeStyle="#d4d4d8";ctx.beginPath();ctx.moveTo(wall,cy+26);ctx.lineTo(w-24,cy+26);ctx.stroke();
        if(s.showGuides){ctx.setLineDash([4,4]);ctx.strokeStyle="#a1a1aa";[cx-p.A*scale,cx,cx+p.A*scale].forEach(xx=>{ctx.beginPath();ctx.moveTo(xx,cy-52);ctx.lineTo(xx,cy+48);ctx.stroke();});ctx.setLineDash([]);ctx.fillStyle="#52525b";ctx.font="11px monospace";ctx.textAlign="center";ctx.fillText("-A",cx-p.A*scale,cy+62);ctx.fillText("O",cx,cy+62);ctx.fillText("+A",cx+p.A*scale,cy+62);}
        const massScale=clamp(Math.sqrt(p.m/.4),.62,1.75),massW=58*massScale,massH=48*massScale;springLine(wall,bx-massW/2,cy,p.k);const bodyGrad=ctx.createLinearGradient(bx-massW/2,cy-massH/2,bx+massW/2,cy+massH/2);bodyGrad.addColorStop(0,s.dragging?"#2dd4bf":"#475569");bodyGrad.addColorStop(.55,s.dragging?"#0f766e":"#18181b");bodyGrad.addColorStop(1,"#020617");ctx.fillStyle=bodyGrad;ctx.beginPath();ctx.roundRect(bx-massW/2,cy-massH/2,massW,massH,9*massScale);ctx.fill();ctx.strokeStyle="#ffffff55";ctx.lineWidth=1;ctx.stroke();ctx.fillStyle="white";ctx.font=`600 ${clamp(10*massScale,9,15)}px monospace`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(p.m.toFixed(2)+" kg",bx,cy);
        if(s.showForce)arrow(bx,cy-40,bx+clamp(-p.k*xm*55,-90,90),cy-40,"#e11d48","F");if(s.showVelocity)arrow(bx,cy+42,bx+clamp(v*1.6,-95,95),cy+42,"#0d9488","v");
        wave(historyRef.current,Math.max(1,s.graphMode==="x"?p.A:s.graphMode==="v"?p.A*p.omega:p.A*p.omega*p.omega));
        if(performance.now()-liveUpdateRef.current>100){liveUpdateRef.current=performance.now();setLive({main:`x = ${p.A.toFixed(1)}·cos(${p.omega.toFixed(1)}t ${p.phi>=0?"+":"-"} ${Math.abs(p.phi).toFixed(2)}) (cm)`,sub:`ω = √(k/m) = ${p.omega.toFixed(2)} rad/s • T = ${(2*Math.PI/p.omega).toFixed(2)} s`,values:[signed(x)+" cm",signed(v,1)+" cm/s",signed(a,1)+" cm/s²",wd.toFixed(4)+" J",wt.toFixed(4)+" J",(wd+wt).toFixed(4)+" J"]});}
      } else if(s.tab==="pendulum"){
        const p=s.pendulum,theta=pendThetaRef.current,vel=pendOmegaRef.current*p.l,v=vel,at=-p.g*Math.sin(theta),height=p.l*(1-Math.cos(theta)),wd=.5*p.m*v*v,wt=p.m*p.g*height,T=2*Math.PI*Math.sqrt(p.l/p.g),deg=theta*180/Math.PI;
        const px=w*.5,py=34,ppm=Math.min(190,Math.max(95,(h-70)/1.5)),r=p.l*ppm,bx=px+r*Math.sin(theta),by=py+r*Math.cos(theta);
        ctx.fillStyle="#e4e4e7";ctx.fillRect(px-70,py-10,140,10);ctx.strokeStyle="#52525b";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px-70,py);ctx.lineTo(px+70,py);ctx.stroke();
        if(s.showGuides){ctx.setLineDash([4,4]);ctx.strokeStyle="#a1a1aa";ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px,py+r+20);ctx.stroke();ctx.setLineDash([]);ctx.strokeStyle="#d4d4d8";ctx.beginPath();ctx.arc(px,py,r,Math.PI*.2,Math.PI*.8);ctx.stroke();}
        ctx.strokeStyle="#3f3f46";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(bx,by);ctx.stroke();ctx.fillStyle="#09090b";ctx.beginPath();ctx.arc(px,py,4.5,0,Math.PI*2);ctx.fill();ctx.fillStyle=s.dragging?"#0d9488":"#18181b";ctx.beginPath();ctx.arc(bx,by,15,0,Math.PI*2);ctx.fill();ctx.fillStyle="white";ctx.font="600 10px monospace";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("m",bx,by);
        if(s.showVelocity)arrow(bx,by,bx+Math.cos(theta)*clamp(v*45,-75,75),by-Math.sin(theta)*clamp(v*45,-75,75),"#0d9488","v");if(s.showForce)arrow(bx,by,bx+Math.cos(theta)*clamp(-p.m*p.g*Math.sin(theta)*18,-70,70),by-Math.sin(theta)*clamp(-p.m*p.g*Math.sin(theta)*18,-70,70),"#e11d48","F");
        wave(historyRef.current,1,true);
        if(performance.now()-liveUpdateRef.current>100){liveUpdateRef.current=performance.now();setLive({main:`T = 2π√(l/g) = ${T.toFixed(2)} s`,sub:`l = ${p.l.toFixed(2)} m • g = ${p.g.toFixed(2)} m/s² • θ = ${deg.toFixed(1)}°`,values:[signed(deg,1)+"°",signed(v)+" m/s",signed(at)+" m/s²",wd.toFixed(3)+" J",wt.toFixed(3)+" J",(wd+wt).toFixed(3)+" J"]});}
      } else {
        const p=s.circle,phase=p.omega*t+p.phi,x=p.A*Math.cos(phase),y=p.A*Math.sin(phase),v=-p.A*p.omega*Math.sin(phase),a=-p.A*p.omega*p.omega*Math.cos(phase),T=2*Math.PI/p.omega,f=1/T;
        const cx=w*.28,cy=h*.5,rmax=Math.min(h*.38,w*.21),scale=rmax/10,r=p.A*scale,px=cx+x*scale,py=cy-y*scale;
        ctx.strokeStyle="#d4d4d8";ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(cx-rmax-18,cy);ctx.lineTo(cx+rmax+18,cy);ctx.moveTo(cx,cy-rmax-18);ctx.lineTo(cx,cy+rmax+18);ctx.stroke();ctx.strokeStyle="#a1a1aa";ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.stroke();arrow(cx,cy,px,py,"#0d9488");ctx.fillStyle="#09090b";ctx.beginPath();ctx.arc(px,py,7,0,Math.PI*2);ctx.fill();
        const sx=w*.56,wx=w*.65,ww=w-wx-24,top=cy-rmax-20;ctx.strokeStyle="#52525b";ctx.beginPath();ctx.moveTo(sx-24,top);ctx.lineTo(sx+24,top);ctx.stroke();ctx.strokeStyle="#3f3f46";ctx.beginPath();ctx.moveTo(sx,top);ctx.lineTo(sx,py-12);ctx.stroke();ctx.fillStyle="#09090b";ctx.beginPath();ctx.roundRect(sx-14,py-12,28,24,5);ctx.fill();ctx.strokeStyle="#09090b";ctx.lineWidth=1.8;ctx.beginPath();for(let i=0;i<120;i++){const xx=wx+i/119*ww,yy=cy-p.A*scale*Math.sin(phase-i/119*Math.PI*3.5);i?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.stroke();ctx.fillStyle="#0d9488";ctx.beginPath();ctx.arc(wx,py,4,0,Math.PI*2);ctx.fill();wave(historyRef.current,Math.max(1,p.A));
        if(performance.now()-liveUpdateRef.current>100){liveUpdateRef.current=performance.now();setLive({main:`x = ${p.A.toFixed(1)}·cos(${p.omega.toFixed(1)}t + φ) (cm)`,sub:`ω = ${p.omega.toFixed(2)} rad/s • T = ${T.toFixed(2)} s • f = ${f.toFixed(2)} Hz`,values:[signed(x)+" cm",signed(v,1)+" cm/s",signed(a,1)+" cm/s²",(phase%(2*Math.PI)).toFixed(2)+" rad",T.toFixed(2)+" s",f.toFixed(2)+" Hz"]});}
      }
    };
    let liveTimer=0;
    const loop=(ts:number)=>{
      if(!last)last=ts;const dt=Math.min(.04,(ts-last)/1000);last=ts;const s=stateRef.current;
      if(s.running&&!dragRef.current){
        const step=dt*s.speed;timeRef.current+=step;
        if(s.tab==="pendulum"){
          const p=s.pendulum,acc=(th:number,om:number)=>-(p.g/p.l)*Math.sin(th)-(p.b/p.m)*om;
          const hstep=step/4;for(let i=0;i<4;i++){const k1t=pendOmegaRef.current,k1w=acc(pendThetaRef.current,pendOmegaRef.current),k2t=pendOmegaRef.current+.5*hstep*k1w,k2w=acc(pendThetaRef.current+.5*hstep*k1t,pendOmegaRef.current+.5*hstep*k1w),k3t=pendOmegaRef.current+.5*hstep*k2w,k3w=acc(pendThetaRef.current+.5*hstep*k2t,pendOmegaRef.current+.5*hstep*k2w),k4t=pendOmegaRef.current+hstep*k3w,k4w=acc(pendThetaRef.current+hstep*k3t,pendOmegaRef.current+hstep*k3w);pendThetaRef.current+=hstep/6*(k1t+2*k2t+2*k3t+k4t);pendOmegaRef.current+=hstep/6*(k1w+2*k2w+2*k3w+k4w);}
          const v=pendOmegaRef.current*p.l,hh=p.l*(1-Math.cos(pendThetaRef.current)),wd=.5*p.m*v*v,wt=p.m*p.g*hh;historyRef.current.push({wd,wt,w:wd+wt});
        }else{const p=s.tab==="spring"?s.spring:s.circle,ph=p.omega*timeRef.current+p.phi;historyRef.current.push(s.graphMode==="x"?p.A*Math.cos(ph):s.graphMode==="v"?-p.A*p.omega*Math.sin(ph):-p.A*p.omega*p.omega*Math.cos(ph));}
        if(historyRef.current.length>240)historyRef.current.shift();
      }
      draw();
      if(ts-liveTimer>100){setTime(timeRef.current);liveTimer=ts;}
      frameRef.current=requestAnimationFrame(loop);
    };
    frameRef.current=requestAnimationFrame(loop);
    return()=>{cancelAnimationFrame(frameRef.current);ro.disconnect();};
  },[tab]);

  const setSpringValue=(key:keyof Spring,value:number)=>setSpring(p=>({...p,[key]:value,...(key==="k"?{omega:Math.sqrt(value/p.m)}:{}),...(key==="m"?{omega:Math.sqrt(p.k/value)}:{}),...(key==="omega"?{k:Number((p.m*value*value).toFixed(2))}:{})}));
  const setPendulumValue=(key:keyof Pendulum,value:number)=>setPendulum(p=>({...p,[key]:value,...(key==="alpha0"?{theta:value*Math.PI/180,omega:0}:{})}));
  const setCircleValue=(key:keyof Circle,value:number)=>setCircle(p=>({...p,[key]:value}));
  const controls=tab==="spring"?[
    {label:"Biên độ A",key:"A",min:1,max:14,step:.1,unit:"cm",value:spring.A,change:(v:number)=>setSpringValue("A",v)},
    {label:"Độ cứng lò xo k",key:"k",min:2,max:40,step:.5,unit:"N/m",value:spring.k,change:(v:number)=>setSpringValue("k",v)},
    {label:"Khối lượng m",key:"m",min:.1,max:2,step:.05,unit:"kg",value:spring.m,change:(v:number)=>setSpringValue("m",v)},
    {label:"Tần số góc ω",key:"omega",min:1,max:15,step:.1,unit:"rad/s",value:spring.omega,change:(v:number)=>setSpringValue("omega",v)},
    {label:"Pha ban đầu φ",key:"phi",min:-3.14,max:3.14,step:.05,unit:"rad",value:spring.phi,change:(v:number)=>setSpringValue("phi",v)}
  ]:tab==="pendulum"?[
    {label:"Chiều dài dây l",key:"l",min:.2,max:1.5,step:.05,unit:"m",value:pendulum.l,change:(v:number)=>setPendulumValue("l",v)},
    {label:"Khối lượng m",key:"m",min:.1,max:2,step:.05,unit:"kg",value:pendulum.m,change:(v:number)=>setPendulumValue("m",v)},
    {label:"Gia tốc trọng trường g",key:"g",min:1.5,max:20,step:.01,unit:"m/s²",value:pendulum.g,change:(v:number)=>setPendulumValue("g",v)},
    {label:"Góc lệch ban đầu α₀",key:"alpha0",min:-60,max:60,step:1,unit:"độ",value:pendulum.alpha0,change:(v:number)=>setPendulumValue("alpha0",v)},
    {label:"Hệ số ma sát b",key:"b",min:0,max:.5,step:.01,unit:"N·s/m",value:pendulum.b,change:(v:number)=>setPendulumValue("b",v)}
  ]:[
    {label:"Biên độ A (Bán kính)",key:"A",min:1.5,max:10,step:.1,unit:"cm",value:circle.A,change:(v:number)=>setCircleValue("A",v)},
    {label:"Tần số góc ω",key:"omega",min:.5,max:8,step:.1,unit:"rad/s",value:circle.omega,change:(v:number)=>setCircleValue("omega",v)},
    {label:"Pha ban đầu φ",key:"phi",min:-3.14,max:3.14,step:.05,unit:"rad",value:circle.phi,change:(v:number)=>setCircleValue("phi",v)}
  ];
  const title=tab==="spring"?"Con lắc lò xo nằm ngang":tab==="pendulum"?"Con lắc đơn":"Vòng tròn lượng giác (Giản đồ Fresnel)";
  const subtitle=tab==="spring"?"Kéo thả trực tiếp khối vật m sang trái hoặc phải để thay đổi biên độ A và pha ban đầu φ.":tab==="pendulum"?"Kéo quả cầu m theo cung tròn để chỉnh góc lệch ban đầu α₀ hoặc kéo ra/vào để đổi chiều dài dây l.":"Kéo đầu vector quay trên đường tròn để chỉnh pha ban đầu φ và biên độ A.";
  const labels=tab==="circle"?["Li độ x","Vận tốc v","Gia tốc a","Pha tức thời","Chu kỳ T","Tần số f"]:tab==="pendulum"?["Góc lệch θ","Vận tốc v","Gia tốc tiếp tuyến","Động năng Wđ","Thế năng Wt","Cơ năng W"]:["Li độ x","Vận tốc v","Gia tốc a","Động năng Wđ","Thế năng Wt","Cơ năng W"];

  const seekTo=(next:number)=>{
    const target=Math.max(0,Math.min(120,next));timeRef.current=target;setTime(target);setRunning(false);historyRef.current=[];
    if(tab==="pendulum"){
      const p=pendulum;let th=p.alpha0*Math.PI/180,om=0;const acc=(a:number,v:number)=>-(p.g/p.l)*Math.sin(a)-(p.b/p.m)*v;
      const integrate=(h:number)=>{const k1t=om,k1w=acc(th,om),k2t=om+h*k1w/2,k2w=acc(th+h*k1t/2,om+h*k1w/2),k3t=om+h*k2w/2,k3w=acc(th+h*k2t/2,om+h*k2w/2),k4t=om+h*k3w,k4w=acc(th+h*k3t,om+h*k3w);th+=h*(k1t+2*k2t+2*k3t+k4t)/6;om+=h*(k1w+2*k2w+2*k3w+k4w)/6;};
      const samples:Sample[]=[];let elapsed=0;const count=180,dt=target/Math.max(1,count-1);
      for(let i=0;i<count;i++){const sampleTime=i*dt;while(elapsed+1e-9<sampleTime){const h=Math.min(1/480,sampleTime-elapsed);integrate(h);elapsed+=h;}const v=om*p.l,height=p.l*(1-Math.cos(th)),wd=.5*p.m*v*v,wt=p.m*p.g*height;samples.push({wd,wt,w:wd+wt});}
      historyRef.current=samples;pendThetaRef.current=th;pendOmegaRef.current=om;
    } else {
      const p=tab==="spring"?spring:circle,period=2*Math.PI/p.omega,start=Math.max(0,target-2*period),samples:number[]=[];
      for(let i=0;i<180;i++){const sampleTime=start+(target-start)*i/179,phase=p.omega*sampleTime+p.phi;samples.push(tab==="spring"||tab==="circle"?graphMode==="x"?p.A*Math.cos(phase):graphMode==="v"?-p.A*p.omega*Math.sin(phase):-p.A*p.omega*p.omega*Math.cos(phase):0);}
      historyRef.current=samples;
    }
  };

  const onPointer=(e:ReactPointerEvent<HTMLCanvasElement>)=>{
    if(e.type==="pointerdown"){e.currentTarget.setPointerCapture(e.pointerId);dragRef.current=true;setDragging(true);}
    if(e.type==="pointerup"||e.type==="pointercancel"){dragRef.current=false;setDragging(false);return;}
    if(!dragRef.current)return;
    const rect=e.currentTarget.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    if(tab==="spring"){const px=Math.min(20,Math.max(10,(rect.width*.34)/14)),value=clamp((x-rect.width*.56)/px,-14,14);setSpring(p=>({...p,A:Math.max(1,Math.abs(value)),phi:value>=0?0:Math.PI}));timeRef.current=0;historyRef.current=[];}
    if(tab==="pendulum"){const dx=x-rect.width*.5,dy=Math.max(20,y-34),angle=clamp(Math.atan2(dx,dy),-Math.PI/3,Math.PI/3),ppm=Math.min(190,Math.max(95,(rect.height-70)/1.5));pendThetaRef.current=angle;pendOmegaRef.current=0;setPendulum(p=>({...p,theta:angle,alpha0:Math.round(angle*180/Math.PI),l:clamp(Math.hypot(dx,dy)/ppm,.2,1.5)}));timeRef.current=0;historyRef.current=[];}
    if(tab==="circle"){const cx=rect.width*.28,cy=rect.height*.5,scale=Math.min(rect.height*.38,rect.width*.21)/10,dx=x-cx,dy=cy-y;setCircle(p=>({...p,A:clamp(Math.hypot(dx,dy)/scale,1.5,10),phi:Math.atan2(dy,dx)}));timeRef.current=0;historyRef.current=[];}
  };

  return <div className="fixed inset-0 z-[70] flex h-[100dvh] flex-col overflow-hidden bg-white font-sans text-[#09090b]">
    <header className="z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#e4e4e7] bg-white px-3 sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="flex shrink-0 items-center gap-2 rounded-md border border-[#09090b] bg-white px-2 py-1"><svg className="h-4 w-4 text-[#0d9488]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M4 18V6l4 6 4-6v12M16 18V6l4 6"/></svg><span className="hidden text-xs font-semibold sm:inline">dangminhnhat.io.vn</span><span className="rounded border border-teal-200 bg-teal-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#0d9488]">Learning Lab</span></div>
        <div className="hidden h-5 w-px bg-[#e4e4e7] md:block"/><h1 className="hidden truncate text-sm font-semibold md:block">Mô phỏng Dao động Điều hòa</h1>
      </div>
      <nav className="flex max-w-full items-center gap-0.5 overflow-x-auto rounded-lg border border-[#e4e4e7] bg-[#f4f4f5] p-1" aria-label="Chọn mô hình">
        {([["spring","Con lắc lò xo"],["pendulum","Con lắc đơn"],["circle","Vòng tròn lượng giác"]] as [Tab,string][]).map(([id,label])=><button key={id} onClick={()=>{setTab(id);timeRef.current=0;setTime(0);historyRef.current=[];if(id==="pendulum"){pendThetaRef.current=pendulum.alpha0*Math.PI/180;pendOmegaRef.current=0;}}} className={`whitespace-nowrap rounded-md border px-2.5 py-1.5 text-xs font-medium transition-all sm:px-3.5 ${tab===id?"border-[#e4e4e7] bg-white text-[#09090b] shadow-sm":"border-transparent text-zinc-500 hover:text-[#09090b]"}`}>{label}</button>)}
      </nav>
      <button onClick={()=>reset(true)} className="hidden shrink-0 items-center gap-1.5 rounded-md bg-[#09090b] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 lg:flex">↻ <span>Khởi tạo lại</span></button>
    </header>
    <main className="flex min-h-0 flex-1 flex-col overflow-hidden lg:flex-row">
      <section className="dot-grid flex min-w-0 flex-1 flex-col overflow-y-auto lg:overflow-hidden">
        <div className="flex min-h-[460px] flex-1 flex-col gap-3 p-3 sm:p-4 lg:min-h-0">
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2"><div><h2 className="text-sm font-semibold">{title}</h2><p className="mt-0.5 text-xs text-zinc-500">{subtitle}</p></div><div className="flex items-center gap-2 rounded-md border border-[#e4e4e7] bg-white px-2.5 py-1 font-mono text-[11px] text-zinc-600"><span className={`h-2 w-2 rounded-full ${running?"animate-pulse bg-[#0d9488]":"bg-zinc-400"}`}/><span>{running?"Đang chạy":"Tạm dừng"}</span><span className="text-zinc-300">|</span>t = <b className="text-[#09090b]">{time.toFixed(2)}</b> s</div></div>
          <div className="relative min-h-[240px] flex-[1.25] overflow-hidden rounded-xl border border-[#e4e4e7] bg-white shadow-sm"><canvas ref={simRef} className="h-full w-full cursor-grab touch-none active:cursor-grabbing" onPointerDown={onPointer} onPointerMove={onPointer} onPointerUp={onPointer} onPointerCancel={onPointer}/>{dragging&&<div className="pointer-events-none absolute left-3 top-3 rounded-md bg-[#09090b]/90 px-2.5 py-1 font-mono text-[11px] text-white">Đang kéo thả...</div>}</div>
          <div className="relative min-h-[160px] flex-1 overflow-hidden rounded-xl border border-[#e4e4e7] bg-white shadow-sm"><div className="absolute left-3.5 right-3.5 top-2.5 z-10 flex items-center justify-between"><div className="flex items-center gap-1"><span className="rounded border border-[#e4e4e7] bg-white/90 px-2 py-0.5 text-xs font-medium text-zinc-700">{tab==="pendulum"?"Đồ thị năng lượng theo thời gian":`Đồ thị ${graphMode}(t)`}</span>{tab!=="pendulum"&&(["x","v","a"] as GraphMode[]).map(m=><button key={m} onClick={()=>{setGraphMode(m);historyRef.current=[];}} className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${graphMode===m?"border-teal-700 bg-teal-700 text-white":"border-[#e4e4e7] bg-white text-zinc-600"}`}>{m}</button>)}</div><div className="hidden items-center gap-3 rounded border border-[#e4e4e7] bg-white/90 px-2 py-0.5 font-mono text-[11px] sm:flex">{tab==="pendulum"?<><span className="text-blue-600">● Wđ</span><span className="text-teal-700">● Wt</span><span>— W</span></>:<><span>● x(t)</span><span className="text-teal-700">● Vị trí hiện tại</span></>}</div></div><canvas ref={graphRef} className="h-full w-full"/></div>
          <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-[#e4e4e7] bg-white px-3 py-2 shadow-sm"><div className="flex items-center gap-1.5"><button onClick={()=>setRunning(v=>!v)} className="flex items-center gap-1.5 rounded-md bg-[#09090b] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800">{running?"Ⅱ  Tạm dừng":"▶  Tiếp tục"}</button><button onClick={()=>{timeRef.current=0;setTime(0);historyRef.current=[];if(tab==="pendulum"){pendThetaRef.current=pendulum.alpha0*Math.PI/180;pendOmegaRef.current=0;}}} className="rounded-md border border-[#e4e4e7] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[#f4f4f5]">↻ Đặt lại t = 0</button></div><div className="flex items-center gap-1 rounded-md border border-[#e4e4e7] bg-[#f4f4f5] p-0.5"><span className="hidden px-2 text-[11px] text-zinc-500 sm:inline">Tốc độ</span>{[.5,1,2].map(v=><button key={v} onClick={()=>setSpeed(v)} className={`rounded px-2 py-1 font-mono text-[11px] ${speed===v?"border border-[#e4e4e7] bg-white text-[#09090b] shadow-sm":"text-zinc-600"}`}>{v}x</button>)}</div><div className="rounded-md border border-[#e4e4e7] bg-[#fafafa] px-2.5 py-1 font-mono text-xs text-zinc-600">t = <b className="text-[#09090b]">{time.toFixed(2)}</b> s</div></div>
          <div className="flex shrink-0 flex-wrap items-center gap-3 rounded-xl border border-[#e4e4e7] bg-white px-3 py-2 shadow-sm"><div className="flex items-center gap-2 text-xs font-medium text-zinc-600"><span>Khảo sát tại t</span><input aria-label="Thời điểm t" type="number" min="0" max="120" step="0.01" value={Number(time.toFixed(2))} onChange={e=>seekTo(Number(e.target.value)||0)} className="w-20 rounded-md border border-[#e4e4e7] px-2 py-1 font-mono text-right text-xs text-zinc-900 outline-none focus:border-teal-700"/><span>s</span></div><input aria-label="Thanh thời gian mô phỏng" type="range" min="0" max="30" step="0.01" value={Math.min(30,time)} onChange={e=>seekTo(Number(e.target.value))} className="min-w-[120px] flex-1 accent-teal-700"/><div className="flex items-center gap-1"><button onClick={()=>seekTo(time-.05)} className="rounded-md border border-[#e4e4e7] px-2.5 py-1 text-xs hover:bg-zinc-50">−0,05 s</button><button onClick={()=>seekTo(time+.05)} className="rounded-md border border-[#e4e4e7] px-2.5 py-1 text-xs hover:bg-zinc-50">+0,05 s</button></div></div>
        </div>
      </section>
      <aside className="flex w-full shrink-0 flex-col overflow-y-auto border-t border-[#e4e4e7] bg-white lg:w-[330px] lg:border-l lg:border-t-0 xl:w-[350px]"><div className="space-y-5 p-4">
        <section><div className="mb-2 flex items-center justify-between"><h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Phương trình &amp; Công thức</h3><span className="rounded border border-teal-200/70 bg-teal-50 px-1.5 py-0.5 font-mono text-[10px] text-[#0d9488]">Live</span></div><div className="space-y-1.5 rounded-lg border border-[#e4e4e7] bg-[#fafafa] p-3"><div className="break-words font-mono text-xs font-semibold sm:text-[13px]">{live.main}</div><div className="font-mono text-[11px] text-zinc-500">{live.sub}</div></div></section>
        <hr className="border-[#e4e4e7]"/><section><h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Thông số hệ thống</h3><div className="space-y-3.5">{controls.map(c=><div key={c.key} className="space-y-1.5"><div className="flex items-center justify-between gap-2"><label className="text-xs font-medium text-zinc-700">{c.label}</label><div className="flex items-center gap-1"><input aria-label={c.label} type="number" min={c.min} max={c.max} step={c.step} value={Number(c.value.toFixed(2))} onChange={e=>c.change(clamp(Number(e.target.value)||c.min,c.min,c.max))} className="w-16 rounded border border-[#e4e4e7] bg-white px-1.5 py-0.5 text-right font-mono text-xs focus:border-zinc-900 focus:outline-none"/><span className="w-9 font-mono text-[11px] text-zinc-500">{c.unit}</span></div></div><input type="range" min={c.min} max={c.max} step={c.step} value={c.value} onChange={e=>c.change(Number(e.target.value))} className="h-1 w-full cursor-pointer accent-[#09090b]"/></div>)}
        {tab==="pendulum"&&<div className="flex gap-1.5">{[["Trái Đất",9.81],["Mặt Trăng",1.62],["Sao Hỏa",3.71]].map(([label,g])=><button key={label} onClick={()=>setPendulum(p=>({...p,g:Number(g)}))} className="flex-1 rounded border border-[#e4e4e7] py-1 text-[11px] font-medium hover:bg-[#f4f4f5]">{label}</button>)}</div>}</div></section>
        <hr className="border-[#e4e4e7]"/><section><h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Giá trị tức thời</h3><div className="grid grid-cols-2 gap-2 font-mono text-xs">{live.values.map((v,i)=><div key={i} className="rounded-lg border border-[#e4e4e7] bg-[#fafafa] p-2.5"><div className="mb-0.5 font-sans text-[10px] text-zinc-500">{labels[i]}</div><div className={`font-semibold ${i===1||i===4?"text-[#0d9488]":i===3?"text-blue-600":"text-[#09090b]"}`}>{v}</div></div>)}</div></section>
        <hr className="border-[#e4e4e7]"/><section><h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">Tùy chọn hiển thị</h3><div className="space-y-2 text-xs text-zinc-700">{[[showForce,setShowForce,"rose-500","Hiển thị vector lực (F)"],[showVelocity,setShowVelocity,"teal-600","Hiển thị vector vận tốc (v)"],[showGuides,setShowGuides,"zinc-400","Hiển thị đường gióng & trục"]].map(([checked,change,color,label])=><label key={String(label)} className="flex cursor-pointer items-center justify-between"><span className="flex items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full bg-${color}`}/>{label as string}</span><input type="checkbox" checked={checked as boolean} onChange={e=>(change as (v:boolean)=>void)(e.target.checked)} className="h-4 w-4 cursor-pointer accent-[#09090b]"/></label>)}</div></section>
      </div></aside>
    </main>
    <style jsx global>{`.dot-grid{background-color:#fafafa;background-image:radial-gradient(#d4d4d8 1px,transparent 1px);background-size:20px 20px}canvas{display:block;user-select:none;-webkit-user-select:none}input[type=range]{appearance:none;background:#e4e4e7;border-radius:9999px}input[type=range]::-webkit-slider-thumb{appearance:none;width:14px;height:14px;border-radius:9999px;background:#09090b;border:2px solid white;box-shadow:0 1px 3px #0003}input[type=range]::-moz-range-thumb{width:14px;height:14px;border-radius:9999px;background:#09090b;border:2px solid white;box-shadow:0 1px 3px #0003}`}</style>
  </div>;
}
