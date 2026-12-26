"use client";
import type { ReactNode, SVGProps } from "react";
const paths:Record<string,ReactNode>={
 "arrow-left":<><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></>,
 undo:<><path d="M3 7v6h6"/><path d="M3 13a9 9 0 1 1 2.6 6.4"/></>,
 redo:<><path d="M21 7v6h-6"/><path d="M21 13a9 9 0 1 0-2.6 6.4"/></>,
 "zoom-in":<><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M11 8v6m-3-3h6"/></>,
 "zoom-out":<><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4M8 11h6"/></>,
 download:<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/></>,
 trash:<><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/></>,
 grid:<><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18m6-18v18"/></>,
 select:<><path d="m5 3 14 11-7 1-3 6z"/></>,
 hand:<><path d="M8 12V5a2 2 0 0 1 4 0v6-8a2 2 0 0 1 4 0v9-6a2 2 0 0 1 4 0v8c0 5-3 8-8 8h-1c-3 0-5-2-6-5l-2-4a2 2 0 0 1 3-2z"/></>,
 pen:<><path d="m12 19 7-7 3 3-7 7-3-3ZM18 13l-3-3 2-2a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3l-2 2M2 22l6-2"/></>,
 highlighter:<><path d="m9 11 8-8 5 5-8 8-5-5ZM4 16l5-5 5 5-5 5H4zM2 22h12"/></>,
 eraser:<><path d="m7 21 14-14-5-5L2 16l5 5Zm0 0h14"/></>,
 square:<><rect x="4" y="4" width="16" height="16" rx="1"/></>,
 circle:<><circle cx="12" cy="12" r="8"/></>,
 triangle:<><path d="m12 4 9 16H3z"/></>,
 arrow:<><path d="M5 12h14m-6-6 6 6-6 6"/></>,
 type:<><path d="M4 7V4h16v3M12 4v16m-4 0h8"/></>,
 sticky:<><path d="M4 3h16v13l-5 5H4zM15 21v-5h5"/></>
};
export default function WhiteboardIcon({name,...props}:{name:keyof typeof paths}&SVGProps<SVGSVGElement>){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>{paths[name]}</svg>}
