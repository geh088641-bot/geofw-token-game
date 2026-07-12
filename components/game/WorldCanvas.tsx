"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import type { WorldData } from "@/lib/game/types";
import {
  buildWorldScene,
  disposeObject,
  getRenderQuality,
  type BuiltWorld,
} from "./scene";

export type SelectedCell = { x: number; z: number } | null;

export type WorldCanvasHandle = {
  captureScreenshot(): Promise<Blob | null>;
  resetCamera(): void;
};

type WorldCanvasProps = {
  world: WorldData;
  selected: SelectedCell;
  simplified: boolean;
  onCellSelect(cell: Exclude<SelectedCell, null>): void;
  onStatus(message: string): void;
};

type Runtime = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  controls: OrbitControls;
  world: BuiltWorld | null;
  frame: number | null;
  visible: boolean;
};

const INITIAL_CAMERA = new THREE.Vector3(9.5, 11.5, 13.5);

export const WorldCanvas = forwardRef<WorldCanvasHandle, WorldCanvasProps>(
  function WorldCanvas({ world, selected, simplified, onCellSelect, onStatus }, ref) {
    const mountRef = useRef<HTMLDivElement>(null);
    const runtimeRef = useRef<Runtime | null>(null);
    const onCellSelectRef = useRef(onCellSelect);
    const pointerStartRef = useRef<{ x: number; y: number } | null>(null);

    useEffect(() => {
      onCellSelectRef.current = onCellSelect;
    }, [onCellSelect]);

    useImperativeHandle(
      ref,
      () => ({
        captureScreenshot() {
          const runtime = runtimeRef.current;
          if (!runtime) return Promise.resolve(null);
          runtime.renderer.render(runtime.scene, runtime.camera);
          return new Promise((resolve) => {
            runtime.renderer.domElement.toBlob(resolve, "image/png", 0.92);
          });
        },
        resetCamera() {
          const runtime = runtimeRef.current;
          if (!runtime) return;
          runtime.camera.position.copy(INITIAL_CAMERA);
          runtime.controls.target.set(0, 0, 0);
          runtime.controls.update();
        },
      }),
      [],
    );

    useEffect(() => {
      const mount = mountRef.current;
      if (!mount || runtimeRef.current) return;

      let runtime: Runtime | null = null;
      try {
        const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
        const quality = getRenderQuality({
          coarsePointer: coarsePointer || simplified,
          width: window.innerWidth,
          devicePixelRatio: window.devicePixelRatio,
        });
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x07110f);
        scene.fog = new THREE.Fog(0x07110f, 16, 31);

        const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
        camera.position.copy(INITIAL_CAMERA);

        const renderer = new THREE.WebGLRenderer({
          antialias: quality.antialias,
          powerPreference: simplified ? "low-power" : "high-performance",
          preserveDrawingBuffer: true,
        });
        renderer.setPixelRatio(quality.pixelRatio);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.shadowMap.enabled = quality.shadows;
        renderer.shadowMap.type = THREE.PCFShadowMap;
        renderer.domElement.className = "game-canvas";
        renderer.domElement.setAttribute("aria-label", "3D world editor");
        renderer.domElement.style.touchAction = "none";
        mount.appendChild(renderer.domElement);

        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.075;
        controls.minDistance = 7;
        controls.maxDistance = 26;
        controls.maxPolarAngle = Math.PI * 0.48;
        controls.target.set(0, 0, 0);
        controls.update();

        scene.add(new THREE.HemisphereLight(0xcce8df, 0x15201d, 1.65));
        const sun = new THREE.DirectionalLight(0xffe0a1, 2.1);
        sun.position.set(9, 15, 7);
        sun.castShadow = quality.shadows;
        sun.shadow.mapSize.set(simplified ? 512 : 1024, simplified ? 512 : 1024);
        sun.shadow.camera.left = -9;
        sun.shadow.camera.right = 9;
        sun.shadow.camera.top = 9;
        sun.shadow.camera.bottom = -9;
        scene.add(sun);

        const ground = new THREE.Mesh(
          new THREE.CylinderGeometry(8.8, 9.2, 0.7, simplified ? 24 : 48),
          new THREE.MeshStandardMaterial({
            color: 0x14211d,
            roughness: 1,
            metalness: 0,
          }),
        );
        ground.position.y = -0.43;
        ground.receiveShadow = true;
        scene.add(ground);

        runtime = {
          scene,
          camera,
          renderer,
          controls,
          world: null,
          frame: null,
          visible: !document.hidden,
        };
        runtimeRef.current = runtime;

        const resize = () => {
          if (!runtime || !mount.isConnected) return;
          const width = Math.max(1, mount.clientWidth);
          const height = Math.max(1, mount.clientHeight);
          runtime.camera.aspect = width / height;
          runtime.camera.updateProjectionMatrix();
          runtime.renderer.setSize(width, height, false);
        };
        const observer = new ResizeObserver(resize);
        observer.observe(mount);
        resize();

        const animate = () => {
          if (!runtime || !runtime.visible) return;
          runtime.controls.update();
          runtime.renderer.render(runtime.scene, runtime.camera);
          runtime.frame = window.requestAnimationFrame(animate);
        };

        const onVisibility = () => {
          if (!runtime) return;
          runtime.visible = !document.hidden;
          if (!runtime.visible && runtime.frame !== null) {
            window.cancelAnimationFrame(runtime.frame);
            runtime.frame = null;
          } else if (runtime.visible && runtime.frame === null) {
            runtime.frame = window.requestAnimationFrame(animate);
          }
        };
        document.addEventListener("visibilitychange", onVisibility);
        runtime.frame = window.requestAnimationFrame(animate);

        const raycaster = new THREE.Raycaster();
        const pointer = new THREE.Vector2();
        const selectAt = (event: PointerEvent) => {
          if (!runtime?.world) return;
          const start = pointerStartRef.current;
          if (!start || Math.hypot(event.clientX - start.x, event.clientY - start.y) > 8) {
            return;
          }
          const rect = runtime.renderer.domElement.getBoundingClientRect();
          pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
          pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
          raycaster.setFromCamera(pointer, runtime.camera);
          const hits = raycaster.intersectObjects(runtime.world.interactables, false);
          const cell = hits.find((hit) => hit.object.userData.cell)?.object.userData.cell as
            | { x: number; z: number }
            | undefined;
          if (cell) onCellSelectRef.current(cell);
        };
        renderer.domElement.addEventListener("pointerup", selectAt);

        return () => {
          document.removeEventListener("visibilitychange", onVisibility);
          renderer.domElement.removeEventListener("pointerup", selectAt);
          observer.disconnect();
          const pendingFrame = runtime?.frame;
          if (pendingFrame !== null && pendingFrame !== undefined) {
            window.cancelAnimationFrame(pendingFrame);
          }
          if (runtime?.world) {
            runtime.scene.remove(runtime.world.group);
            disposeObject(runtime.world.group);
          }
          controls.dispose();
          disposeObject(ground);
          renderer.dispose();
          renderer.forceContextLoss();
          renderer.domElement.remove();
          runtimeRef.current = null;
        };
      } catch {
        onStatus("WebGL unavailable · 当前设备无法启动 3D");
        runtimeRef.current = null;
        return;
      }
    }, [onStatus, simplified]);

    useEffect(() => {
      const runtime = runtimeRef.current;
      if (!runtime) return;
      if (runtime.world) {
        runtime.scene.remove(runtime.world.group);
        disposeObject(runtime.world.group);
      }
      runtime.world = buildWorldScene(world, selected, simplified);
      runtime.scene.add(runtime.world.group);
    }, [selected, simplified, world]);

    const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
      pointerStartRef.current = { x: event.clientX, y: event.clientY };
    };

    return (
      <div
        ref={mountRef}
        className="game-canvas-host"
        onPointerDown={handlePointerDown}
        role="application"
        aria-label="Tiny world building canvas"
      />
    );
  },
);
