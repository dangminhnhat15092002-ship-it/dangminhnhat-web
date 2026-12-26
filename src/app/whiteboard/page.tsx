"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import TopBar from "@/components/whiteboard/TopBar";
import PropertyPanel from "@/components/whiteboard/PropertyPanel";
import Toolbar from "@/components/whiteboard/Toolbar";
import WhiteboardCanvas from "@/components/whiteboard/WhiteboardCanvas";
import type { GridStyle, StrokeStyle, ToolType, WhiteboardElement } from "@/types/whiteboard";

export default function WhiteboardPage() {
  const [title, setTitle] = useState("Bảng giảng dạy trực quan");
  const [activeTool, setActiveTool] = useState<ToolType>("pen");
  const [strokeColor, setStrokeColor] = useState("#0f172a");
  const [fillColor, setFillColor] = useState("transparent");
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [strokeStyle, setStrokeStyle] = useState<StrokeStyle>("solid");
  const [gridStyle, setGridStyle] = useState<GridStyle>("dots");
  const [zoom, setZoom] = useState(1);
  const [elements, setElements] = useState<WhiteboardElement[]>([]);
  const [history, setHistory] = useState<WhiteboardElement[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const elementsRef = useRef(elements);
  const historyRef = useRef(history);
  const indexRef = useRef(historyIndex);

  useEffect(() => {
    elementsRef.current = elements;
  }, [elements]);
  useEffect(() => {
    historyRef.current = history;
  }, [history]);
  useEffect(() => {
    indexRef.current = historyIndex;
  }, [historyIndex]);

  const commitHistory = useCallback((next: WhiteboardElement[]) => {
    const sliced = historyRef.current.slice(0, indexRef.current + 1);
    const updated = [...sliced, next];
    historyRef.current = updated;
    indexRef.current = updated.length - 1;
    setHistory(updated);
    setHistoryIndex(updated.length - 1);
  }, []);

  const undo = useCallback(() => {
    const index = indexRef.current;
    if (index > 0) {
      const nextIndex = index - 1;
      indexRef.current = nextIndex;
      setHistoryIndex(nextIndex);
      setElements(historyRef.current[nextIndex]);
      setSelectedId(null);
    }
  }, []);

  const redo = useCallback(() => {
    const index = indexRef.current;
    const currentHistory = historyRef.current;
    if (index < currentHistory.length - 1) {
      const nextIndex = index + 1;
      indexRef.current = nextIndex;
      setHistoryIndex(nextIndex);
      setElements(currentHistory[nextIndex]);
      setSelectedId(null);
    }
  }, []);

  const updateSelected = useCallback((patch: Partial<WhiteboardElement>) => {
    if (!selectedId) return;
    const next = elementsRef.current.map((element) =>
      element.id === selectedId ? { ...element, ...patch } : element
    );
    elementsRef.current = next;
    setElements(next);
    commitHistory(next);
  }, [commitHistory, selectedId]);

  const deleteSelected = useCallback(() => {
    if (!selectedId) return;
    const next = elementsRef.current.filter((element) => element.id !== selectedId);
    elementsRef.current = next;
    setElements(next);
    commitHistory(next);
    setSelectedId(null);
  }, [commitHistory, selectedId]);

  const clear = useCallback(() => {
    if (elementsRef.current.length === 0) return;
    elementsRef.current = [];
    setElements([]);
    commitHistory([]);
    setSelectedId(null);
  }, [commitHistory]);

  const exportPNG = useCallback(() => {
    const source = canvasRef.current;
    if (!source) return;
    const output = document.createElement("canvas");
    const scale = 2;
    output.width = source.width * scale;
    output.height = source.height * scale;
    const context = output.getContext("2d");
    if (!context) return;
    context.scale(scale, scale);
    context.drawImage(source, 0, 0, source.width, source.height);
    const link = document.createElement("a");
    link.download = `${title.trim().replace(/[^a-z0-9-_ ]/gi, "").replace(/\\s+/g, "-") || "bang-trang"}.png`;
    link.href = output.toDataURL("image/png");
    link.click();
  }, [title]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      const modifier = event.ctrlKey || event.metaKey;
      if (modifier && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
        return;
      }
      if (modifier && event.key.toLowerCase() === "y") {
        event.preventDefault();
        redo();
        return;
      }
      if ((event.key === "Delete" || event.key === "Backspace") && selectedId) {
        event.preventDefault();
        deleteSelected();
        return;
      }
      const shortcuts: Record<string, ToolType> = {
        v: "select", h: "hand", p: "pen", m: "highlighter", e: "eraser",
        r: "rectangle", o: "circle", g: "triangle", a: "arrow", t: "text", s: "sticky",
      };
      const tool = shortcuts[event.key.toLowerCase()];
      if (tool) setActiveTool(tool);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [deleteSelected, redo, selectedId, undo]);

  return (
    <main className="fixed inset-0 z-[60] overflow-hidden bg-slate-50">
      <div className="absolute inset-0">
        <WhiteboardCanvas
          elements={elements}
          setElements={setElements}
          onCommitHistory={commitHistory}
          activeTool={activeTool}
          setActiveTool={setActiveTool}
          strokeColor={strokeColor}
          fillColor={fillColor}
          strokeWidth={strokeWidth}
          strokeStyle={strokeStyle}
          gridStyle={gridStyle}
          zoom={zoom}
          setZoom={setZoom}
          selectedId={selectedId}
          setSelectedId={setSelectedId}
          canvasRef={canvasRef}
        />
      </div>
      <TopBar
        title={title}
        setTitle={setTitle}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onUndo={undo}
        onRedo={redo}
        zoom={zoom}
        onZoomIn={() => setZoom((value) => Math.min(3, +(value + 0.15).toFixed(2)))}
        onZoomOut={() => setZoom((value) => Math.max(0.25, +(value - 0.15).toFixed(2)))}
        onResetZoom={() => setZoom(1)}
        gridStyle={gridStyle}
        onToggleGrid={() => setGridStyle((value) => value === "dots" ? "lines" : value === "lines" ? "none" : "dots")}
        onExportPNG={exportPNG}
        onClearCanvas={clear}
      />
      <PropertyPanel
        strokeColor={strokeColor}
        setStrokeColor={(value) => { setStrokeColor(value); updateSelected({ strokeColor: value }); }}
        fillColor={fillColor}
        setFillColor={(value) => { setFillColor(value); updateSelected({ fillColor: value }); }}
        strokeWidth={strokeWidth}
        setStrokeWidth={(value) => { setStrokeWidth(value); updateSelected({ strokeWidth: value }); }}
        strokeStyle={strokeStyle}
        setStrokeStyle={(value) => { setStrokeStyle(value); updateSelected({ strokeStyle: value }); }}
        hasSelection={!!selectedId}
        onDeleteSelected={deleteSelected}
      />
      <Toolbar activeTool={activeTool} setActiveTool={setActiveTool} />
      <div className="pointer-events-none fixed bottom-20 right-4 z-20 rounded-lg border border-slate-200/80 bg-white/80 px-2.5 py-1.5 text-[10px] text-slate-500 shadow-sm backdrop-blur-sm">
        Space + kéo để di chuyển · Ctrl + lăn để thu phóng
      </div>
    </main>
  );
}
