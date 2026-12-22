"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { TransformControls } from "three/examples/jsm/controls/TransformControls.js";

type Point3D = { id: string; name: string; x: number; y: number; z: number; color: string };
type Edge3D = { id: string; a: string; b: string; color: string; dashed: boolean };
type Face3D = { id: string; a: string; b: string; c: string; color: string };
type Model = { name: string; points: Point3D[]; edges: Edge3D[]; faces: Face3D[] };

const COLORS = ["#38bdf8", "#f59e0b", "#34d399", "#f472b6", "#a78bfa", "#fb7185"];
const makeId = () => `p-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
const edgeId = (a: string, b: string) => [a, b].sort().join("--");
const faceId = (a: string, b: string, c: string) => [a, b, c].sort().join("--");
const makeFaces = (triples: [string, string, string][]): Face3D[] => triples.map(([a,b,c]) => ({ id: faceId(a,b,c), a,b,c, color: "#38bdf8" }));

function buildPreset(kind: string): Model {
  const point = (name: string, x: number, y: number, z: number, i: number): Point3D =>
    ({ id: name, name, x, y, z, color: COLORS[i % COLORS.length] });
  const connect = (pairs: [string, string][]): Edge3D[] =>
    pairs.map(([a, b]) => ({ id: edgeId(a, b), a, b, color: "#cbd5e1", dashed: false }));
  if (kind === "cube") {
    const p = [
      point("A", -2, 0, -2, 0), point("B", 2, 0, -2, 1), point("C", 2, 0, 2, 2), point("D", -2, 0, 2, 3),
      point("A′", -2, 4, -2, 4), point("B′", 2, 4, -2, 5), point("C′", 2, 4, 2, 0), point("D′", -2, 4, 2, 1),
    ];
    return { name: "Hình lập phương", points: p, edges: connect([["A","B"],["B","C"],["C","D"],["D","A"],["A′","B′"],["B′","C′"],["C′","D′"],["D′","A′"],["A","A′"],["B","B′"],["C","C′"],["D","D′"]]), faces: makeFaces([["A","B","C"],["A","C","D"],["A′","B′","C′"],["A′","C′","D′"],["A","B","B′"],["A","B′","A′"],["B","C","C′"],["B","C′","B′"],["C","D","D′"],["C","D′","C′"],["D","A","A′"],["D","A′","D′"]]) };
  }
  if (kind === "pyramid") {
    const p = [point("A",-2,0,-2,0),point("B",2,0,-2,1),point("C",2,0,2,2),point("D",-2,0,2,3),point("S",0,4,0,4)];
    return { name: "Hình chóp tứ giác", points: p, edges: connect([["A","B"],["B","C"],["C","D"],["D","A"],["S","A"],["S","B"],["S","C"],["S","D"]]), faces: makeFaces([["A","B","C"],["A","C","D"],["S","A","B"],["S","B","C"],["S","C","D"],["S","D","A"]]) };
  }
  if (kind === "prism") {
    const p = [point("A",-2,0,-1,0),point("B",2,0,-1,1),point("C",0,0,2,2),point("A′",-2,3,-1,3),point("B′",2,3,-1,4),point("C′",0,3,2,5)];
    return { name: "Lăng trụ tam giác", points: p, edges: connect([["A","B"],["B","C"],["C","A"],["A′","B′"],["B′","C′"],["C′","A′"],["A","A′"],["B","B′"],["C","C′"]]), faces: makeFaces([["A","B","C"],["A′","B′","C′"],["A","B","B′"],["A","B′","A′"],["B","C","C′"],["B","C′","B′"],["C","A","A′"],["C","A′","C′"]]) };
  }
  const p = [point("A",-2,0,-1,0),point("B",2,0,-1,1),point("C",0,0,2,2),point("S",0,4,0,3)];
  return { name: "Tứ diện", points: p, edges: connect([["A","B"],["B","C"],["C","A"],["S","A"],["S","B"],["S","C"]]), faces: makeFaces([["A","B","C"],["S","A","B"],["S","B","C"],["S","C","A"]]) };
}

const distance = (a: Point3D, b: Point3D) => Math.hypot(a.x-b.x, a.y-b.y, a.z-b.z);
const fmt = (n: number) => Number(n.toFixed(3)).toString();

export default function GeometryStudio() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const orbitRef = useRef<OrbitControls | null>(null);
  const transformRef = useRef<TransformControls | null>(null);
  const pointMeshes = useRef(new Map<string, THREE.Mesh>());
  const pointLabels = useRef(new Map<string, THREE.Sprite>());
  const edgeLines = useRef(new Map<string, THREE.Line>());
  const faceMeshes = useRef(new Map<string, THREE.Mesh>());
  const groupRef = useRef<THREE.Group | null>(null);

  const [model, setModel] = useState<Model>(() => buildPreset("tetra"));
  const [selectedPoint, setSelectedPoint] = useState<string | null>("A");
  const [activeTab, setActiveTab] = useState<"points" | "edges" | "faces">("points");
  const [view, setView] = useState("3D");
  const [showGrid, setShowGrid] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [snap, setSnap] = useState(false);
  const [edgeLengthDraft, setEdgeLengthDraft] = useState<Record<string, string>>({});
  const [coordinateDraft, setCoordinateDraft] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const selected = model.points.find((p) => p.id === selectedPoint) ?? null;

  const pointMap = useMemo(() => new Map(model.points.map((p) => [p.id, p])), [model.points]);

  useEffect(() => {
    const host = mountRef.current;
    if (!host) return;
    const pointMeshMap = pointMeshes.current;
    const pointLabelMap = pointLabels.current;
    const edgeLineMap = edgeLines.current;
    const faceMeshMap = faceMeshes.current;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1220");
    sceneRef.current = scene;
    const camera = new THREE.PerspectiveCamera(42, host.clientWidth / Math.max(host.clientHeight, 1), 0.1, 1000);
    camera.position.set(9, 7, 10);
    cameraRef.current = camera;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    host.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 2));
    const light = new THREE.DirectionalLight(0xffffff, 1.4);
    light.position.set(8, 12, 10);
    scene.add(light);
    const grid = new THREE.GridHelper(20, 20, 0x64748b, 0x263449);
    grid.name = "main-grid";
    scene.add(grid);
    const axes = new THREE.AxesHelper(8);
    axes.name = "axes";
    scene.add(axes);

    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.075;
    orbit.minDistance = 2;
    orbit.maxDistance = 100;
    orbitRef.current = orbit;

    const transform = new TransformControls(camera, renderer.domElement);
    transform.setMode("translate");
    transform.setTranslationSnap(null);
    transform.addEventListener("dragging-changed", (event) => { orbit.enabled = !event.value; });
    transform.addEventListener("objectChange", () => {
      const obj = transform.object;
      const id = obj?.userData.pointId as string | undefined;
      if (!obj || !id) return;
      const pos = obj.position;
      setModel((prev) => ({ ...prev, points: prev.points.map((p) => p.id === id ? { ...p, x: pos.x, y: pos.y, z: pos.z } : p) }));
    });
    scene.add(transform.getHelper());
    transformRef.current = transform;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDown: { x: number; y: number } | null = null;
    const onPointerDown = (event: PointerEvent) => { pointerDown = { x: event.clientX, y: event.clientY }; };
    const onPointerUp = (event: PointerEvent) => {
      if (!pointerDown) return;
      const moved = Math.hypot(event.clientX-pointerDown.x,event.clientY-pointerDown.y);
      pointerDown = null;
      if (moved > 5 || transform.dragging) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.set(((event.clientX-rect.left)/rect.width)*2-1,-((event.clientY-rect.top)/rect.height)*2+1);
      raycaster.setFromCamera(pointer,camera);
      const hits = raycaster.intersectObjects(Array.from(pointMeshes.current.values()),false);
      const id = hits[0]?.object.userData.pointId as string | undefined;
      if (id) setSelectedPoint(id);
    };
    renderer.domElement.addEventListener("pointerdown",onPointerDown);
    renderer.domElement.addEventListener("pointerup",onPointerUp);

    const resize = () => {
      const w = host.clientWidth, h = Math.max(host.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(host);
    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      orbit.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      renderer.domElement.removeEventListener("pointerdown",onPointerDown);
      renderer.domElement.removeEventListener("pointerup",onPointerUp);
      orbit.dispose();
      transform.dispose();
      renderer.dispose();
      pointMeshMap.forEach((m) => { m.geometry.dispose(); (m.material as THREE.Material).dispose(); });
      pointLabelMap.forEach((s) => { (s.material as THREE.SpriteMaterial).map?.dispose(); (s.material as THREE.Material).dispose(); });
      edgeLineMap.forEach((l) => { l.geometry.dispose(); (l.material as THREE.Material).dispose(); });
      faceMeshMap.forEach((m) => { m.geometry.dispose(); (m.material as THREE.Material).dispose(); });
      pointMeshes.current.clear(); pointLabels.current.clear(); edgeLines.current.clear(); faceMeshes.current.clear();
      if (renderer.domElement.parentNode === host) host.removeChild(renderer.domElement);
      sceneRef.current = null; cameraRef.current = null; rendererRef.current = null; orbitRef.current = null; transformRef.current = null;
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    let group = groupRef.current;
    if (!group) { group = new THREE.Group(); group.name = "geometry"; scene.add(group); groupRef.current = group; }

    const wanted = new Set(model.points.map((p) => p.id));
    for (const [id, mesh] of pointMeshes.current) {
      if (!wanted.has(id)) {
        group.remove(mesh); mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); pointMeshes.current.delete(id);
        const label = pointLabels.current.get(id);
        if (label) { group.remove(label); (label.material as THREE.SpriteMaterial).map?.dispose(); (label.material as THREE.Material).dispose(); pointLabels.current.delete(id); }
      }
    }
    for (const p of model.points) {
      let mesh = pointMeshes.current.get(p.id);
      if (!mesh) {
        mesh = new THREE.Mesh(new THREE.SphereGeometry(0.095, 16, 12), new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.5 }));
        mesh.userData.pointId = p.id;
        group.add(mesh); pointMeshes.current.set(p.id, mesh);
      }
      mesh.position.set(p.x, p.y, p.z);
      (mesh.material as THREE.MeshStandardMaterial).color.set(p.color);
      let label = pointLabels.current.get(p.id);
      if (!label || label.userData.labelText !== p.name) {
        if (label) {
          group.remove(label);
          (label.material as THREE.SpriteMaterial).map?.dispose();
          (label.material as THREE.Material).dispose();
        }
        const canvas = document.createElement("canvas"); canvas.width = 256; canvas.height = 96;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.font = "bold 48px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillStyle = "#0f172a"; ctx.fillText(p.name, 128, 48);
          ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 7; ctx.strokeText(p.name, 128, 48);
          ctx.fillStyle = "#f8fafc"; ctx.fillText(p.name, 128, 48);
        }
        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false });
        label = new THREE.Sprite(material); label.scale.set(0.7, 0.26, 1);
        label.userData.labelText = p.name;
        group.add(label); pointLabels.current.set(p.id, label);
      }
      label.position.set(p.x + 0.16, p.y + 0.2, p.z);
      label.visible = showLabels;
    }

    const edgeWanted = new Set(model.edges.map((e) => e.id));
    for (const [id, line] of edgeLines.current) {
      if (!edgeWanted.has(id)) {
        group.remove(line); line.geometry.dispose(); (line.material as THREE.Material).dispose(); edgeLines.current.delete(id);
      }
    }
    for (const e of model.edges) {
      const a = pointMap.get(e.a), b = pointMap.get(e.b);
      if (!a || !b) continue;
      let line = edgeLines.current.get(e.id);
      const positions = [a.x,a.y,a.z,b.x,b.y,b.z];
      if (!line || (line.material as THREE.LineBasicMaterial | THREE.LineDashedMaterial).type !== (e.dashed ? "LineDashedMaterial" : "LineBasicMaterial")) {
        if (line) { group.remove(line); line.geometry.dispose(); (line.material as THREE.Material).dispose(); }
        const material = e.dashed ? new THREE.LineDashedMaterial({ color: e.color, dashSize: 0.18, gapSize: 0.12 }) : new THREE.LineBasicMaterial({ color: e.color });
        line = new THREE.Line(new THREE.BufferGeometry(), material);
        group.add(line); edgeLines.current.set(e.id, line);
      }
      line.geometry.dispose();
      line.geometry = new THREE.BufferGeometry();
      line.geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
      if (e.dashed) line.computeLineDistances();
      (line.material as THREE.LineBasicMaterial | THREE.LineDashedMaterial).color.set(e.color);
    }
    const faceWanted = new Set(model.faces.map((f) => f.id));
    for (const [id, mesh] of faceMeshes.current) {
      if (!faceWanted.has(id)) {
        group.remove(mesh); mesh.geometry.dispose(); (mesh.material as THREE.Material).dispose(); faceMeshes.current.delete(id);
      }
    }
    for (const face of model.faces) {
      const a = pointMap.get(face.a), b = pointMap.get(face.b), d = pointMap.get(face.c);
      if (!a || !b || !d) continue;
      let mesh = faceMeshes.current.get(face.id);
      if (!mesh) {
        const material = new THREE.MeshBasicMaterial({ color: face.color, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false });
        mesh = new THREE.Mesh(new THREE.BufferGeometry(), material);
        mesh.renderOrder = 1;
        group.add(mesh); faceMeshes.current.set(face.id, mesh);
      }
      mesh.geometry.dispose();
      mesh.geometry = new THREE.BufferGeometry();
      mesh.geometry.setAttribute("position", new THREE.Float32BufferAttribute([a.x,a.y,a.z,b.x,b.y,b.z,d.x,d.y,d.z], 3));
      mesh.geometry.computeVertexNormals();
      (mesh.material as THREE.MeshBasicMaterial).color.set(face.color);
    }
  }, [model.points, model.edges, model.faces, pointMap, showLabels]);

  useEffect(() => {
    const transform = transformRef.current;
    if (!transform) return;
    const mesh = selectedPoint ? pointMeshes.current.get(selectedPoint) : null;
    if (mesh) transform.attach(mesh); else transform.detach();
  }, [selectedPoint, model.points.length]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;
    const grid = scene.getObjectByName("main-grid");
    const axes = scene.getObjectByName("axes");
    if (grid) grid.visible = showGrid;
    if (axes) axes.visible = showGrid;
    const camera = cameraRef.current, orbit = orbitRef.current;
    if (!camera || !orbit) return;
    const target = new THREE.Vector3(0, 0, 0);
    orbit.target.copy(target);
    const distance = 14;
    if (view === "Oxy") camera.position.set(0, 0, distance);
    else if (view === "Oxz") camera.position.set(0, distance, 0.01);
    else if (view === "Oyz") camera.position.set(distance, 0, 0);
    else camera.position.set(9, 7, 10);
    camera.lookAt(target); orbit.update();
  }, [view, showGrid]);

  useEffect(() => { transformRef.current?.setTranslationSnap(snap ? 0.5 : null); }, [snap]);

  const coordinateKey = (id: string, axis: "x" | "y" | "z") => `${id}:${axis}`;
  const updatePoint = (id: string, axis: "x" | "y" | "z", value: string) => {
    setCoordinateDraft((prev) => ({ ...prev, [coordinateKey(id, axis)]: value }));
  };
  const commitPoint = (id: string, axis: "x" | "y" | "z") => {
    const key = coordinateKey(id, axis);
    const raw = coordinateDraft[key];
    if (raw !== undefined && raw.trim() !== "") {
      const n = Number(raw);
      if (Number.isFinite(n)) {
        setModel((prev) => ({ ...prev, points: prev.points.map((p) => p.id === id ? { ...p, [axis]: n } : p) }));
      }
    }
    setCoordinateDraft((prev) => { const next = { ...prev }; delete next[key]; return next; });
  };

  const createMidpoint = () => {
    const a = pointMap.get(midpointA), b = pointMap.get(midpointB);
    if (!a || !b || a.id === b.id) { setNotice("Hãy chọn hai điểm khác nhau để tạo trung điểm."); return; }
    const baseName = "M";
    let name = baseName, suffix = 1;
    while (model.points.some((p) => p.name === name)) name = `${baseName}${++suffix}`;
    const p: Point3D = { id: makeId(), name, x: (a.x+b.x)/2, y: (a.y+b.y)/2, z: (a.z+b.z)/2, color: "#fbbf24" };
    const edges = [
      { id: edgeId(a.id,p.id), a:a.id, b:p.id, color:"#fbbf24", dashed:false },
      { id: edgeId(p.id,b.id), a:p.id, b:b.id, color:"#fbbf24", dashed:false },
    ];
    setModel((prev) => ({ ...prev, points:[...prev.points,p], edges:[...prev.edges,...edges] }));
    setSelectedPoint(p.id); setNotice(`Đã tạo trung điểm ${name} của ${a.name}${b.name}.`);
  };

  const addPoint = () => {
    const name = `P${model.points.length + 1}`;
    const p: Point3D = { id: makeId(), name, x: 0, y: 0, z: 0, color: COLORS[model.points.length % COLORS.length] };
    setModel((prev) => ({ ...prev, points: [...prev.points, p] }));
    setSelectedPoint(p.id); setActiveTab("points"); setNotice(`Đã thêm điểm ${name}`);
  };

  const removePoint = (id: string) => {
    const p = pointMap.get(id);
    setModel((prev) => ({ ...prev, points: prev.points.filter((x) => x.id !== id), edges: prev.edges.filter((e) => e.a !== id && e.b !== id), faces: prev.faces.filter((f) => f.a !== id && f.b !== id && f.c !== id) }));
    setSelectedPoint(null); setNotice(p ? `Đã xóa điểm ${p.name} và các cạnh liên quan` : "");
  };

  const addFace = (a: string, b: string, d: string) => {
    if (!a || !b || !d || new Set([a,b,d]).size !== 3) { setNotice("Hãy chọn ba điểm khác nhau để tạo mặt tam giác."); return; }
    const id = faceId(a,b,d);
    if (model.faces.some((f) => f.id === id)) { setNotice("Mặt tam giác này đã tồn tại."); return; }
    setModel((prev) => ({ ...prev, faces: [...prev.faces, { id, a,b,c:d, color: "#38bdf8" }] }));
    setNotice("Đã tạo mặt tam giác bán trong suốt.");
  };

  const addEdge = (a: string, b: string) => {
    if (!a || !b || a === b) { setNotice("Hãy chọn hai điểm khác nhau."); return; }
    const id = edgeId(a, b);
    if (model.edges.some((e) => e.id === id)) { setNotice("Cạnh này đã tồn tại."); return; }
    setModel((prev) => ({ ...prev, edges: [...prev.edges, { id, a, b, color: "#cbd5e1", dashed: false }] }));
    setNotice("Đã thêm cạnh.");
  };

  const setEdgeLength = (edge: Edge3D, raw: string) => {
    const target = Number(raw);
    if (!Number.isFinite(target) || target <= 0) { setNotice("Độ dài cạnh phải là số dương."); return; }
    const a = pointMap.get(edge.a), b = pointMap.get(edge.b);
    if (!a || !b) return;
    const dx = b.x-a.x, dy = b.y-a.y, dz = b.z-a.z;
    const len = Math.hypot(dx,dy,dz);
    const ux = len > 1e-9 ? dx/len : 1, uy = len > 1e-9 ? dy/len : 0, uz = len > 1e-9 ? dz/len : 0;
    setModel((prev) => ({ ...prev, points: prev.points.map((p) => p.id === edge.b ? { ...p, x: a.x+ux*target, y: a.y+uy*target, z: a.z+uz*target } : p) }));
    setNotice(`Đã đặt độ dài ${edge.a}${edge.b} = ${fmt(target)}. Điểm ${edge.b} được di chuyển; các cạnh khác có thể thay đổi độ dài.`);
  };

  const loadPreset = (kind: string) => {
    const next = buildPreset(kind); setModel(next); setSelectedPoint(next.points[0]?.id ?? null); setNotice(`Đã tạo ${next.name.toLowerCase()}.`);
  };

  const exportModel = () => {
    const blob = new Blob([JSON.stringify(model, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a");
    a.href = url; a.download = "mo-hinh-hinh-hoc-3d.json"; a.click(); URL.revokeObjectURL(url);
  };

  const importModel = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Model;
        if (!parsed || !Array.isArray(parsed.points) || !Array.isArray(parsed.edges) || !Array.isArray(parsed.faces ?? []) || parsed.points.some((p) => !p.id || !p.name || ![p.x,p.y,p.z].every(Number.isFinite)) || parsed.edges.some((e) => !parsed.points.some((p) => p.id === e.a) || !parsed.points.some((p) => p.id === e.b))) throw new Error("invalid");
        setModel({ ...parsed, faces: parsed.faces ?? [] }); setSelectedPoint(parsed.points[0]?.id ?? null); setNotice("Đã mở mô hình.");
      } catch { setNotice("File không đúng định dạng mô hình 3D của công cụ."); }
    };
    reader.readAsText(file);
  };

  const fitView = () => {
    const camera = cameraRef.current, orbit = orbitRef.current;
    if (!camera || !orbit || model.points.length === 0) return;
    const bounds = new THREE.Box3();
    model.points.forEach((p) => bounds.expandByPoint(new THREE.Vector3(p.x,p.y,p.z)));
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());
    const largest = Math.max(size.x,size.y,size.z,1);
    const distance = (largest / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)))) * 1.65;
    const direction = new THREE.Vector3(1,0.75,1).normalize();
    camera.position.copy(center).addScaledVector(direction,Math.max(distance,3));
    camera.near = Math.max(distance / 1000, 0.01);
    camera.far = Math.max(distance * 100, 1000);
    camera.updateProjectionMatrix();
    orbit.maxDistance = Math.max(distance * 5, 100);
    orbit.target.copy(center);
    orbit.update();
  };

  const resetCamera = () => setView("3D");
  const [edgeStart, setEdgeStart] = useState("");
  const [edgeEnd, setEdgeEnd] = useState("");
  const [faceA, setFaceA] = useState("");
  const [faceB, setFaceB] = useState("");
  const [faceC, setFaceC] = useState("");
  const [midpointA, setMidpointA] = useState("");
  const [midpointB, setMidpointB] = useState("");

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] flex-col bg-slate-950 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-900 px-3 py-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {["3D","Oxy","Oxz","Oyz"].map((v) => <button key={v} onClick={() => setView(v)} className={`rounded-lg px-3 py-2 text-xs font-medium ${view===v ? "bg-blue-600 text-white" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}>{v==="3D"?"Phối cảnh":v}</button>)}
          <button onClick={fitView} className="rounded-lg bg-slate-800 px-3 py-2 text-xs hover:bg-slate-700">Vừa khung hình</button>
          <button onClick={resetCamera} className="rounded-lg bg-slate-800 px-3 py-2 text-xs hover:bg-slate-700">Đặt lại góc nhìn</button>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={showGrid} onChange={(e)=>setShowGrid(e.target.checked)}/> Lưới & trục</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={showLabels} onChange={(e)=>setShowLabels(e.target.checked)}/> Tên điểm</label>
          <label className="flex items-center gap-1.5"><input type="checkbox" checked={snap} onChange={(e)=>setSnap(e.target.checked)}/> Bắt lưới 0,5</label>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[210px_minmax(0,1fr)_340px]">
        <aside className="order-2 space-y-4 border-t border-slate-800 bg-slate-900/90 p-3 lg:order-1 lg:border-r lg:border-t-0">
          <section>
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Mẫu dựng nhanh</h2>
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
              {[["tetra","Tứ diện"],["pyramid","Hình chóp"],["prism","Lăng trụ"],["cube","Lập phương"]].map(([id,label])=><button key={id} onClick={()=>loadPreset(id)} className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-left text-xs hover:border-blue-500 hover:bg-slate-700">{label}</button>)}
            </div>
          </section>
          <section className="border-t border-slate-800 pt-3">
            <h2 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">Thao tác</h2>
            <button onClick={addPoint} className="w-full rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold hover:bg-blue-500">＋ Thêm điểm mới</button>
            <button onClick={exportModel} className="mt-2 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs hover:bg-slate-700">Tải mô hình (.json)</button>
            <label className="mt-2 block w-full cursor-pointer rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-center text-xs hover:bg-slate-700">Mở mô hình (.json)<input type="file" accept=".json,application/json" className="hidden" onChange={(e)=>importModel(e.target.files?.[0])}/></label>
          </section>
          <section className="border-t border-slate-800 pt-3 text-[11px] leading-5 text-slate-400">
            <p className="font-semibold text-slate-200">Điều khiển 3D</p>
            <p>Chuột trái: xoay · Chuột phải: di chuyển · Cuộn: thu/phóng.</p>
            <p>Chọn điểm rồi kéo bộ trục để thay đổi vị trí.</p>
          </section>
        </aside>

        <section className="relative order-1 min-h-[440px] overflow-hidden bg-[#0b1220] lg:order-2 lg:min-h-0">
          <div ref={mountRef} className="absolute inset-0" />
          <div className="pointer-events-none absolute left-3 top-3 rounded-lg border border-slate-700/80 bg-slate-900/85 px-3 py-2 text-[11px] text-slate-300">
            <span className="font-semibold text-red-400">X</span> · <span className="font-semibold text-green-400">Y</span> · <span className="font-semibold text-blue-400">Z</span>
            <p className="mt-1 text-slate-400">Kéo để xoay không gian · Chọn một điểm để chỉnh sửa</p>
          </div>
          <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-slate-700/80 bg-slate-900/85 px-3 py-2 text-xs">
            <span className="text-slate-400">{model.name}</span>
            <span className="ml-3 text-slate-200">{model.points.length} điểm · {model.edges.length} cạnh</span>
          </div>
        </section>

        <aside className="order-3 space-y-3 overflow-y-auto border-t border-slate-800 bg-slate-900/95 p-3 lg:border-l lg:border-t-0">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Bảng điều khiển hình học</h2>
            <span className="rounded-full bg-emerald-500/15 px-2 py-1 text-[10px] text-emerald-300">Cập nhật trực tiếp</span>
          </div>
          <div className="flex gap-1 rounded-lg bg-slate-800 p-1">
            <button onClick={()=>setActiveTab("points")} className={`flex-1 rounded-md py-2 text-xs ${activeTab==="points"?"bg-blue-600 text-white":"text-slate-300"}`}>Điểm ({model.points.length})</button>
            <button onClick={()=>setActiveTab("edges")} className={`flex-1 rounded-md py-2 text-xs ${activeTab==="edges"?"bg-blue-600 text-white":"text-slate-300"}`}>Cạnh ({model.edges.length})</button>
            <button onClick={()=>setActiveTab("faces")} className={`flex-1 rounded-md py-2 text-xs ${activeTab==="faces"?"bg-blue-600 text-white":"text-slate-300"}`}>Mặt ({model.faces.length})</button>
          </div>

          {activeTab==="points" ? <div className="space-y-2">
            {model.points.map((p)=><div key={p.id} className={`rounded-xl border p-2.5 ${selectedPoint===p.id?"border-blue-500 bg-blue-500/10":"border-slate-700 bg-slate-800/60"}`}>
              <div className="mb-2 flex items-center justify-between">
                <button onClick={()=>setSelectedPoint(p.id)} className="flex items-center gap-2 text-sm font-semibold"><span className="h-3 w-3 rounded-full" style={{backgroundColor:p.color}}/>{p.name}</button>
                <button onClick={()=>removePoint(p.id)} title="Xóa điểm" className="rounded px-2 py-1 text-xs text-rose-300 hover:bg-rose-500/15">Xóa</button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(["x","y","z"] as const).map((axis)=><label key={axis} className="text-[10px] font-semibold uppercase text-slate-400">{axis}<input type="number" step="any" value={coordinateDraft[coordinateKey(p.id,axis)] ?? String(p[axis])} onChange={(e)=>updatePoint(p.id,axis,e.target.value)} onBlur={()=>commitPoint(p.id,axis)} onKeyDown={(e)=>{if(e.key==="Enter") (e.currentTarget as HTMLInputElement).blur();}} className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-white outline-none focus:border-blue-500"/></label>)}
              </div>
              {selectedPoint===p.id && <p className="mt-2 text-[10px] text-blue-200">Đang chọn · Kéo bộ điều khiển trong khung 3D để di chuyển điểm.</p>}
            </div>)}
            <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-3">
              <p className="mb-2 text-xs font-semibold">Tạo trung điểm đoạn thẳng</p>
              <div className="grid grid-cols-2 gap-2">
                <select value={midpointA} onChange={(e)=>setMidpointA(e.target.value)} className="min-w-0 rounded-md border border-slate-700 bg-slate-950 p-2 text-xs"><option value="">Điểm A</option>{model.points.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
                <select value={midpointB} onChange={(e)=>setMidpointB(e.target.value)} className="min-w-0 rounded-md border border-slate-700 bg-slate-950 p-2 text-xs"><option value="">Điểm B</option>{model.points.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
              </div>
              <button onClick={createMidpoint} className="mt-2 w-full rounded-lg bg-amber-600 px-3 py-2 text-xs font-semibold hover:bg-amber-500">Tạo trung điểm M</button>
            </div>
            <button onClick={addPoint} className="w-full rounded-lg border border-dashed border-slate-600 py-2 text-xs text-slate-300 hover:border-blue-500 hover:text-white">＋ Thêm điểm</button>
          </div> : activeTab==="edges" ? <div className="space-y-3">
            <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-3">
              <p className="mb-2 text-xs font-semibold">Tạo cạnh bằng hai điểm</p>
              <div className="grid grid-cols-2 gap-2">
                <select value={edgeStart} onChange={(e)=>setEdgeStart(e.target.value)} className="min-w-0 rounded-md border border-slate-700 bg-slate-950 p-2 text-xs"><option value="">Điểm đầu</option>{model.points.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
                <select value={edgeEnd} onChange={(e)=>setEdgeEnd(e.target.value)} className="min-w-0 rounded-md border border-slate-700 bg-slate-950 p-2 text-xs"><option value="">Điểm cuối</option>{model.points.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>
              </div>
              <button onClick={()=>addEdge(edgeStart,edgeEnd)} className="mt-2 w-full rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold hover:bg-blue-500">＋ Nối hai điểm</button>
            </div>
            {model.edges.length===0 && <p className="text-xs text-slate-400">Chưa có cạnh. Hãy chọn hai điểm để nối.</p>}
            {model.edges.map((e)=><div key={e.id} className="rounded-xl border border-slate-700 bg-slate-800/60 p-3">
              <div className="mb-2 flex items-center justify-between"><span className="text-sm font-semibold">{pointMap.get(e.a)?.name} – {pointMap.get(e.b)?.name}</span><button onClick={()=>setModel(prev=>({...prev,edges:prev.edges.filter(x=>x.id!==e.id)}))} className="text-xs text-rose-300 hover:text-rose-200">Xóa</button></div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400">Độ dài</span>
                <input type="number" min="0.001" step="any" value={edgeLengthDraft[e.id] ?? fmt(distance(pointMap.get(e.a)!,pointMap.get(e.b)!))} onChange={(ev)=>setEdgeLengthDraft(prev=>({...prev,[e.id]:ev.target.value}))} className="min-w-0 flex-1 rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs"/>
                <button onClick={()=>{setEdgeLength(e,edgeLengthDraft[e.id] ?? fmt(distance(pointMap.get(e.a)!,pointMap.get(e.b)!)));setEdgeLengthDraft(prev=>{const next={...prev};delete next[e.id];return next;});}} className="rounded-md bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold hover:bg-emerald-500">Áp dụng</button>
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] text-slate-400"><span>Đoạn thẳng {e.a} → {e.b}</span><label className="flex items-center gap-1"><input type="checkbox" checked={e.dashed} onChange={(ev)=>setModel(prev=>({...prev,edges:prev.edges.map(x=>x.id===e.id?{...x,dashed:ev.target.checked}:x)}))}/> Nét đứt</label></div>
              <p className="mt-1 text-[10px] text-slate-500">Hiện tại: {fmt(distance(pointMap.get(e.a)!,pointMap.get(e.b)!))} đơn vị</p>
            </div>)}
          </div> : <div className="space-y-3">
            <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-3">
              <p className="mb-2 text-xs font-semibold">Tạo mặt tam giác bằng ba điểm</p>
              <div className="grid grid-cols-3 gap-2">
                {[{v:faceA,s:setFaceA,label:"A"},{v:faceB,s:setFaceB,label:"B"},{v:faceC,s:setFaceC,label:"C"}].map((item,i)=><select key={i} value={item.v} onChange={(e)=>item.s(e.target.value)} aria-label={`Điểm ${item.label}`} className="min-w-0 rounded-md border border-slate-700 bg-slate-950 p-2 text-xs"><option value="">Điểm {item.label}</option>{model.points.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select>)}
              </div>
              <button onClick={()=>addFace(faceA,faceB,faceC)} className="mt-2 w-full rounded-lg bg-blue-600 px-3 py-2 text-xs font-semibold hover:bg-blue-500">＋ Tạo mặt phẳng tam giác</button>
            </div>
            {model.faces.length===0 && <p className="text-xs text-slate-400">Chưa có mặt. Chọn ba điểm để tạo một mặt tam giác.</p>}
            {model.faces.map((f)=><div key={f.id} className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-800/60 px-3 py-2 text-xs"><span>{pointMap.get(f.a)?.name} · {pointMap.get(f.b)?.name} · {pointMap.get(f.c)?.name}</span><button onClick={()=>setModel(prev=>({...prev,faces:prev.faces.filter(x=>x.id!==f.id)}))} className="text-rose-300 hover:text-rose-200">Xóa</button></div>)}
          </div>}

          {selected && <div className="rounded-xl border border-slate-700 bg-slate-800/60 p-3">
            <p className="mb-2 text-xs font-semibold text-slate-200">Thông tin điểm đang chọn</p>
            <label className="mb-2 block text-[10px] text-slate-400">Tên điểm<input type="text" value={selected.name} onChange={(e)=>setModel(prev=>({...prev,points:prev.points.map(p=>p.id===selected.id?{...p,name:e.target.value}:p)}))} className="mt-1 w-full rounded-md border border-slate-700 bg-slate-950 px-2 py-1.5 text-xs text-white outline-none focus:border-blue-500"/></label>
            <p className="font-mono text-xs text-slate-300">({fmt(selected.x)}; {fmt(selected.y)}; {fmt(selected.z)})</p>
            <p className="mt-1 text-[10px] text-slate-500">Tọa độ được tính theo hệ trục Oxyz.</p>
          </div>}
          {notice && <div className="rounded-lg border border-blue-500/30 bg-blue-500/10 px-3 py-2 text-[11px] leading-5 text-blue-100">{notice}</div>}
        </aside>
      </div>
    </div>
  );
}
