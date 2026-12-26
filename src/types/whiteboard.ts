export type ToolType = "select" | "hand" | "pen" | "highlighter" | "eraser" | "rectangle" | "circle" | "triangle" | "arrow" | "text" | "sticky";
export type StrokeStyle = "solid" | "dashed";
export type GridStyle = "dots" | "lines" | "none";
export interface Point { x: number; y: number }
export interface WhiteboardElement {
  id: string;
  type: Exclude<ToolType, "select" | "hand" | "eraser">;
  x: number; y: number; width: number; height: number;
  strokeColor: string; fillColor: string; strokeWidth: number; strokeStyle: StrokeStyle;
  points?: Point[]; text?: string;
}
