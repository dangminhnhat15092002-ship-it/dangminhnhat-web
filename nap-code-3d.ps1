# Kich ban nap ma nguon 3D Studio cho dangminhnhat.io.vn
$ErrorActionPreference = "Stop"

Write-Host "======================================================" -ForegroundColor Cyan
Write-Host "  NAP CODE 3D STUDIO CHO DANGMINHNHAT.IO.VN" -ForegroundColor Cyan
Write-Host "======================================================" -ForegroundColor Cyan

if (-not (Test-Path "package.json")) {
    Write-Host "[LOI] Khong tim thay package.json! Hay dat file nay vao trong thu muc dangminhnhat-web." -ForegroundColor Red
    exit 1
}

Write-Host "[1/4] Dang tao cau truc thu muc..." -ForegroundColor Yellow
New-Item -ItemType Directory -Force -Path "src\app\api\health" | Out-Null
New-Item -ItemType Directory -Force -Path "src\app\studio-3d" | Out-Null
New-Item -ItemType Directory -Force -Path "src\features\studio-3d" | Out-Null

Write-Host "[2/4] Dang ghi ma nguon Backend & Frontend..." -ForegroundColor Yellow

$routeCode = @'
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json({
    ok: true,
    domain: "dangminhnhat.io.vn",
    module: "Studio 3D - Tin hoc 9",
  });
}
'@
[System.IO.File]::WriteAllText("$PWD\src\app\api\health\route.ts", $routeCode, [System.Text.UTF8Encoding]::new($false))

$typesCode = @'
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
'@
[System.IO.File]::WriteAllText("$PWD\src\features\studio-3d\types.ts", $typesCode, [System.Text.UTF8Encoding]::new($false))

$workspaceCode = @'
"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { TransformControls } from "three/examples/jsm/controls/TransformControls.js";
import { PlaneView, SceneObjectData, ShapeKind, TransformMode } from "./types";

const SHAPE_PRESETS: { kind: ShapeKind; label: string; color: string }[] = [
  { kind: "box", label: "Hình hộp", color: "#3b82f6" },
  { kind: "sphere", label: "Hình cầu", color: "#10b981" },
  { kind: "cylinder", label: "Hình trụ", color: "#f59e0b" },
  { kind: "cone", label: "Hình nón", color: "#ec4899" },
  { kind: "torus", label: "Hình xuyến", color: "#8b5cf6" },
];

function createGeometry(kind: ShapeKind): THREE.BufferGeometry {
  switch (kind) {
    case "sphere":
      return new THREE.SphereGeometry(0.8, 32, 32);
    case "cylinder":
      return new THREE.CylinderGeometry(0.7, 0.7, 1.6, 32);
    case "cone":
      return new THREE.ConeGeometry(0.8, 1.6, 32);
    case "torus":
      return new THREE.TorusGeometry(0.7, 0.25, 20, 40);
    default:
      return new THREE.BoxGeometry(1.4, 1.4, 1.4);
  }
}

export default function Studio3DWorkspace() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const orbitRef = useRef<OrbitControls | null>(null);
  const transformRef = useRef<TransformControls | null>(null);
  const meshMapRef = useRef<Map<string, THREE.Mesh>>(new Map());
  const gridsRef = useRef<{
    oxz: THREE.GridHelper;
    oxy: THREE.GridHelper;
    oyz: THREE.GridHelper;
  } | null>(null);

  const [objects, setObjects] = useState<SceneObjectData[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<TransformMode>("translate");
  const [activeView, setActiveView] = useState<PlaneView>("3D");
  const [showAllPlanes, setShowAllPlanes] = useState<boolean>(false);
  const [draggedKind, setDraggedKind] = useState<ShapeKind | null>(null);

  const selectedObj = objects.find((o) => o.id === selectedId) || null;

  const syncMeshToState = (id: string) => {
    const mesh = meshMapRef.current.get(id);
    if (!mesh) return;
    setObjects((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              position: [
                Number(mesh.position.x.toFixed(2)),
                Number(mesh.position.y.toFixed(2)),
                Number(mesh.position.z.toFixed(2)),
              ],
              rotation: [
                Number(THREE.MathUtils.radToDeg(mesh.rotation.x).toFixed(0)),
                Number(THREE.MathUtils.radToDeg(mesh.rotation.y).toFixed(0)),
                Number(THREE.MathUtils.radToDeg(mesh.rotation.z).toFixed(0)),
              ],
              scale: [
                Number(mesh.scale.x.toFixed(2)),
                Number(mesh.scale.y.toFixed(2)),
                Number(mesh.scale.z.toFixed(2)),
              ],
            }
          : item
      )
    );
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#0b1120");
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      45,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.set(8, 7, 9);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.75));
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(10, 15, 10);
    scene.add(dirLight);

    const gridOxz = new THREE.GridHelper(14, 14, 0x64748b, 0x1e293b);
    const gridOxy = new THREE.GridHelper(14, 14, 0x3b82f6, 0x172554);
    gridOxy.rotation.x = Math.PI / 2;
    gridOxy.visible = false;

    const gridOyz = new THREE.GridHelper(14, 14, 0x10b981, 0x064e3b);
    gridOyz.rotation.z = Math.PI / 2;
    gridOyz.visible = false;

    scene.add(gridOxz, gridOxy, gridOyz);
    gridsRef.current = { oxz: gridOxz, oxy: gridOxy, oyz: gridOyz };

    const axesHelper = new THREE.AxesHelper(7);
    scene.add(axesHelper);

    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.08;
    orbitRef.current = orbit;

    const transform = new TransformControls(camera, renderer.domElement);
    transform.setTranslationSnap(0.5);
    transform.setRotationSnap(THREE.MathUtils.degToRad(15));
    transform.addEventListener("dragging-changed", (event) => {
      orbit.enabled = !event.value;
    });
    transform.addEventListener("objectChange", () => {
      if (transform.object?.userData?.id) {
        syncMeshToState(transform.object.userData.id);
      }
    });
    scene.add(transform.getHelper());
    transformRef.current = transform;

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      downPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
      if (dist > 4 || transform.dragging) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const meshes = Array.from(meshMapRef.current.values());
      const hits = raycaster.intersectObjects(meshes, false);

      if (hits.length > 0) {
        const hitId = hits[0].object.userData.id as string;
        setSelectedId(hitId);
      } else {
        setSelectedId(null);
      }
    };

    const dom = renderer.domElement;
    dom.addEventListener("pointerdown", onPointerDown);
    dom.addEventListener("pointerup", onPointerUp);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener("resize", onResize);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      orbit.update();
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", onResize);
      dom.removeEventListener("pointerdown", onPointerDown);
      dom.removeEventListener("pointerup", onPointerUp);
      orbit.dispose();
      transform.dispose();
      renderer.dispose();
      if (dom.parentNode === container) container.removeChild(dom);
    };
  }, []);

  useEffect(() => {
    const transform = transformRef.current;
    if (!transform) return;
    transform.setMode(mode);

    if (selectedId && meshMapRef.current.has(selectedId)) {
      const mesh = meshMapRef.current.get(selectedId)!;
      transform.attach(mesh);
    } else {
      transform.detach();
    }
  }, [selectedId, mode, objects.length]);

  useEffect(() => {
    const camera = cameraRef.current;
    const orbit = orbitRef.current;
    const grids = gridsRef.current;
    if (!camera || !orbit || !grids) return;

    grids.oxz.visible = showAllPlanes || activeView === "3D" || activeView === "Oxz";
    grids.oxy.visible = showAllPlanes || activeView === "Oxy";
    grids.oyz.visible = showAllPlanes || activeView === "Oyz";

    orbit.target.set(0, 0, 0);
    if (activeView === "3D") camera.position.set(8, 7, 9);
    if (activeView === "Oxy") camera.position.set(0, 0, 13);
    if (activeView === "Oxz") camera.position.set(0, 13, 0.01);
    if (activeView === "Oyz") camera.position.set(13, 0, 0);
    camera.lookAt(0, 0, 0);
    orbit.update();
  }, [activeView, showAllPlanes]);

  const spawnShape = (kind: ShapeKind, dropPos?: [number, number, number]) => {
    const scene = sceneRef.current;
    if (!scene) return;

    const preset = SHAPE_PRESETS.find((p) => p.kind === kind)!;
    const id = `${kind}-${Date.now()}`;
    const position: [number, number, number] = dropPos || [0, 0.8, 0];

    const geometry = createGeometry(kind);
    const material = new THREE.MeshStandardMaterial({
      color: preset.color,
      roughness: 0.35,
      metalness: 0.1,
    });

    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.userData = { id };
    scene.add(mesh);
    meshMapRef.current.set(id, mesh);

    const newObj: SceneObjectData = {
      id,
      name: `${preset.label} ${objects.length + 1}`,
      kind,
      color: preset.color,
      position,
      rotation: [0, 0, 0],
      scale: [1, 1, 1],
    };

    setObjects((prev) => [...prev, newObj]);
    setSelectedId(id);
  };

  const handleDropOnCanvas = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const kind = (e.dataTransfer.getData("shapeKind") as ShapeKind) || draggedKind;
    if (!kind || !mountRef.current || !cameraRef.current) return;

    const rect = mountRef.current.getBoundingClientRect();
    const ndc = new THREE.Vector2(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(ndc, cameraRef.current);
    const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    const hitPoint = new THREE.Vector3();
    raycaster.ray.intersectPlane(groundPlane, hitPoint);

    const snapX = Number((Math.round(hitPoint.x * 2) / 2).toFixed(1)) || 0;
    const snapZ = Number((Math.round(hitPoint.z * 2) / 2).toFixed(1)) || 0;

    spawnShape(kind, [snapX, 0.8, snapZ]);
    setDraggedKind(null);
  };

  const deleteSelected = () => {
    if (!selectedId || !sceneRef.current) return;
    const mesh = meshMapRef.current.get(selectedId);
    if (mesh) {
      transformRef.current?.detach();
      sceneRef.current.remove(mesh);
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      meshMapRef.current.delete(selectedId);
    }
    setObjects((prev) => prev.filter((o) => o.id !== selectedId));
    setSelectedId(null);
  };

  const updateColor = (color: string) => {
    if (!selectedId) return;
    const mesh = meshMapRef.current.get(selectedId);
    if (mesh) {
      (mesh.material as THREE.MeshStandardMaterial).color.set(color);
    }
    setObjects((prev) =>
      prev.map((o) => (o.id === selectedId ? { ...o, color } : o))
    );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-3.5rem)] bg-slate-950 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-1.5">
          <span className="text-xs text-slate-400 mr-1">Thao tác trục:</span>
          {(
            [
              { id: "translate", label: "Di chuyển" },
              { id: "rotate", label: "Xoay góc" },
              { id: "scale", label: "Kích thước" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setMode(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                mode === item.id
                  ? "bg-blue-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-400 mr-1">Lớp mặt phẳng:</span>
          {(["3D", "Oxy", "Oxz", "Oyz"] as PlaneView[]).map((view) => (
            <button
              key={view}
              onClick={() => setActiveView(view)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                activeView === view
                  ? "bg-emerald-600 text-white"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {view === "3D" ? "Góc nhìn 3D" : `Mặt ${view}`}
            </button>
          ))}
          <label className="flex items-center gap-1.5 text-xs text-slate-300 ml-2 cursor-pointer">
            <input
              type="checkbox"
              checked={showAllPlanes}
              onChange={(e) => setShowAllPlanes(e.target.checked)}
            />
            Hiện cả 3 lưới
          </label>
        </div>
      </div>

      <div className="grid grid-cols-12 flex-1 min-h-0">
        <aside className="col-span-12 md:col-span-2 bg-slate-900/80 border-r border-slate-800 p-3 space-y-2.5 overflow-y-auto">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Hình mẫu (Kéo thả)
          </div>
          <p className="text-[11px] text-slate-400">
            Kéo hình vào khung 3D hoặc bấm trực tiếp để đặt lên trục.
          </p>
          <div className="space-y-2">
            {SHAPE_PRESETS.map((item) => (
              <div
                key={item.kind}
                draggable
                onDragStart={(e) => {
                  setDraggedKind(item.kind);
                  e.dataTransfer.setData("shapeKind", item.kind);
                }}
                onClick={() => spawnShape(item.kind)}
                className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 cursor-grab active:cursor-grabbing select-none"
              >
                <span
                  className="w-3.5 h-3.5 rounded-sm shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs font-medium">{item.label}</span>
              </div>
            ))}
          </div>
        </aside>

        <div
          className="col-span-12 md:col-span-7 relative min-h-[380px]"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDropOnCanvas}
        >
          <div ref={mountRef} className="w-full h-full" />
          <div className="absolute bottom-3 left-3 bg-slate-900/85 border border-slate-800 px-3 py-2 rounded-lg text-[11px] space-y-1 pointer-events-none">
            <div className="flex gap-3 font-semibold">
              <span className="text-red-400">Trục X (Đỏ)</span>
              <span className="text-green-400">Trục Y (Xanh lá)</span>
              <span className="text-blue-400">Trục Z (Xanh dương)</span>
            </div>
            <div className="text-slate-400">
              Chuột trái: Xoay cảnh • Chuột phải: Trượt • Cuộn: Zoom • Click hình: Hiện trục chỉnh
            </div>
          </div>
        </div>

        <aside className="col-span-12 md:col-span-3 bg-slate-900/80 border-l border-slate-800 p-3 space-y-4 overflow-y-auto">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
              Các hình trên trục ({objects.length})
            </div>
            {objects.length === 0 ? (
              <div className="text-xs text-slate-500 italic">
                Chưa có hình nào. Hãy kéo hình mẫu từ cột trái vào!
              </div>
            ) : (
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {objects.map((obj) => (
                  <button
                    key={obj.id}
                    onClick={() => setSelectedId(obj.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs text-left ${
                      obj.id === selectedId
                        ? "bg-blue-600/30 border border-blue-500 text-white"
                        : "bg-slate-800/70 hover:bg-slate-800 text-slate-300"
                    }`}
                  >
                    <span>{obj.name}</span>
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: obj.color }}
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {selectedObj && (
            <div className="pt-3 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-blue-300">
                  {selectedObj.name}
                </span>
                <button
                  onClick={deleteSelected}
                  className="text-xs px-2 py-1 rounded bg-red-600/20 text-red-400 hover:bg-red-600/30"
                >
                  Xóa hình
                </button>
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">
                  Màu khối
                </label>
                <input
                  type="color"
                  value={selectedObj.color}
                  onChange={(e) => updateColor(e.target.value)}
                  className="w-full h-8 rounded bg-slate-800 border border-slate-700 cursor-pointer"
                />
              </div>

              <div className="bg-slate-800/60 rounded-lg p-2.5 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Tọa độ (X, Y, Z):</span>
                  <span className="font-mono">({selectedObj.position.join(", ")})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Góc xoay (°):</span>
                  <span className="font-mono">({selectedObj.rotation.join("°, ")}°)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Tỉ lệ (X, Y, Z):</span>
                  <span className="font-mono">({selectedObj.scale.join(" × ")})</span>
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
'@
[System.IO.File]::WriteAllText("$PWD\src\features\studio-3d\Studio3DWorkspace.tsx", $workspaceCode, [System.Text.UTF8Encoding]::new($false))

$studioPageCode = @'
import Link from "next/link";
import Studio3DWorkspace from "@/features/studio-3d/Studio3DWorkspace";

export default function Studio3DPage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white">
      <header className="h-14 px-4 border-b border-slate-800 flex items-center justify-between bg-slate-900">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-sm font-bold text-blue-400 hover:underline">
            dangminhnhat.io.vn
          </Link>
          <span className="text-slate-600">/</span>
          <h1 className="text-sm font-semibold">Tạo hình trên hệ trục 3D (Tin học 9)</h1>
        </div>
        <span className="text-xs text-slate-400">Kéo thả • Xoay trục • Mặt phẳng tọa độ</span>
      </header>
      <Studio3DWorkspace />
    </main>
  );
}
'@
[System.IO.File]::WriteAllText("$PWD\src\app\studio-3d\page.tsx", $studioPageCode, [System.Text.UTF8Encoding]::new($false))

$homePageCode = @'
import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6">
      <div className="max-w-xl w-full bg-slate-900 border border-slate-800 rounded-2xl p-8 space-y-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-400">
            dangminhnhat.io.vn
          </span>
          <h1 className="text-2xl font-bold mt-1">
            Cổng học liệu & Công cụ trực quan Tin học
          </h1>
          <p className="text-sm text-slate-400 mt-2">
            Các công cụ tương tác phục vụ giảng dạy và thực hành trực quan trên trình duyệt.
          </p>
        </div>

        <div className="space-y-3">
          <Link
            href="/studio-3d"
            className="block p-4 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 transition"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-base text-blue-300">
                1. Tạo hình trên trục tọa độ 3D
              </h2>
              <span className="text-xs bg-blue-600/20 text-blue-300 px-2.5 py-1 rounded-full">
                Mở công cụ →
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1.5">
              Kéo thả khối hình mẫu vào hệ trục Oxyz, xoay góc trực tiếp, quan sát hình chiếu qua các lớp mặt phẳng Oxy, Oxz, Oyz.
            </p>
          </Link>
        </div>
      </div>
    </main>
  );
}
'@
[System.IO.File]::WriteAllText("$PWD\src\app\page.tsx", $homePageCode, [System.Text.UTF8Encoding]::new($false))

Write-Host "[3/4] Kiem tra cac file da tao..." -ForegroundColor Yellow
Get-ChildItem -Recurse src\features\studio-3d, src\app\studio-3d, src\app\api\health | Select-Object FullName

Write-Host "[4/4] Dang commit va push len GitHub..." -ForegroundColor Yellow
git add .
git commit -m "Nap toan bo code 3D Studio cho dangminhnhat.io.vn"
git push

Write-Host "======================================================" -ForegroundColor Green
Write-Host "  HOAN TAT! Hay F5 lai GitHub va bam Import tren Vercel." -ForegroundColor Green
Write-Host "======================================================" -ForegroundColor Green
