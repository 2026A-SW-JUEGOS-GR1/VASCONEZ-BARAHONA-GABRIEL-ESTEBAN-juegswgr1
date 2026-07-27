"use client";

// Imports
import { useEffect, useRef, useState } from "react";
import { Scene } from "@babylonjs/core/scene";
import { Engine } from "@babylonjs/core/Engines/engine";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { Camera } from "@babylonjs/core/Cameras/camera";
import { HavokPlugin } from "@babylonjs/core/Physics/v2/Plugins/havokPlugin";
import HavokPhysics from "@babylonjs/havok";

import "@babylonjs/core/Collisions/collisionCoordinator";
import "@babylonjs/core/Culling/ray";
import "@babylonjs/core/Materials/Textures/cubeTexture";
import "@babylonjs/core/Loading/loadingScreen";
import "@babylonjs/core/Loading/Plugins/babylonFileLoader";
import "@babylonjs/core/Cameras/universalCamera";
import "@babylonjs/core/Cameras/arcRotateCamera";
import "@babylonjs/core/Cameras/Inputs/arcRotateCameraPointersInput";
import "@babylonjs/core/Cameras/Inputs/arcRotateCameraKeyboardMoveInput";
import "@babylonjs/core/Cameras/Inputs/arcRotateCameraMouseWheelInput";
import "@babylonjs/core/Meshes/groundMesh";
import "@babylonjs/core/Materials/imageProcessingConfiguration";
import "@babylonjs/core/Materials/PBR/pbrMaterial";
import "@babylonjs/core/Materials/standardMaterial";
import "@babylonjs/core/XR/features/WebXRDepthSensing";
import "@babylonjs/core/Rendering/depthRendererSceneComponent";
import "@babylonjs/core/Rendering/prePassRendererSceneComponent";
import "@babylonjs/core/Materials/Textures/Loaders/envTextureLoader";
import "@babylonjs/core/Physics";
import "@babylonjs/materials/sky";

import { _applyScriptsForObject, scriptsMap } from "@/scripts";
import { LoadAssetContainerFromSerializedScene } from "@babylonjs/core/Loading/Plugins/babylonFileLoader";

// Componente Principal
export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const [needsPermission, setNeedsPermission] = useState(false);
  const [cameraIndex, setCameraIndex] = useState(0);
  const [camarasDisponibles, setCamarasDisponibles] = useState<Camera[]>([]);

  useEffect(() => {
    if (
      typeof (DeviceOrientationEvent as any) !== "undefined" &&
      typeof (DeviceOrientationEvent as any).requestPermission === "function"
    ) {
      setNeedsPermission(true);
    }
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;

    let isMounted = true;

    const engine = new Engine(canvasRef.current, true, {
      stencil: true,
      antialias: true,
      audioEngine: true,
      adaptToDeviceRatio: true,
      disableWebGL2Support: false,
      useHighPrecisionFloats: true,
      powerPreference: "high-performance",
      failIfMajorPerformanceCaveat: false,
    });

    engine.enableOfflineSupport = false;

    const scene = new Scene(engine);
    sceneRef.current = scene;

    handleLoad(engine, scene, () => isMounted);

    let listener: () => void;
    window.addEventListener(
      "resize",
      (listener = () => {
        engine.resize();
      }),
    );

    return () => {
      isMounted = false;
      scene.dispose();
      engine.dispose();
      window.removeEventListener("resize", listener);
    };
  }, []);

  const requestSensorPermissions = async () => {
    try {
      if (
        typeof (DeviceOrientationEvent as any).requestPermission === "function"
      ) {
        const permissionState = await (
          DeviceOrientationEvent as any
        ).requestPermission();
        if (permissionState === "granted") {
          setNeedsPermission(false);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  async function handleLoad(
    engine: Engine,
    scene: Scene,
    getIsMounted: () => boolean,
  ) {
    const havok = await HavokPhysics();

    if (!getIsMounted() || scene.isDisposed) return;

    scene.enablePhysics(new Vector3(0, -981, 0), new HavokPlugin(true, havok));
    scene.collisionsEnabled = true;

    try {
      const response = await fetch("/scene/example.babylon");
      const serializedScene = await response.json();

      delete serializedScene.environmentTexture;
      delete serializedScene.lights;
      delete serializedScene.shadowGenerators;

      const container = LoadAssetContainerFromSerializedScene(
        scene,
        serializedScene,
        "/scene/",
      );

      container.addAllToScene();

      const fallbackLight = new HemisphericLight(
        "fallbackLight",
        new Vector3(0, 1, 0),
        scene,
      );
      fallbackLight.intensity = 0.9;
      fallbackLight.diffuse = Color3.White();
      fallbackLight.groundColor = new Color3(0.2, 0.2, 0.2);

      _applyScriptsForObject(scene, scene, scriptsMap, "/scene/");
      scene.transformNodes.forEach((transformNode) => {
        _applyScriptsForObject(scene, transformNode, scriptsMap, "/scene/");
      });
      scene.meshes.forEach((mesh) => {
        _applyScriptsForObject(scene, mesh, scriptsMap, "/scene/");
      });
      scene.cameras.forEach((camera) => {
        _applyScriptsForObject(scene, camera, scriptsMap, "/scene/");
      });
    } catch (error) {
      if (getIsMounted()) console.error(error);
      return;
    }

    if (!getIsMounted() || scene.isDisposed) return;

    engine.runRenderLoop(() => {
      if (getIsMounted() && !scene.isDisposed) {
        scene.render();
      }
    });

    scene.onAfterRenderObservable.addOnce(() => {
      if (!getIsMounted() || scene.isDisposed) return;

      const camarasValidas = scene.cameras.filter(
        (cam) =>
          !cam.name.toLowerCase().includes("default") &&
          !cam.name.toLowerCase().includes("editor") &&
          !(
            cam.name === "camera" && scene.getCameraByName("camaraSeguimiento")
          ),
      );

      const camarasFinales = camarasValidas.slice(0, 5);
      scene.cameras.forEach((cam) => cam.detachControl());

      if (camarasFinales.length > 0) {
        scene.activeCamera = camarasFinales[0];
        if (canvasRef.current) {
          scene.activeCamera.attachControl(canvasRef.current, true);
        }
      }

      setCamarasDisponibles(camarasFinales);
    });
  }

  // Controles Interfaz
  const cambiarCamara = (index: number) => {
    const scene = sceneRef.current;
    if (scene && camarasDisponibles.length > index) {
      if (document.pointerLockElement) {
        document.exitPointerLock();
      }

      scene.cameras.forEach((cam) => cam.detachControl());

      scene.activeCamera = camarasDisponibles[index];
      if (canvasRef.current) {
        scene.activeCamera.attachControl(canvasRef.current, true);
      }
      setCameraIndex(index);
    }
  };

  const getTipoCamara = (cam: Camera) => {
    const cls = cam.getClassName();
    if (cls.includes("ArcRotate")) return "ArcRotateCamera";
    if (cls.includes("Follow") || cam.name === "camaraSeguimiento")
      return "FollowCamera";
    if (cam.cameraRigMode === Camera.RIG_MODE_STEREOSCOPIC_ANAGLYPH)
      return "StereoscopicCamera";

    const inputs = (cam as any).inputs?.attached;
    if (inputs && inputs.deviceOrientation) return "DeviceOrientationCamera";

    const name = cam.name.toLowerCase();
    if (name.includes("device") || name.includes("giroscopio"))
      return "DeviceOrientationCamera";

    return "FreeCamera";
  };

  // Render
  return (
    <main className="flex w-screen h-screen flex-col items-center justify-between relative bg-slate-900">
      {needsPermission && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <button
            onClick={requestSensorPermissions}
            className="px-8 py-4 text-white bg-indigo-600 rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.5)] hover:bg-indigo-500 font-bold text-xl transition-all hover:scale-105"
          >
            Habilitar Giroscopio
          </button>
        </div>
      )}

      <div className="absolute top-6 left-6 z-40 bg-slate-900/70 backdrop-blur-md p-5 rounded-2xl shadow-2xl border border-slate-700/50 flex flex-col gap-3 min-w-[280px]">
        <h1 className="text-white font-black text-xl text-center tracking-wide border-b border-slate-700 pb-3 mb-2">
          Control de Cámaras
        </h1>

        <div className="flex flex-col gap-2">
          {camarasDisponibles.map((cam, i) => (
            <button
              key={i}
              onClick={() => cambiarCamara(i)}
              className={`px-4 py-3 rounded-xl font-semibold text-sm transition-all duration-300 flex justify-between items-center ${
                cameraIndex === i
                  ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 translate-x-2"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white"
              }`}
            >
              <span>Cámara {i + 1}</span>
              <span
                className={`text-[10px] px-2 py-1 rounded-md tracking-wider ${cameraIndex === i ? "bg-indigo-800/80 text-white" : "bg-slate-900 text-slate-400"}`}
              >
                {getTipoCamara(cam)}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-5 pt-4 border-t border-slate-700/50 text-xs text-slate-400 text-center font-medium leading-relaxed">
          <p className="text-slate-500 mb-1 uppercase tracking-wider text-[10px]">
            Desarrollado por
          </p>
          <p className="text-slate-300">
            Eddy Castro, David Valencia y Gabriel Vasconez
          </p>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        className="w-full h-full outline-none select-none cursor-crosshair"
      />
    </main>
  );
}
