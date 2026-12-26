"use client";
import WhiteboardIcon from "./WhiteboardIcon";
import type { ReactNode } from "react";
import type { ToolType } from "@/types/whiteboard";
interface Props { activeTool:ToolType; setActiveTool:(tool:ToolType)=>void }
const tools:{id:ToolType;label:string;icon:ReactNode;shortcut:string}[]=[
 {id:"select",label:"Chọn & Di chuyển",icon:<WhiteboardIcon name="select" className="h-4 w-4"/>,shortcut:"V"},
 {id:"hand",label:"Kéo trượt bảng",icon:<WhiteboardIcon name="hand" className="h-4 w-4"/>,shortcut:"H"},
 {id:"pen",label:"Bút vẽ",icon:<WhiteboardIcon name="pen" className="h-4 w-4"/>,shortcut:"P"},
 {id:"highlighter",label:"Bút dạ quang",icon:<WhiteboardIcon name="highlighter" className="h-4 w-4"/>,shortcut:"M"},
 {id:"eraser",label:"Tẩy xóa",icon:<WhiteboardIcon name="eraser" className="h-4 w-4"/>,shortcut:"E"},
 {id:"rectangle",label:"Hình vuông / Chữ nhật",icon:<WhiteboardIcon name="square" className="h-4 w-4"/>,shortcut:"R"},
 {id:"circle",label:"Hình tròn / Elip",icon:<WhiteboardIcon name="circle" className="h-4 w-4"/>,shortcut:"O"},
 {id:"triangle",label:"Hình tam giác",icon:<WhiteboardIcon name="triangle" className="h-4 w-4"/>,shortcut:"G"},
 {id:"arrow",label:"Mũi tên",icon:<WhiteboardIcon name="arrow" className="h-4 w-4"/>,shortcut:"A"},
 {id:"text",label:"Văn bản",icon:<WhiteboardIcon name="type" className="h-4 w-4"/>,shortcut:"T"},
 {id:"sticky",label:"Ghi chú dán",icon:<WhiteboardIcon name="sticky" className="h-4 w-4"/>,shortcut:"S"}
];
export default function Toolbar({activeTool,setActiveTool}:Props){
 return <div className="fixed bottom-4 left-1/2 z-30 max-w-[95vw] -translate-x-1/2 overflow-x-auto"><div className="flex items-center gap-1 rounded-2xl border border-slate-200/90 bg-white/95 px-2 py-1.5 shadow-lg backdrop-blur-md">{tools.map((tool,i)=><div key={tool.id} className="flex shrink-0 items-center gap-1">{(i===2||i===5||i===9)&&<span className="mx-0.5 h-5 w-px bg-slate-200"/>}<button type="button" onClick={()=>setActiveTool(tool.id)} title={`${tool.label} (${tool.shortcut})`} aria-label={tool.label} aria-pressed={activeTool===tool.id} className={`rounded-xl p-2.5 transition-all ${activeTool===tool.id?"scale-105 bg-[#0f172a] text-white shadow-sm":"text-slate-600 hover:bg-slate-100 hover:text-slate-900"}`}>{tool.icon}</button></div>)}</div></div>;
}
