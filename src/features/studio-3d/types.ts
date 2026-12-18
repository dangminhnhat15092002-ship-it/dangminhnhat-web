export type ShapeKind = "box" | "sphere" | "cylinder" | "cone" | "torus";
export type TransformMode = "translate" | "rotate" | "scale";
export type PlaneView = "3D" | "Oxy" | "Oxz" | "Oyz";

export interface SceneObjectData {
  id: string;
  name: string;
  kind: ShapeKind;
  color: string;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
}