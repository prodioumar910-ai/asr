import { useCallback, useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { AlertCircle, Loader2, RotateCcw, RotateCw, ZoomIn, ZoomOut } from 'lucide-react';
import { VehicleListing } from '../config/asrConfig';

export type CameraPresetId = 'three-quarter' | 'side' | 'rear' | 'top';

export interface ThreeVehicleCanvasProps {
  vehicle: VehicleListing;
  nextVehicleUrl?: string;
  mode?: 'showcase' | 'detail';
  onVehicleClick?: () => void;
}

const CAMERA_PRESET_FACTORS: Record<
  CameraPresetId,
  { label: string; dir: [number, number, number] }
> = {
  'three-quarter': { label: '3/4 Avant', dir: [0.68, 0.3, 0.72] },
  side: { label: 'Profil', dir: [1.0, 0.2, 0.08] },
  rear: { label: 'Arrière', dir: [-0.68, 0.3, -0.72] },
  top: { label: 'Surplomb', dir: [0.45, 0.85, 0.52] },
};

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    if (!dbg) return false;
    const renderer = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(renderer);
  } catch {
    return true;
  }
}

function createRadialContactTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 256, 30, 256, 256, 248);
    grad.addColorStop(0, 'rgba(6, 58, 155, 0.3)');
    grad.addColorStop(0.45, 'rgba(14, 36, 72, 0.16)');
    grad.addColorStop(0.75, 'rgba(7, 91, 255, 0.05)');
    grad.addColorStop(1, 'rgba(7, 91, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function disposeMaterial(mat: THREE.Material) {
  const record = mat as unknown as Record<string, unknown>;
  const textureKeys = [
    'map',
    'normalMap',
    'roughnessMap',
    'metalnessMap',
    'aoMap',
    'emissiveMap',
    'alphaMap',
    'bumpMap',
    'clearcoatMap',
    'clearcoatNormalMap',
    'clearcoatRoughnessMap',
    'specularMap',
    'sheenColorMap',
    'sheenRoughnessMap',
    'transmissionMap',
    'thicknessMap',
  ];
  for (const key of textureKeys) {
    const val = record[key];
    if (val && val instanceof THREE.Texture) {
      val.dispose();
    }
  }
  mat.dispose();
}

function disposeObject3D(obj: THREE.Object3D) {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => disposeMaterial(m));
    }
  });
}

function frameAndCenterModel(
  model: THREE.Group,
  envTexture: THREE.Texture,
  cameraFovDeg: number
): {
  framedDistance: number;
  targetCenter: THREE.Vector3;
} {
  model.updateMatrixWorld(true);
  const initialBox = new THREE.Box3().setFromObject(model);
  const initialSize = new THREE.Vector3();
  initialBox.getSize(initialSize);

  // Orient horizontally along Z axis if model arrived rotated 90 deg along X
  if (initialSize.x > initialSize.z * 1.15) {
    model.rotation.y = Math.PI / 2;
    model.updateMatrixWorld(true);
  }

  const orientedBox = new THREE.Box3().setFromObject(model);
  const orientedSize = new THREE.Vector3();
  orientedBox.getSize(orientedSize);

  // Normalize onto the circular 3.35-radius showroom platform
  const maxDim = Math.max(orientedSize.x, orientedSize.y, orientedSize.z, 0.001);
  const targetSpan = 4.95;
  const scaleFactor = targetSpan / maxDim;
  model.scale.multiplyScalar(scaleFactor);
  model.updateMatrixWorld(true);

  const scaledBox = new THREE.Box3().setFromObject(model);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);

  // Center XZ on platform origin and seat tires cleanly at y = 0.015
  model.position.x -= scaledCenter.x;
  model.position.z -= scaledCenter.z;
  model.position.y -= scaledBox.min.y - 0.015;
  model.updateMatrixWorld(true);

  const finalBox = new THREE.Box3().setFromObject(model);
  const finalCenter = new THREE.Vector3();
  const sphere = new THREE.Sphere();
  finalBox.getCenter(finalCenter);
  finalBox.getBoundingSphere(sphere);

  // Enhance materials for bright studio PBR reflections (prevents dark/black metals)
  model.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh) return;

    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    let hasTransparentGlass = false;

    mats.forEach((mat) => {
      if (!mat) return;
      if (mat.transparent && mat.opacity < 0.85) {
        hasTransparentGlass = true;
      }
      if ('envMap' in mat) {
        const stdMat = mat as THREE.MeshStandardMaterial;
        stdMat.envMap = envTexture;
        stdMat.envMapIntensity = 1.45;
        stdMat.needsUpdate = true;
      }
    });

    mesh.castShadow = !hasTransparentGlass;
    mesh.receiveShadow = true;
  });

  const fovRad = THREE.MathUtils.degToRad(cameraFovDeg);
  const framedDistance = THREE.MathUtils.clamp(
    (sphere.radius / Math.sin(fovRad * 0.5)) * 1.52,
    7.8,
    12.2
  );

  return {
    framedDistance,
    targetCenter: new THREE.Vector3(0, Math.max(0.55, finalCenter.y * 0.88), 0),
  };
}

export function ThreeVehicleCanvas({
  vehicle,
  nextVehicleUrl,
  mode = 'showcase',
  onVehicleClick,
}: ThreeVehicleCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const onVehicleClickRef = useRef(onVehicleClick);
  onVehicleClickRef.current = onVehicleClick;

  const [webglFailed, setWebglFailed] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState<number | null>(0);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);
  const [hoveringVehicle, setHoveringVehicle] = useState(false);
  const [activePreset, setActivePreset] = useState<CameraPresetId>('three-quarter');

  const stageRef = useRef<{
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    controls: OrbitControls;
    envTexture: THREE.Texture;
    vehicleHolder: THREE.Group;
    activeVehicle: THREE.Group | null;
    framedDistance: number;
    targetCenter: THREE.Vector3;
    transitionProgress: number;
    targetCamPos: THREE.Vector3 | null;
    targetDistance: number | null;
  } | null>(null);

  const computePresetPosition = useCallback(
    (presetId: CameraPresetId, dist: number, target: THREE.Vector3) => {
      const dir = new THREE.Vector3(...CAMERA_PRESET_FACTORS[presetId].dir).normalize();
      return target.clone().add(dir.multiplyScalar(dist));
    },
    []
  );

  const handleZoomStep = useCallback((factor: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const offset = stage.camera.position.clone().sub(stage.controls.target);
    const currentDist = offset.length();
    const minD = stage.controls.minDistance || 3.8;
    const maxD = stage.controls.maxDistance || 14;
    stage.targetDistance = THREE.MathUtils.clamp(currentDist * factor, minD, maxD);
    stage.targetCamPos = null;
  }, []);

  const handleSelectCameraPreset = useCallback(
    (presetId: CameraPresetId) => {
      const stage = stageRef.current;
      if (!stage) return;
      stage.targetCamPos = computePresetPosition(
        presetId,
        stage.framedDistance,
        stage.controls.target
      );
      stage.targetDistance = null;
      setActivePreset(presetId);
    },
    [computePresetPosition]
  );

  const handleResetCamera = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.vehicleHolder.rotation.y = 0;
    stage.controls.target.copy(stage.targetCenter);
    stage.targetCamPos = computePresetPosition(
      'three-quarter',
      stage.framedDistance,
      stage.targetCenter
    );
    stage.targetDistance = null;
    setActivePreset('three-quarter');
  }, [computePresetPosition]);

  // Initialize Three.js Studio Scene once per mount
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const initialW = container.clientWidth || 720;
    const initialH = container.clientHeight || 500;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSoftwareGl ? 1 : 2));
    renderer.setSize(initialW, initialH);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = mode === 'detail' ? 'none' : 'pan-y';

    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();

    // Bright studio environment map for metallic automotive paint & glass reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    const envTexture = envTarget.texture;
    scene.environment = envTexture;
    scene.environmentIntensity = 1.25;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(34, initialW / initialH, 0.1, 120);
    const defaultTarget = new THREE.Vector3(0, 0.72, 0);
    const defaultDistance = 10.6;
    const initialDir = new THREE.Vector3(
      ...CAMERA_PRESET_FACTORS['three-quarter'].dir
    ).normalize();
    camera.position.copy(defaultTarget.clone().add(initialDir.multiplyScalar(defaultDistance)));

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableZoom = true;
    controls.zoomSpeed = 0.85;
    controls.minDistance = defaultDistance * 0.42;
    controls.maxDistance = defaultDistance * 1.45;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minPolarAngle = Math.PI * 0.14;
    controls.maxPolarAngle = Math.PI * 0.475; // Never go below the showroom floor
    controls.rotateSpeed = 0.75;
    controls.autoRotate = false;

    let isUserInteracting = false;
    const onControlStart = () => {
      isUserInteracting = true;
      if (stageRef.current) {
        stageRef.current.targetCamPos = null;
        stageRef.current.targetDistance = null;
      }
    };
    const onControlEnd = () => {
      isUserInteracting = false;
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('end', onControlEnd);

    // Luxury White & Blue Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xdceeff, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf4, 2.35);
    keyLight.position.set(6, 9.5, 6);
    keyLight.castShadow = !isSoftwareGl;
    if (!isSoftwareGl) {
      keyLight.shadow.mapSize.set(2048, 2048);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 26;
      const d = 4.6;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0004;
      keyLight.shadow.radius = 3;
    }
    scene.add(keyLight);

    const fillRimLight = new THREE.DirectionalLight(0x8bc8ff, 1.35);
    fillRimLight.position.set(-6.5, 4.8, -5.5);
    scene.add(fillRimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const studioSoftbox = new THREE.RectAreaLight(0xffffff, 2.4, 8.5, 3.0);
      studioSoftbox.position.set(0, 5.6, 0.8);
      studioSoftbox.lookAt(0, 0.7, 0);
      scene.add(studioSoftbox);
    }

    // Subtle Illuminated Circular Showroom Platform & Reflective Floor
    const platformGroup = new THREE.Group();
    scene.add(platformGroup);

    const contactTex = createRadialContactTexture();
    const contactPlaneGeo = new THREE.PlaneGeometry(7.2, 7.2);
    const contactPlaneMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
    });
    const contactPlane = new THREE.Mesh(contactPlaneGeo, contactPlaneMat);
    contactPlane.rotation.x = -Math.PI / 2;
    contactPlane.position.y = 0.012;
    platformGroup.add(contactPlane);

    // Real soft shadow receiver directly on the platform
    const shadowCatcherGeo = new THREE.CircleGeometry(3.3, 64);
    const shadowCatcherMat = new THREE.ShadowMaterial({ opacity: 0.24 });
    const shadowCatcher = new THREE.Mesh(shadowCatcherGeo, shadowCatcherMat);
    shadowCatcher.rotation.x = -Math.PI / 2;
    shadowCatcher.position.y = 0.014;
    shadowCatcher.receiveShadow = true;
    platformGroup.add(shadowCatcher);

    const discGeo = new THREE.CylinderGeometry(3.32, 3.46, 0.09, 72);
    const discMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f8fc,
      metalness: 0.22,
      roughness: 0.14,
      clearcoat: 0.95,
      clearcoatRoughness: 0.08,
      transparent: true,
      opacity: 0.88,
      envMap: envTexture,
      envMapIntensity: 1.35,
    });
    const discMesh = new THREE.Mesh(discGeo, discMat);
    discMesh.position.y = -0.045;
    discMesh.receiveShadow = true;
    platformGroup.add(discMesh);

    const bezelGeo = new THREE.TorusGeometry(3.34, 0.018, 12, 88);
    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0xc8d0da,
      metalness: 0.9,
      roughness: 0.18,
      envMap: envTexture,
    });
    const bezel = new THREE.Mesh(bezelGeo, bezelMat);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.y = 0.002;
    platformGroup.add(bezel);

    const glowRingGeo = new THREE.RingGeometry(3.18, 3.23, 88);
    const glowRingMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#075BFF'),
      transparent: true,
      opacity: 0.52,
      side: THREE.DoubleSide,
    });
    const glowRing = new THREE.Mesh(glowRingGeo, glowRingMat);
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.y = 0.006;
    platformGroup.add(glowRing);

    const vehicleHolder = new THREE.Group();
    scene.add(vehicleHolder);

    stageRef.current = {
      scene,
      camera,
      controls,
      envTexture,
      vehicleHolder,
      activeVehicle: null,
      framedDistance: defaultDistance,
      targetCenter: defaultTarget,
      transitionProgress: 1,
      targetCamPos: null,
      targetDistance: null,
    };

    // Raycaster to detect click directly on the 3D vehicle vs drag rotation
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const getHitVehicle = (clientX: number, clientY: number): boolean => {
      const stage = stageRef.current;
      if (!stage || !stage.activeVehicle) return false;
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return false;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObject(stage.activeVehicle, true);
      return hits.length > 0;
    };

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!onVehicleClickRef.current) return;
      setHoveringVehicle(getHitVehicle(e.clientX, e.clientY));
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!onVehicleClickRef.current) return;
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist < 6 && getHitVehicle(e.clientX, e.clientY)) {
        onVehicleClickRef.current();
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    let rafId = 0;

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);

      const stage = stageRef.current;
      if (stage) {
        if (!isUserInteracting && !prefersReducedMotion && stage.activeVehicle) {
          stage.vehicleHolder.rotation.y += dt * 0.18;
        }

        stage.transitionProgress = THREE.MathUtils.damp(
          stage.transitionProgress,
          1,
          7,
          dt
        );
        const s = 0.92 + 0.08 * stage.transitionProgress;
        stage.vehicleHolder.scale.set(s, s, s);

        if (stage.targetCamPos) {
          stage.camera.position.lerp(stage.targetCamPos, 1 - Math.exp(-dt * 6.5));
          if (stage.camera.position.distanceTo(stage.targetCamPos) < 0.04) {
            stage.targetCamPos = null;
          }
        } else if (stage.targetDistance !== null) {
          const dir = stage.camera.position
            .clone()
            .sub(stage.controls.target)
            .normalize();
          const curDist = stage.camera.position.distanceTo(stage.controls.target);
          const nextDist = THREE.MathUtils.damp(curDist, stage.targetDistance, 7, dt);
          stage.camera.position.copy(
            stage.controls.target.clone().add(dir.multiplyScalar(nextDist))
          );
          if (Math.abs(nextDist - stage.targetDistance) < 0.02) {
            stage.targetDistance = null;
          }
        }
      }

      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('end', onControlEnd);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      if (stageRef.current?.activeVehicle) {
        disposeObject3D(stageRef.current.activeVehicle);
      }
      disposeObject3D(platformGroup);
      contactTex.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
      stageRef.current = null;
    };
  }, []);

  // Load ONLY the active GLB file via GLTFLoader, dispose previous model, and warm cache for next model
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    let cancelled = false;
    const loader = new GLTFLoader();

    setLoadError(null);
    setLoadingProgress(0);

    loader.load(
      vehicle.modelUrl,
      (gltf) => {
        if (cancelled || !stageRef.current) {
          disposeObject3D(gltf.scene);
          return;
        }

        const modelRoot = gltf.scene;
        const { framedDistance, targetCenter } = frameAndCenterModel(
          modelRoot,
          stageRef.current.envTexture,
          stageRef.current.camera.fov
        );

        if (stageRef.current.activeVehicle) {
          stageRef.current.vehicleHolder.remove(stageRef.current.activeVehicle);
          disposeObject3D(stageRef.current.activeVehicle);
        }

        stageRef.current.vehicleHolder.rotation.y = 0;
        stageRef.current.vehicleHolder.add(modelRoot);
        stageRef.current.activeVehicle = modelRoot;
        stageRef.current.transitionProgress = 0;
        stageRef.current.framedDistance = framedDistance;
        stageRef.current.targetCenter.copy(targetCenter);
        stageRef.current.controls.target.copy(targetCenter);
        stageRef.current.controls.minDistance = framedDistance * 0.42;
        stageRef.current.controls.maxDistance = framedDistance * 1.45;
        stageRef.current.targetCamPos = computePresetPosition(
          'three-quarter',
          framedDistance,
          targetCenter
        );
        stageRef.current.targetDistance = null;

        setActivePreset('three-quarter');
        setLoadingProgress(null);

        // Preload ONLY the next likely GLB into HTTP cache (never into GPU memory)
        if (nextVehicleUrl && nextVehicleUrl !== vehicle.modelUrl) {
          fetch(nextVehicleUrl, { priority: 'low' as RequestPriority }).catch(() => {
            // Ignore speculative prefetch network errors
          });
        }
      },
      (xhr) => {
        if (cancelled) return;
        if (xhr.lengthComputable && xhr.total > 0) {
          setLoadingProgress(Math.min(99, Math.round((xhr.loaded / xhr.total) * 100)));
        }
      },
      () => {
        if (cancelled) return;
        setLoadingProgress(null);
        setLoadError('Impossible de charger le modèle 3D sélectionné.');
      }
    );

    return () => {
      cancelled = true;
    };
  }, [vehicle.modelUrl, nextVehicleUrl, retryToken, computePresetPosition]);

  if (webglFailed) {
    return (
      <div className="w-full h-[400px] sm:h-[470px] lg:h-[550px] flex flex-col items-center justify-center bg-white/80 backdrop-blur-md border border-[#DCEEFF] p-8 text-center">
        <AlertCircle
          className="w-8 h-8 text-[#075BFF] mb-3"
          strokeWidth={1.5}
          aria-hidden="true"
        />
        <p className="font-heading text-sm font-semibold tracking-[0.12em] uppercase text-[#18212B]">
          WebGL requis pour le showroom 3D
        </p>
        <p className="mt-2 font-sans-body text-xs text-[#18212B]/70 max-w-md">
          Veuillez activer l&apos;accélération matérielle dans votre navigateur pour
          visualiser les modèles 3D ASR.
        </p>
      </div>
    );
  }

  return (
    <div
      className={`relative w-full select-none ${
        mode === 'detail'
          ? 'h-[400px] sm:h-[480px] lg:h-[560px]'
          : 'h-[400px] sm:h-[470px] lg:h-[560px]'
      }`}
    >
      <div
        ref={mountRef}
        data-active-model={vehicle.id}
        data-model-loaded={loadingProgress === null && !loadError ? 'true' : 'false'}
        aria-label={`Modèle 3D interactif : ${vehicle.categoryLabel}`}
        className={`w-full h-full ${
          hoveringVehicle && onVehicleClick
            ? 'cursor-pointer'
            : 'cursor-grab active:cursor-grabbing'
        }`}
      />

      {/* GLB Loading Progress Indicator */}
      {loadingProgress !== null && !loadError && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-white/35 backdrop-blur-[2px]">
          <div className="flex flex-col items-center gap-2 px-6 py-4 bg-white/90 border border-[#DCEEFF] shadow-sm">
            <div className="flex items-center gap-2.5 text-[#063A9B]">
              <Loader2 className="w-4 h-4 animate-spin text-[#075BFF]" aria-hidden="true" />
              <span className="font-tech text-xs font-semibold tracking-[0.18em] uppercase">
                Chargement du modèle 3D {loadingProgress > 0 ? `· ${loadingProgress}%` : ''}
              </span>
            </div>
            <div className="w-44 h-[2px] bg-[#DCEEFF] overflow-hidden">
              <div
                className="h-full bg-[#075BFF] transition-all duration-200"
                style={{ width: `${Math.max(8, loadingProgress)}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* GLB Loading Error Overlay with Retry */}
      {loadError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/85 backdrop-blur-md border border-[#DCEEFF] p-6 text-center z-20">
          <AlertCircle className="w-7 h-7 text-[#075BFF] mb-2" aria-hidden="true" />
          <p className="font-heading text-xs font-semibold tracking-[0.14em] uppercase text-[#18212B]">
            {loadError}
          </p>
          <button
            type="button"
            onClick={() => setRetryToken((n) => n + 1)}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-[#075BFF] hover:bg-[#063A9B] text-white font-heading text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>RÉESSAYER</span>
          </button>
        </div>
      )}

      {/* Zoom & Camera Reset Controls */}
      <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
        <button
          type="button"
          onClick={() => handleZoomStep(0.84)}
          aria-label="Zoomer sur le véhicule"
          title="Zoomer"
          className="w-9 h-9 flex items-center justify-center bg-white/85 backdrop-blur-sm border border-[#DCEEFF] hover:border-[#075BFF] text-[#18212B] hover:text-[#075BFF] transition-colors cursor-pointer"
        >
          <ZoomIn className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => handleZoomStep(1.18)}
          aria-label="Dézoomer le véhicule"
          title="Dézoomer"
          className="w-9 h-9 flex items-center justify-center bg-white/85 backdrop-blur-sm border border-[#DCEEFF] hover:border-[#075BFF] text-[#18212B] hover:text-[#075BFF] transition-colors cursor-pointer"
        >
          <ZoomOut className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleResetCamera}
          aria-label="Réinitialiser la caméra"
          title="Réinitialiser la vue"
          className="w-9 h-9 flex items-center justify-center bg-white/85 backdrop-blur-sm border border-[#DCEEFF] hover:border-[#075BFF] text-[#18212B] hover:text-[#075BFF] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Camera Viewing Angle Presets (Detail Mode) */}
      {mode === 'detail' && (
        <div
          aria-label="Angles de caméra"
          className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex flex-wrap items-center justify-center gap-1.5 bg-white/85 backdrop-blur-md border border-[#DCEEFF] px-2.5 py-1.5 max-w-[95%]"
        >
          {(Object.keys(CAMERA_PRESET_FACTORS) as CameraPresetId[]).map((presetKey) => {
            const isActive = presetKey === activePreset;
            return (
              <button
                key={presetKey}
                type="button"
                onClick={() => handleSelectCameraPreset(presetKey)}
                className={`px-3 py-1 font-tech text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#075BFF] text-white'
                    : 'text-[#063A9B] hover:bg-[#DCEEFF]/50'
                }`}
              >
                {CAMERA_PRESET_FACTORS[presetKey].label}
              </button>
            );
          })}
        </div>
      )}

      {/* Minimal Interaction Hint in Showcase Mode */}
      {mode === 'showcase' && (
        <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-2 text-[#063A9B]/75 whitespace-nowrap">
          <RotateCw className="w-3.5 h-3.5 text-[#075BFF]" aria-hidden="true" />
          <span className="font-tech text-[11px] font-semibold tracking-[0.16em] uppercase">
            Glisser pour pivoter · Molette pour zoomer · Cliquer pour explorer
          </span>
        </div>
      )}
    </div>
  );
}
