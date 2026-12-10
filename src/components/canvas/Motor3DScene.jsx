import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';
import { Eye, Flame, Tag, Box } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore.js';
import { useMotorStore } from '../../store/useMotorStore.js';

const CAMERA_PRESETS = {
  overview: { pos: [0.4, 3.6, 9.2], target: [0.2, 0.0, 0] },
  starter: { pos: [-3.35, 0.95, 5.95], target: [-3.35, -0.22, 0] },
  terminal: { pos: [0.2, 2.75, 3.0], target: [0.45, 1.25, 0] },
  rotor: { pos: [1.35, 1.15, 3.65], target: [0.85, 0.05, 0] }
};

/**
 * Creates a thick-walled slotted silicon-steel stator lamination stack using ExtrudeGeometry
 */
function createSlottedStatorGeometry(outerR = 1.24, innerR = 0.86, slots = 24, depth = 1.75, cutaway = true) {
  const shape = new THREE.Shape();
  const startAngle = cutaway ? Math.PI * 0.42 : 0;
  const endAngle = cutaway ? Math.PI * 1.82 : Math.PI * 2;
  const segs = 96;

  // Outer arc
  for (let i = 0; i <= segs; i++) {
    const a = startAngle + (i / segs) * (endAngle - startAngle);
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }

  // Inner slotted profile (24 teeth/slots)
  for (let i = segs; i >= 0; i--) {
    const a = startAngle + (i / segs) * (endAngle - startAngle);
    const slotPhase = ((a / (Math.PI * 2)) * slots) % 1;
    const inSlot = slotPhase > 0.25 && slotPhase < 0.72;
    const r = inSlot ? innerR + 0.17 : innerR;
    shape.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2
  });
  geo.translate(0, 0, -depth / 2);
  geo.rotateY(Math.PI / 2);
  return geo;
}

/**
 * Museum/CAD-Grade 3D Three.js Motor & Star-Delta Simulator
 * - Slotted Silicon-Steel Stator Core (ExtrudeGeometry) + 24 3D Axial Copper Windings & End-Turns
 * - Live Current Flow Particles inside BOTH External Cables AND Inner Stator Windings
 * - 4-Pole Rotating Magnetic Field (RMF) Dipole Flux Loops sweeping at true synchronous speed Ns
 * - Skewed 14-Bar Squirrel-Cage Rotor with Copper End-Rings, Cast Fan Vanes & Slip Glow
 */
export default function Motor3DScene({
  motorKw = 37,
  startMethod = 'star_delta',
  loadProfile = 'constant_torque',
  currentStage = 'Ready (Stopped)',
  currentRpm = 0,
  syncRpm = 1500,
  currentMultiple = 0,
  currentInstantA = 0,
  threePhaseCurrents = { iA: 0, iB: 0, iC: 0 },
  singlePhaseLoss = false,
  thermalCapacityPct = 0,
  windingTempC = 40.0,
  isBreakerTripped = false,
  manualBreakerOpen = false,
  breakerA = 80,
  simSpeed = 1,
  isLight = false
}) {
  const mountRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);

  const [cutawayOpen, setCutawayOpen] = useState(true);
  const [thermalHeatmap, setThermalHeatmap] = useState(false);
  const [showHudTags, setShowHudTags] = useState(true);
  const [activePreset, setActivePreset] = useState('overview');
  const [webglError, setWebglError] = useState(false);

  const gridFreqHz = useLabStore((s) => s.gridFreqHz) || 50;
  const stateRef = useRef({});
  stateRef.current = {
    motorKw,
    startMethod,
    loadProfile,
    currentStage,
    currentRpm,
    syncRpm,
    currentMultiple,
    currentInstantA,
    threePhaseCurrents,
    singlePhaseLoss,
    thermalCapacityPct,
    windingTempC,
    isBreakerTripped,
    manualBreakerOpen,
    breakerA,
    simSpeed,
    gridFreqHz,
    isLight,
    cutawayOpen,
    thermalHeatmap,
    showHudTags
  };

  const applyCameraPreset = (presetKey) => {
    const p = CAMERA_PRESETS[presetKey] || CAMERA_PRESETS.overview;
    setActivePreset(presetKey);
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(...p.pos);
      controlsRef.current.target.set(...p.target);
      controlsRef.current.update();
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'default' });
    } catch {
      setWebglError(true);
      return;
    }

    const initW = Math.max(320, container.clientWidth || 640);
    const initH = Math.max(240, container.clientHeight || 320);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const labelRenderer = new CSS2DRenderer();
    labelRenderer.setSize(initW, initH);
    labelRenderer.domElement.style.position = 'absolute';
    labelRenderer.domElement.style.top = '0px';
    labelRenderer.domElement.style.left = '0px';
    labelRenderer.domElement.style.pointerEvents = 'none';
    container.appendChild(labelRenderer.domElement);

    const makeHudTag = (text, accent = '#38bdf8') => {
      const el = document.createElement('div');
      el.textContent = text;
      el.style.padding = '2px 6px';
      el.style.borderRadius = '5px';
      el.style.fontSize = '10px';
      el.style.fontWeight = '700';
      el.style.fontFamily = 'ui-monospace, SFMono-Regular, Menlo, monospace';
      el.style.color = '#f8fafc';
      el.style.background = 'rgba(15, 23, 42, 0.82)';
      el.style.border = `1px solid ${accent}`;
      el.style.whiteSpace = 'nowrap';
      el.style.boxShadow = '0 2px 6px rgba(0,0,0,0.45)';
      return new CSS2DObject(el);
    };

    const handleContextLost = (e) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(stateRef.current.isLight ? 0xe2e8f0 : 0x0b1120);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();

    const camera = new THREE.PerspectiveCamera(38, initW / initH, 0.1, 100);
    camera.position.set(...CAMERA_PRESETS.overview.pos);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 2.4;
    controls.maxDistance = 16;
    controls.maxPolarAngle = Math.PI * 0.94;
    controls.target.set(...CAMERA_PRESETS.overview.target);
    controls.update();
    controlsRef.current = controls;

    scene.add(new THREE.HemisphereLight(0xe0f2fe, 0x334155, 0.95));
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 2.2);
    keyLight.position.set(5, 9, 6);
    keyLight.castShadow = true;
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.4);
    rimLight.position.set(-6, 5, -5);
    scene.add(rimLight);

    const floorMat = new THREE.MeshStandardMaterial({ color: isLight ? 0xcbd5e1 : 0x111827, metalness: 0.2, roughness: 0.75, transparent: true, opacity: 0.85 });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.14, 5.8), floorMat);
    floor.position.set(0.2, -1.68, 0);
    scene.add(floor);

    const gridHelper = new THREE.GridHelper(13.2, 26, 0x3b82f6, isLight ? 0x94a3b8 : 0x1e293b);
    gridHelper.position.set(0.2, -1.6, 0);
    scene.add(gridHelper);

    const phaseColors = [0xef4444, 0xf59e0b, 0x3b82f6]; // L1 Red, L2 Amber, L3 Blue
    const xCols = [-0.8, 0, 0.8];
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.88, roughness: 0.22 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.9, roughness: 0.18 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.9, roughness: 0.2 });

    // =========================================================================
    // 1. LEFT: INDUSTRIAL MCC STARTER PANEL + INTERNAL WIRING + PILOT DEVICES
    // =========================================================================
    const starterGroup = new THREE.Group();
    starterGroup.position.set(-3.35, -0.05, 0);
    scene.add(starterGroup);

    // Flanged sheet-metal MCC enclosure + recessed galvanized mounting pan
    const cabinetShellMat = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.45, roughness: 0.48 });
    const cabinetBack = new THREE.Mesh(new THREE.BoxGeometry(3.26, 2.82, 0.14), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.35, roughness: 0.6 }));
    cabinetBack.position.set(0, 0.02, -0.26);
    starterGroup.add(cabinetBack);

    // Side/Top/Bottom enclosure walls & bottom brass gland plate
    [[-1.63, 0.02, 0.08, 2.82], [1.63, 0.02, 0.08, 2.82]].forEach(([wx, wy, ww, wh]) => {
      const wall = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, 0.42), cabinetShellMat);
      wall.position.set(wx, wy, -0.1);
      starterGroup.add(wall);
    });
    const topWall = new THREE.Mesh(new THREE.BoxGeometry(3.34, 0.08, 0.42), cabinetShellMat);
    topWall.position.set(0, 1.43, -0.1);
    starterGroup.add(topWall);
    const glandPlate = new THREE.Mesh(new THREE.BoxGeometry(3.34, 0.1, 0.44), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.35 }));
    glandPlate.position.set(0, -1.36, -0.08);
    starterGroup.add(glandPlate);

    // Slotted DIN rails (upper & lower)
    [0.72, -0.45].forEach((ry) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.14, 0.06), steelMat);
      rail.position.set(-0.08, ry, -0.17);
      starterGroup.add(rail);
    });

    // MCC Floor Plinth (anchors cabinet to y=-1.60 floor) + Incoming Supply Feeder
    [-1.25, 1.25].forEach((px) => {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.42), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.5 }));
      plinth.position.set(px, -1.49, -0.08);
      starterGroup.add(plinth);
    });
    const inConduit = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.45, 14), steelMat);
    inConduit.position.set(-1.15, 1.68, -0.06);
    starterGroup.add(inConduit);
    [-0.12, 0, 0.12].forEach((dx, idx) => {
      const inWire = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.35 + idx * 0.1, 8), new THREE.MeshStandardMaterial({ color: phaseColors[idx] }));
      inWire.position.set(-1.15 + dx, 1.38 - idx * 0.05, -0.06);
      starterGroup.add(inWire);
    });

    // Bottom X1 Terminal Block (6 numbered DIN terminals + Green-Yellow PE block + end clamps) & Internal PE Earth Bar
    const x1Strip = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.16, 0.14), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45 }));
    x1Strip.position.set(0.1, -1.16, -0.06);
    starterGroup.add(x1Strip);
    [-1, 0, 1].forEach((pOff) => {
      const blk = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.18), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4 }));
      blk.position.set(0.35 + pOff * 0.48, -1.16, 0.02);
      starterGroup.add(blk);
    });
    const peDinBlock = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, 0.18), new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.4 }));
    peDinBlock.position.set(-0.62, -1.16, 0.02);
    starterGroup.add(peDinBlock);
    const peEarthBar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.07, 0.08), copperMat);
    peEarthBar.position.set(-0.98, -1.28, 0.04);
    starterGroup.add(peEarthBar);

    // Slotted PVC Panel Wiring Ducts (Horizontal & Vertical Trunking)
    const ductMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.15 });
    const hDuctTop = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.14, 0.14), ductMat);
    hDuctTop.position.set(-0.15, 0.02, -0.1);
    starterGroup.add(hDuctTop);
    const hDuctBot = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.14, 0.14), ductMat);
    hDuctBot.position.set(-0.15, -0.98, -0.1);
    starterGroup.add(hDuctBot);
    const vDuctMid = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.95, 0.14), ductMat);
    vDuctMid.position.set(-0.46, -0.1, -0.1);
    starterGroup.add(vDuctMid);
    xCols.forEach((x) => {
      const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.16, 12), brassMat);
      gland.position.set(x * 0.6 + 0.35, -1.44, 0.05);
      starterGroup.add(gland);
      const retGland = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.16, 12), brassMat);
      retGland.position.set(x * 0.6 + 0.35, -1.44, -0.1);
      starterGroup.add(retGland);
    });

    // Side-flange Pilot Lamps (L1/L2/L3) + Start / Stop / E-Stop Pushbuttons with Bezels & Legend Plates
    const pilotLampMats = phaseColors.map((col, idx) => {
      const bezel = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.03, 14), steelMat);
      bezel.rotation.x = Math.PI / 2;
      bezel.position.set(1.42, 1.12 - idx * 0.2, 0.05);
      starterGroup.add(bezel);
      const lMat = new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.9 });
      const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.08, 14), lMat);
      lamp.rotation.x = Math.PI / 2;
      lamp.position.set(1.42, 1.12 - idx * 0.2, 0.08);
      starterGroup.add(lamp);
      return lMat;
    });
    const pbStartBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 16), steelMat);
    pbStartBezel.rotation.x = Math.PI / 2;
    pbStartBezel.position.set(1.42, 0.35, 0.05);
    starterGroup.add(pbStartBezel);
    const pbStart = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 16), new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.35 }));
    pbStart.rotation.x = Math.PI / 2;
    pbStart.position.set(1.42, 0.35, 0.08);
    starterGroup.add(pbStart);
    const pbStopBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 16), steelMat);
    pbStopBezel.rotation.x = Math.PI / 2;
    pbStopBezel.position.set(1.42, 0.12, 0.05);
    starterGroup.add(pbStopBezel);
    const pbStop = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.08, 16), new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xef4444, emissiveIntensity: 0.25 }));
    pbStop.rotation.x = Math.PI / 2;
    pbStop.position.set(1.42, 0.12, 0.08);
    starterGroup.add(pbStop);
    const eStopCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.03, 16), new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.4 }));
    eStopCollar.rotation.x = Math.PI / 2;
    eStopCollar.position.set(1.42, -0.18, 0.06);
    starterGroup.add(eStopCollar);
    const eStopBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.06, 0.09, 16), new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.3 }));
    eStopBtn.rotation.x = Math.PI / 2;
    eStopBtn.position.set(1.42, -0.18, 0.1);
    starterGroup.add(eStopBtn);

    // Engraved Legend Strip on Side Flange
    const legCanvas = document.createElement('canvas');
    legCanvas.width = 64;
    legCanvas.height = 256;
    const legCtx = legCanvas.getContext('2d');
    if (legCtx) {
      legCtx.fillStyle = '#0f172a';
      legCtx.fillRect(0, 0, 64, 256);
      legCtx.fillStyle = '#e2e8f0';
      legCtx.font = 'bold 14px monospace';
      ['L1', 'L2', 'L3', 'RUN', 'STP', 'EMG'].forEach((t, idx) => {
        legCtx.fillText(t, 12, 26 + idx * 40);
      });
    }
    const legTex = new THREE.CanvasTexture(legCanvas);
    legTex.colorSpace = THREE.SRGBColorSpace;
    const legendPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 1.55), new THREE.MeshBasicMaterial({ map: legTex }));
    legendPlate.position.set(1.22, 0.48, 0.04);
    starterGroup.add(legendPlate);

    // 3-Phase Overhead Copper Busbars + Clear Polycarbonate Safety Shroud + Tap Clamps
    phaseColors.forEach((col, i) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.06, 0.055), new THREE.MeshStandardMaterial({ color: col, metalness: 0.72, roughness: 0.22 }));
      bar.position.set(-0.1, 1.24 - i * 0.1, -0.06);
      starterGroup.add(bar);
      const tapClamp = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), brassMat);
      tapClamp.position.set(-1.02 + (i - 1) * 0.22, 1.24 - i * 0.1, -0.04);
      starterGroup.add(tapClamp);
    });
    const busShroud = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.36, 0.12),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.24, roughness: 0.15, metalness: 0.1 })
    );
    busShroud.position.set(-0.1, 1.14, -0.01);
    starterGroup.add(busShroud);

    // 1-Pole Control Circuit MCB (Q2) next to Q1
    const q2Body = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.46, 0.22), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 }));
    q2Body.position.set(-0.56, 0.56, -0.05);
    starterGroup.add(q2Body);
    const q2Toggle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.1), new THREE.MeshStandardMaterial({ color: 0x38bdf8 }));
    q2Toggle.position.set(-0.56, 0.6, 0.08);
    starterGroup.add(q2Toggle);

    // OEM Molded-Case Q1 Breaker (3-Pole Lugs, Phase Barriers, Escutcheon & Handle)
    const breakerBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.68, 0.26), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.28 }));
    breakerBody.position.set(-1.02, 0.56, -0.04);
    starterGroup.add(breakerBody);
    const q1Escutcheon = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.04), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5 }));
    q1Escutcheon.position.set(-1.02, 0.56, 0.1);
    starterGroup.add(q1Escutcheon);
    [-0.22, 0, 0.22].forEach((lx) => {
      const topLug = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.09, 10), brassMat);
      topLug.position.set(-1.02 + lx, 0.92, -0.02);
      starterGroup.add(topLug);
      const botLug = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.09, 10), brassMat);
      botLug.position.set(-1.02 + lx, 0.2, -0.02);
      starterGroup.add(botLug);
    });
    [-0.11, 0.11].forEach((bx) => {
      const barrier = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.14, 0.18), new THREE.MeshStandardMaterial({ color: 0x475569 }));
      barrier.position.set(-1.02 + bx, 0.92, 0.02);
      starterGroup.add(barrier);
    });
    const breakerLeverMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
    const breakerLever = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.12, 0.18), breakerLeverMat);
    breakerLever.position.set(-1.02, 0.62, 0.15);
    starterGroup.add(breakerLever);
    const q1Tag = makeHudTag('Q1', '#f59e0b');
    q1Tag.position.set(-0.18, -0.22, 0.22);
    breakerBody.add(q1Tag);

    // Reusable OEM 3-Pole Contactor Helper
    const createContactor3D = (parent, cx, cy, accentHex) => {
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.62, 0.26), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.38, metalness: 0.25 }));
      body.position.set(cx, cy, -0.04);
      parent.add(body);
      [-0.22, 0, 0.22].forEach((lx) => {
        const tLug = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.08, 10), brassMat);
        tLug.position.set(cx + lx, cy + 0.33, -0.02);
        parent.add(tLug);
        const bLug = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.08, 10), brassMat);
        bLug.position.set(cx + lx, cy - 0.33, -0.02);
        parent.add(bLug);
        const vent = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.03), new THREE.MeshStandardMaterial({ color: 0x334155 }));
        vent.position.set(cx + lx, cy + 0.18, 0.09);
        parent.add(vent);
      });
      const plunger = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.15, 0.14), new THREE.MeshStandardMaterial({ color: accentHex, emissive: accentHex, emissiveIntensity: 0.45 }));
      plunger.position.set(cx, cy - 0.02, 0.12);
      parent.add(plunger);
      const beaconMat = new THREE.MeshStandardMaterial({ color: accentHex, emissive: accentHex, emissiveIntensity: 0.1 });
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), beaconMat);
      beacon.position.set(cx + 0.28, cy + 0.2, 0.12);
      parent.add(beacon);
      return { plunger, beaconMat };
    };

    const yDeltaSub = new THREE.Group();
    starterGroup.add(yDeltaSub);
    const { plunger: km1Plunger, beaconMat: km1BeaconMat } = createContactor3D(yDeltaSub, 0.35, 0.62, 0xef4444);
    // F1 OLR (0.58 x In) directly coupled below KM1 in Star-Delta
    const ydOlrBody = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.24, 0.22), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42 }));
    ydOlrBody.position.set(0.35, 0.16, -0.04);
    yDeltaSub.add(ydOlrBody);
    const ydOlrLed = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.04), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.45 }));
    ydOlrLed.position.set(0.35, 0.18, 0.08);
    yDeltaSub.add(ydOlrLed);
    // Star-Delta Timer Relay (KT1) mounted beside KM1
    const kt1Body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.46, 0.22), new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45 }));
    kt1Body.position.set(0.95, 0.58, -0.04);
    yDeltaSub.add(kt1Body);
    const kt1Led = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 8), new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.8 }));
    kt1Led.position.set(0.95, 0.7, 0.08);
    yDeltaSub.add(kt1Led);

    const { plunger: km2Plunger, beaconMat: km2BeaconMat } = createContactor3D(yDeltaSub, -0.3, -0.48, 0x10b981);
    const { plunger: km3Plunger, beaconMat: km3BeaconMat } = createContactor3D(yDeltaSub, 0.75, -0.48, 0x06b6d4);

    const km1Tag = makeHudTag('KM1 Main', '#ef4444');
    km1Tag.position.set(0.35, 0.68, 0.22);
    yDeltaSub.add(km1Tag);
    const km2Tag = makeHudTag('KM2 (Δ)', '#10b981');
    km2Tag.position.set(-0.3, -0.58, 0.22);
    yDeltaSub.add(km2Tag);
    const km3Tag = makeHudTag('KM3 (Y)', '#06b6d4');
    km3Tag.position.set(0.75, -0.58, 0.22);
    yDeltaSub.add(km3Tag);
    const yDeltaModeTag = makeHudTag('STAR-DELTA READY', '#38bdf8');
    yDeltaModeTag.position.set(-0.98, -0.48, 0.16);
    yDeltaSub.add(yDeltaModeTag);

    const starBridgeParticles = [0, 0.25, 0.5, 0.75].map((off) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
      m.position.set(0.75, -0.1, 0.12);
      yDeltaSub.add(m);
      return { mesh: m, offset: off };
    });

    const deltaBusParticles = [-0.22, 0, 0.22].map((dx, i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 8), new THREE.MeshBasicMaterial({ color: 0x34d399 }));
      m.position.set(-0.3 + dx, 0.08, 0.1);
      yDeltaSub.add(m);
      return { mesh: m, dx, offset: i / 3 };
    });

    const starNeutralBridgeMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.88, roughness: 0.2, emissive: 0x06b6d4, emissiveIntensity: 0.2 });
    const starNeutralBridge = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.09, 0.14), starNeutralBridgeMat);
    starNeutralBridge.position.set(0.75, -0.1, 0.02);
    yDeltaSub.add(starNeutralBridge);

    const deltaBusMat = new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.8, roughness: 0.25, emissive: 0x10b981, emissiveIntensity: 0.2 });
    [-0.22, 0, 0.22].forEach((dx) => {
      const dBar = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.07), deltaBusMat);
      dBar.position.set(-0.3 + dx, 0.08, 0.02);
      yDeltaSub.add(dBar);
    });

    // DOL Contactor + Detailed F1 OLR Sub-assembly
    const dolSub = new THREE.Group();
    starterGroup.add(dolSub);
    const { plunger: dolPlunger, beaconMat: dolBeaconMat } = createContactor3D(dolSub, 0.25, 0.56, 0xef4444);
    const dolOlrBody = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.48, 0.24), new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42 }));
    dolOlrBody.position.set(0.25, -0.04, -0.04);
    dolSub.add(dolOlrBody);
    const olrDial = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 14), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.6 }));
    olrDial.rotation.x = Math.PI / 2;
    olrDial.position.set(0.02, -0.02, 0.09);
    dolSub.add(olrDial);
    const olrThermalBarMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.5 });
    const olrThermalBar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.04), olrThermalBarMat);
    olrThermalBar.position.set(0.36, 0.04, 0.09);
    dolSub.add(olrThermalBar);
    const olrTestBtn = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.05), new THREE.MeshStandardMaterial({ color: 0x3b82f6 }));
    olrTestBtn.position.set(0.28, -0.14, 0.09);
    dolSub.add(olrTestBtn);
    const olrRstBtn = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.08, 0.05), new THREE.MeshStandardMaterial({ color: 0x10b981 }));
    olrRstBtn.position.set(0.45, -0.14, 0.09);
    dolSub.add(olrRstBtn);
    // 3 Rigid Copper Pin-Prong Couplers (KM1 -> F1 OLR) + Bottom F1 OLR Brass Screw Lugs
    [-0.22, 0, 0.22].forEach((lx) => {
      const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.18, 8), copperMat);
      prong.position.set(0.25 + lx, 0.22, -0.02);
      dolSub.add(prong);
      const olrBotLug = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.08, 10), brassMat);
      olrBotLug.position.set(0.25 + lx, -0.31, -0.02);
      dolSub.add(olrBotLug);
    });
    const dolTag = makeHudTag('KM1 + F1 OLR', '#38bdf8');
    dolTag.position.set(0.25, -0.02, 0.22);
    dolSub.add(dolTag);

    // Live CanvasTexture LCD for Soft Starter & VFD
    const lcdCanvas = document.createElement('canvas');
    lcdCanvas.width = 256;
    lcdCanvas.height = 128;
    const lcdCtx = lcdCanvas.getContext('2d');
    const lcdTex = new THREE.CanvasTexture(lcdCanvas);
    lcdTex.colorSpace = THREE.SRGBColorSpace;
    const updateDriveLcd = (title, line1, line2, accent = '#38bdf8') => {
      if (!lcdCtx) return;
      lcdCtx.fillStyle = '#05080f';
      lcdCtx.fillRect(0, 0, 256, 128);
      lcdCtx.strokeStyle = accent;
      lcdCtx.lineWidth = 4;
      lcdCtx.strokeRect(4, 4, 248, 120);
      lcdCtx.fillStyle = '#94a3b8';
      lcdCtx.font = 'bold 18px monospace';
      lcdCtx.fillText(title, 16, 30);
      lcdCtx.fillStyle = accent;
      lcdCtx.font = 'bold 34px monospace';
      lcdCtx.fillText(line1, 16, 72);
      lcdCtx.fillStyle = '#10b981';
      lcdCtx.font = 'bold 20px monospace';
      lcdCtx.fillText(line2, 16, 106);
      lcdTex.needsUpdate = true;
    };
    updateDriveLcd('SOFT STARTER', '100% V', '0 A • 0 RPM', '#f59e0b');

    // 3D Soft Starter Sub-assembly (SCR Thyristor Heatsink + Live LCD + Firing LEDs)
    const softStarterSub = new THREE.Group();
    starterGroup.add(softStarterSub);
    const ssChassis = new THREE.Mesh(new THREE.BoxGeometry(1.32, 1.36, 0.36), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.55, roughness: 0.35 }));
    ssChassis.position.set(0.35, -0.02, 0.0);
    softStarterSub.add(ssChassis);
    for (let hf = -0.48; hf <= 0.48; hf += 0.16) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.28, 0.12), steelMat);
      fin.position.set(0.35 + hf, -0.02, -0.2);
      softStarterSub.add(fin);
    }
    const ssScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.48), new THREE.MeshBasicMaterial({ map: lcdTex }));
    ssScreen.position.set(0.35, 0.3, 0.19);
    softStarterSub.add(ssScreen);
    const scrLedMats = [-0.28, 0, 0.28].map((dx) => {
      const lMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0xf59e0b, emissiveIntensity: 0.2 });
      const led = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 10), lMat);
      led.position.set(0.35 + dx, -0.14, 0.2);
      softStarterSub.add(led);
      return lMat;
    });
    const ssBypassMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.1 });
    const ssBypassLed = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 0.05), ssBypassMat);
    ssBypassLed.position.set(0.35, -0.45, 0.2);
    softStarterSub.add(ssBypassLed);
    const ssTag = makeHudTag('Soft Starter (SCR)', '#f59e0b');
    ssTag.position.set(0.35, -0.84, 0.2);
    softStarterSub.add(ssTag);

    // 3D VFD Inverter Sub-assembly (Finned Heatsink + DC Bus Caps + Live LCD)
    const vfdSub = new THREE.Group();
    starterGroup.add(vfdSub);
    const vfdChassis = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.44, 0.4), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.35 }));
    vfdChassis.position.set(0.35, -0.02, 0.0);
    vfdSub.add(vfdChassis);
    for (let hf = -0.52; hf <= 0.52; hf += 0.14) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.38, 0.14), steelMat);
      fin.position.set(0.35 + hf, -0.02, -0.22);
      vfdSub.add(fin);
    }
    [-0.22, 0.22].forEach((cx) => {
      const dcCap = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.38, 16), new THREE.MeshStandardMaterial({ color: 0x3b82f6, metalness: 0.6, roughness: 0.3 }));
      dcCap.position.set(0.35 + cx, -0.42, 0.18);
      vfdSub.add(dcCap);
    });
    const vfdScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.48), new THREE.MeshBasicMaterial({ map: lcdTex }));
    vfdScreen.position.set(0.35, 0.32, 0.21);
    vfdSub.add(vfdScreen);
    const vfdTag = makeHudTag('VFD (PWM V/f)', '#a78bfa');
    vfdTag.position.set(0.35, -0.86, 0.2);
    vfdSub.add(vfdTag);

    // Shared Busbar -> Q1 Drops + Topology-Specific Internal Power Wiring
    const dolWiringGroup = new THREE.Group();
    starterGroup.add(dolWiringGroup);
    const driveWiringGroup = new THREE.Group();
    starterGroup.add(driveWiringGroup);
    const ydWiringGroup = new THREE.Group();
    yDeltaSub.add(ydWiringGroup);

    const internalWireMats = [];
    const stdParticles = [];
    const driveParticles = [];
    const ydParticles = [];

    const addInternalWire = (parentGroup, curve, phaseIdx, branch = 'main', particleList = stdParticles, radius = 0.03) => {
      const wMat = new THREE.MeshStandardMaterial({ color: phaseColors[phaseIdx], roughness: 0.38, metalness: 0.25 });
      internalWireMats.push({ mat: wMat, phaseIdx });
      parentGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, radius, 8, false), wMat));
      for (let k = 0; k < 2; k++) {
        const pMesh = new THREE.Mesh(new THREE.SphereGeometry(0.038, 6, 6), new THREE.MeshBasicMaterial({ color: 0xfef08a }));
        parentGroup.add(pMesh);
        particleList.push({ mesh: pMesh, curve, phaseIdx, branch, offset: k * 0.5 });
      }
    };

    [-1, 0, 1].forEach((pOffset, idx) => {
      const dx = pOffset * 0.22;
      // 1. Shared Busbars -> Q1 Top Lugs
      addInternalWire(starterGroup, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.02 + dx, 1.24 - idx * 0.1, -0.04),
        new THREE.Vector3(-1.02 + dx, 1.05, -0.02),
        new THREE.Vector3(-1.02 + dx, 0.92, -0.02)
      ]), idx, 'shared', stdParticles, 0.032);

      // 2a. DOL Orthogonal 90° Panel Wiring (Q1 -> Duct -> KM1+OLR -> X1 -> Glands)
      addInternalWire(dolWiringGroup, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.02 + dx, 0.2, -0.02),
        new THREE.Vector3(-1.02 + dx, 0.04, -0.06),
        new THREE.Vector3(-0.46, 0.04, -0.06),
        new THREE.Vector3(-0.46, 0.94, -0.06),
        new THREE.Vector3(0.25 + dx, 0.94, -0.04),
        new THREE.Vector3(0.25 + dx, 0.89, -0.02)
      ]), idx, 'dol', stdParticles);
      addInternalWire(dolWiringGroup, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.25 + dx, -0.31, -0.02),
        new THREE.Vector3(0.25 + dx, -0.98, -0.06),
        new THREE.Vector3(0.35 + pOffset * 0.48, -0.98, -0.06),
        new THREE.Vector3(0.35 + pOffset * 0.48, -1.16, 0.02),
        new THREE.Vector3(0.35 + pOffset * 0.48, -1.36, 0.05)
      ]), idx, 'dol', stdParticles);

      // 2b. Soft Starter / VFD Orthogonal Wiring (Q1 -> Duct -> Top Lugs y=0.68, Bottom Lugs y=-0.74 -> X1 -> Glands)
      addInternalWire(driveWiringGroup, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.02 + dx, 0.2, -0.02),
        new THREE.Vector3(-1.02 + dx, 0.04, -0.06),
        new THREE.Vector3(-0.46, 0.04, -0.06),
        new THREE.Vector3(-0.46, 0.84, -0.06),
        new THREE.Vector3(0.35 + dx, 0.84, -0.04),
        new THREE.Vector3(0.35 + dx, 0.68, -0.02)
      ]), idx, 'drive', driveParticles);
      addInternalWire(driveWiringGroup, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.35 + dx, -0.74, -0.02),
        new THREE.Vector3(0.35 + dx, -0.98, -0.06),
        new THREE.Vector3(0.35 + pOffset * 0.48, -0.98, -0.06),
        new THREE.Vector3(0.35 + pOffset * 0.48, -1.16, 0.02),
        new THREE.Vector3(0.35 + pOffset * 0.48, -1.36, 0.05)
      ]), idx, 'drive', driveParticles);

      // 3. True IEC 60947-4-1 Star-Delta Internal Wiring
      // Q1 -> KM1 Top (Main)
      addInternalWire(ydWiringGroup, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.02 + dx, 0.2, -0.02),
        new THREE.Vector3(-0.45 + pOffset * 0.1, 0.72, 0.03),
        new THREE.Vector3(0.35 + dx, 0.95, -0.02)
      ]), idx, 'km1', ydParticles, 0.028);
      // Q1 -> KM2 Top (Delta 400V Feeder)
      addInternalWire(ydWiringGroup, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.02 + dx, 0.2, -0.02),
        new THREE.Vector3(-0.78 + pOffset * 0.08, -0.05, 0.04),
        new THREE.Vector3(-0.3 + dx, -0.15, -0.02)
      ]), idx, 'km2', ydParticles, 0.028);
      // KM1 + F1 OLR Bottom -> X1 -> Main Glands (U1, V1, W1)
      addInternalWire(ydWiringGroup, new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.35 + dx, 0.04, -0.02),
        new THREE.Vector3(0.35 + pOffset * 0.48, -1.16, 0.02),
        new THREE.Vector3(0.35 + pOffset * 0.48, -1.36, 0.05)
      ]), idx, 'km1', ydParticles, 0.028);
      // KM2 Bottom <-> KM3 Bottom (Star/Delta Winding Return Bus)
      addInternalWire(ydWiringGroup, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.3 + dx, -0.81, -0.02),
        new THREE.Vector3(0.22 + pOffset * 0.12, -0.96, 0.03),
        new THREE.Vector3(0.75 + dx, -0.81, -0.02)
      ]), idx, 'km3', ydParticles, 0.025);
      // KM2 Bottom -> X1 -> Return Glands (W2, U2, V2)
      addInternalWire(ydWiringGroup, new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.3 + dx, -0.81, -0.02),
        new THREE.Vector3(0.35 + pOffset * 0.48, -1.16, -0.08),
        new THREE.Vector3(0.35 + pOffset * 0.48, -1.36, -0.1)
      ]), idx, 'km2', ydParticles, 0.025);
    });

    // 60ms Open-Transition Arc-Chute Flash inside yDeltaSub
    const deadTimeArcMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0 });
    const deadTimeArc = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 12), deadTimeArcMat);
    deadTimeArc.position.set(0.75, -0.35, 0.26);
    yDeltaSub.add(deadTimeArc);

    // =========================================================================
    // 2. GALVANIZED CABLE TRAY + PE EARTH WIRE + GLAND-ALIGNED MOTOR FEEDERS
    // =========================================================================
    const trayMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.75, roughness: 0.38 });
    const cableTray = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.05, 0.85), trayMat);
    cableTray.position.set(-1.9, -1.58, 0);
    scene.add(cableTray);
    [-0.41, 0.41].forEach((tz) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.1, 0.04), trayMat);
      rail.position.set(-1.9, -1.53, tz);
      scene.add(rail);
    });

    // Green-Yellow Protective Earth (PE) Conductor (Internal MCC PE Bar -> Cable Tray -> Motor Frame Stud)
    const peCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-4.33, -1.33, 0.04),
      new THREE.Vector3(-3.97, -1.52, 0.34),
      new THREE.Vector3(-1.2, -1.54, 0.38),
      new THREE.Vector3(0.0, -1.48, 0.82),
      new THREE.Vector3(0.65, -1.32, 0.86)
    ]);
    scene.add(new THREE.Mesh(
      new THREE.TubeGeometry(peCurve, 24, 0.032, 8, false),
      new THREE.MeshStandardMaterial({ color: 0x22c55e, emissive: 0x84cc16, emissiveIntensity: 0.15, roughness: 0.4 })
    ));

    const mainCableMats = [];
    const mainCurves = xCols.map((x, idx) => {
      const zGland = (idx - 1) * 0.26;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-3.0 + x * 0.6, -1.52, 0.05),
        new THREE.Vector3(-1.55, -1.53, 0.15 + zGland * 0.5),
        new THREE.Vector3(-1.08, -1.35, 0.12 + zGland * 0.7),
        new THREE.Vector3(-1.05, 0.75, zGland),
        new THREE.Vector3(-0.55, 1.42, zGland),
        new THREE.Vector3(-0.07, 1.43, zGland)
      ]);
      const cMat = new THREE.MeshStandardMaterial({ color: phaseColors[idx], roughness: 0.4, metalness: 0.2 });
      mainCableMats.push(cMat);
      scene.add(new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.045, 10, false),
        cMat
      ));
      return curve;
    });

    const returnMeshes = [];
    const returnCableMats = [];
    const returnCurves = xCols.map((x, idx) => {
      const zGland = (idx - 1) * 0.26 - 0.12;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.07, 1.29, zGland),
        new THREE.Vector3(-0.55, 1.29, zGland),
        new THREE.Vector3(-0.96, 0.6, zGland - 0.08),
        new THREE.Vector3(-1.02, -1.35, -0.18 + zGland * 0.6),
        new THREE.Vector3(-1.5, -1.53, -0.18 + zGland * 0.5),
        new THREE.Vector3(-3.0 + x * 0.6, -1.52, -0.1)
      ]);
      const rMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.4, metalness: 0.2 });
      returnCableMats.push(rMat);
      const m = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 36, 0.04, 10, false),
        rMat
      );
      scene.add(m);
      returnMeshes.push(m);
      return curve;
    });

    // =========================================================================
    // 3. MUSEUM-GRADE 3D TEFC MOTOR: SLOTTED STATOR + AXIAL INNER WINDINGS + 4-POLE RMF
    // =========================================================================
    const motorGroup = new THREE.Group();
    motorGroup.position.set(0.85, 0.05, 0);
    scene.add(motorGroup);

    const ral5010Mat = new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      metalness: 0.35,
      roughness: 0.42,
      side: THREE.DoubleSide
    });

    const fullHousing = new THREE.Mesh(new THREE.CylinderGeometry(1.32, 1.32, 2.25, 44, 1, false), ral5010Mat);
    fullHousing.rotation.z = Math.PI / 2;
    motorGroup.add(fullHousing);

    const cutawayHousing = new THREE.Mesh(
      new THREE.CylinderGeometry(1.32, 1.32, 2.25, 44, 1, true, Math.PI * 0.42, Math.PI * 1.4),
      ral5010Mat
    );
    cutawayHousing.rotation.z = Math.PI / 2;
    motorGroup.add(cutawayHousing);

    // Laminated Slotted Silicon-Steel Stator Core (24 Slots)
    const siliconSteelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.78, roughness: 0.35 });
    const statorCoreCut = new THREE.Mesh(createSlottedStatorGeometry(1.24, 0.86, 24, 1.72, true), siliconSteelMat);
    motorGroup.add(statorCoreCut);

    const deBell = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.3, 0.28, 32), ral5010Mat);
    deBell.rotation.z = Math.PI / 2;
    deBell.position.x = 1.24;
    motorGroup.add(deBell);

    const fanCowl = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.15, 0.48, 32, 1, true), ral5010Mat);
    fanCowl.rotation.z = Math.PI / 2;
    fanCowl.position.x = -1.34;
    motorGroup.add(fanCowl);
    const fanBackCap = new THREE.Mesh(new THREE.CircleGeometry(1.15, 28), new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.7, side: THREE.DoubleSide }));
    fanBackCap.rotation.y = Math.PI / 2;
    fanBackCap.position.x = -1.58;
    motorGroup.add(fanBackCap);

    for (let f = -0.92; f <= 0.92; f += 0.22) {
      const fin = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.032, 8, 40, Math.PI * 1.42), ral5010Mat);
      fin.rotation.y = Math.PI / 2;
      fin.rotation.z = Math.PI * 0.42;
      fin.position.x = f;
      motorGroup.add(fin);
    }
    [-0.75, 0.75].forEach((zOff) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.16, 0.36), ral5010Mat);
      foot.position.set(0, -1.36, zOff);
      motorGroup.add(foot);
      [-0.7, 0.7].forEach((ax) => {
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.14, 8), steelMat);
        bolt.position.set(ax, -1.25, zOff);
        motorGroup.add(bolt);
      });
    });
    // Steel Channel Foundation Skid (y=-1.52, anchoring motor + load to floor)
    const skidBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, 2.2), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.6, roughness: 0.45 }));
    skidBase.position.set(2.35, -1.52, 0);
    scene.add(skidBase);

    // DE & NDE Shaft Ball Bearing Housings
    [1.18, -1.06].forEach((bx) => {
      const brg = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.16, 20), steelMat);
      brg.rotation.z = Math.PI / 2;
      brg.position.set(bx, 0, 0);
      motorGroup.add(brg);
    });

    // Riveted Aluminum Motor Rating Nameplate (CanvasTexture)
    const npCanvas = document.createElement('canvas');
    npCanvas.width = 256;
    npCanvas.height = 128;
    const npCtx = npCanvas.getContext('2d');
    const npTex = new THREE.CanvasTexture(npCanvas);
    npTex.colorSpace = THREE.SRGBColorSpace;
    const updateNameplate = (kw, hz) => {
      if (!npCtx) return;
      npCtx.fillStyle = '#cbd5e1';
      npCtx.fillRect(0, 0, 256, 128);
      npCtx.strokeStyle = '#0f172a';
      npCtx.lineWidth = 6;
      npCtx.strokeRect(3, 3, 250, 122);
      npCtx.fillStyle = '#0f172a';
      npCtx.font = 'bold 20px monospace';
      npCtx.fillText('IEC 60034-1 TEFC', 14, 28);
      npCtx.font = 'bold 30px monospace';
      npCtx.fillText(`${kw} kW  400V`, 14, 68);
      npCtx.font = 'bold 18px monospace';
      npCtx.fillText(`${hz}Hz • IP55 • Cl.F`, 14, 104);
      npTex.needsUpdate = true;
    };
    updateNameplate(37, 50);
    const nameplate = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.36), new THREE.MeshBasicMaterial({ map: npTex }));
    nameplate.position.set(0.15, -0.35, 1.33);
    motorGroup.add(nameplate);

    const eyebolt = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 10, 20), steelMat);
    eyebolt.position.set(0.55, 1.48, 0);
    motorGroup.add(eyebolt);

    // 6-Stud Motor Terminal Box + Bakelite Block + Open Lid + 2-Row Brass Glands
    const termBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.24, 0.88), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.5, roughness: 0.4 }));
    termBox.position.set(-0.4, 1.36, 0);
    motorGroup.add(termBox);
    const bakeliteBoard = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.06, 0.72), new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.55 }));
    bakeliteBoard.position.set(-0.4, 1.46, 0);
    motorGroup.add(bakeliteBoard);
    const termLid = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.06, 0.88), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.45, roughness: 0.4 }));
    termLid.position.set(-0.4, 1.78, -0.58);
    termLid.rotation.x = -Math.PI * 0.38;
    motorGroup.add(termLid);
    const termTag = makeHudTag('Terminal Box (6-Stud)', '#a78bfa');
    termTag.position.set(0, 0.36, 0);
    termBox.add(termTag);

    [-0.26, 0, 0.26].forEach((zPos, idx) => {
      const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.16, 12), brassMat);
      gland.rotation.z = Math.PI / 2;
      gland.position.set(-0.92, 1.38, zPos);
      motorGroup.add(gland);
      // Phase tail conductor inside Terminal Box (Gland -> U1/V1/W1 Stud)
      const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.32, 8), new THREE.MeshStandardMaterial({ color: phaseColors[idx] }));
      tail.rotation.z = Math.PI / 2;
      tail.position.set(-0.76, 1.44, zPos);
      motorGroup.add(tail);
    });
    const returnGlands = [-0.26, 0, 0.26].map((zPos) => {
      const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 12), brassMat);
      gland.rotation.z = Math.PI / 2;
      gland.position.set(-0.92, 1.24, zPos - 0.12);
      motorGroup.add(gland);
      return gland;
    });

    const terminalLinks = [-0.26, 0, 0.26].map((zPos) => {
      const sA = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 12), brassMat);
      sA.position.set(-0.62, 1.5, zPos);
      motorGroup.add(sA);
      const sB = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 12), brassMat);
      sB.position.set(-0.18, 1.5, zPos);
      motorGroup.add(sB);
      const link = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.11), copperMat);
      link.position.set(-0.4, 1.52, zPos);
      motorGroup.add(link);
      return link;
    });

    // REAL 3D AXIAL STATOR COPPER WINDING LOOPS + OVERHANG END-TURNS (12 3-Phase Coils)
    const statorWindings = [];
    const windingParticles = [];
    const wpGeo = new THREE.SphereGeometry(0.032, 6, 6);

    for (let i = 0; i < 12; i++) {
      const phaseIdx = Math.floor(i / 2) % 3;
      const a1 = (i / 12) * Math.PI * 2;
      const a2 = a1 + (Math.PI * 2) / 12;
      const rW = 0.96;

      // Full rectangular-with-rounded-end-turns 3D coil loop running axially through stator slots
      const coilCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.82, Math.sin(a1) * rW, Math.cos(a1) * rW),
        new THREE.Vector3(0.82, Math.sin(a1) * rW, Math.cos(a1) * rW),
        new THREE.Vector3(0.98, Math.sin((a1 + a2) / 2) * (rW + 0.09), Math.cos((a1 + a2) / 2) * (rW + 0.09)),
        new THREE.Vector3(0.82, Math.sin(a2) * rW, Math.cos(a2) * rW),
        new THREE.Vector3(-0.82, Math.sin(a2) * rW, Math.cos(a2) * rW),
        new THREE.Vector3(-0.98, Math.sin((a1 + a2) / 2) * (rW + 0.09), Math.cos((a1 + a2) / 2) * (rW + 0.09))
      ], true);

      const wMat = new THREE.MeshStandardMaterial({
        color: 0xd97706,
        metalness: 0.88,
        roughness: 0.22,
        emissive: phaseColors[phaseIdx],
        emissiveIntensity: 0.15
      });
      const coilMesh = new THREE.Mesh(new THREE.TubeGeometry(coilCurve, 32, 0.036, 8, true), wMat);
      motorGroup.add(coilMesh);
      statorWindings.push({ mat: wMat, phaseIdx });

      // Animated current particles moving INSIDE the stator winding coil!
      for (let p = 0; p < 2; p++) {
        const pMat = new THREE.MeshBasicMaterial({ color: phaseColors[phaseIdx] });
        const pMesh = new THREE.Mesh(wpGeo, pMat);
        motorGroup.add(pMesh);
        windingParticles.push({ mesh: pMesh, mat: pMat, curve: coilCurve, phaseIdx, offset: p * 0.5 });
      }
    }

    // 4-POLE ROTATING MAGNETIC FIELD (RMF) DIPOLE FLUX LOOPS + N/S/N/S POLES
    const fluxGroup = new THREE.Group();
    const fluxMatN = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.65 });
    const fluxMatS = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.65 });
    for (let pole = 0; pole < 4; pole++) {
      const pa = (pole / 4) * Math.PI * 2;
      const isNorth = pole % 2 === 0;
      const poleCone = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 12), isNorth ? fluxMatN : fluxMatS);
      poleCone.position.set(0, Math.sin(pa) * 0.81, Math.cos(pa) * 0.81);
      poleCone.rotation.x = -pa;
      fluxGroup.add(poleCone);

      // Magnetic flux arch bridging N -> S across the air gap
      const na = ((pole + 1) / 4) * Math.PI * 2;
      const midA = (pa + na) / 2;
      const archCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, Math.sin(pa) * 0.82, Math.cos(pa) * 0.82),
        new THREE.Vector3(0, Math.sin(midA) * 0.58, Math.cos(midA) * 0.58),
        new THREE.Vector3(0, Math.sin(na) * 0.82, Math.cos(na) * 0.82)
      ]);
      fluxGroup.add(new THREE.Mesh(
        new THREE.TubeGeometry(archCurve, 16, 0.022, 6, false),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.42 })
      ));
    }
    motorGroup.add(fluxGroup);
    const rmfTag = makeHudTag('RMF (Ns)', '#38bdf8');
    rmfTag.position.set(0.35, 1.05, 0.5);
    fluxGroup.add(rmfTag);

    // SKEWED SQUIRREL-CAGE ROTOR + COPPER END-RINGS + CAST FAN VANES + STEEL SHAFT
    const rotorGroup = new THREE.Group();
    motorGroup.add(rotorGroup);
    const rotorTag = makeHudTag('Rotor (Nr)', '#fbbf24');
    rotorTag.position.set(1.55, 0.45, 0);
    rotorGroup.add(rotorTag);
    const rotorCore = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 1.72, 32), siliconSteelMat);
    rotorCore.rotation.z = Math.PI / 2;
    rotorGroup.add(rotorCore);

    // High-contrast asymmetric timing stripe on rotor so rotation is always unmistakable
    const rotorStripe = new THREE.Mesh(
      new THREE.BoxGeometry(1.73, 0.14, 0.08),
      new THREE.MeshBasicMaterial({ color: 0xf8fafc })
    );
    rotorStripe.position.set(0, 0.67, 0);
    rotorGroup.add(rotorStripe);

    [-0.88, 0.88].forEach((xEnd) => {
      const endRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 12, 32), copperMat);
      endRing.rotation.y = Math.PI / 2;
      endRing.position.x = xEnd;
      rotorGroup.add(endRing);
    });

    const rotorBarMats = [];
    for (let b = 0; b < 14; b++) {
      const angle = (b / 14) * Math.PI * 2;
      const bMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.22, emissive: 0xf97316, emissiveIntensity: 0.1 });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.055, 0.055), bMat);
      bar.position.set(0, Math.sin(angle) * 0.66, Math.cos(angle) * 0.66);
      bar.rotation.x = angle;
      bar.rotation.y = 0.09; // Helical squirrel-cage bar skew!
      rotorGroup.add(bar);
      rotorBarMats.push(bMat);
    }

    for (let fb = 0; fb < 6; fb++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 0.04), steelMat);
      blade.position.x = -1.32;
      blade.rotation.x = (fb / 6) * Math.PI;
      rotorGroup.add(blade);
    }

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 4.3, 24), steelMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 0.75;
    rotorGroup.add(shaft);

    // High-contrast brass shaft keyway & coupling flange bolts so rotation is unmistakable at all speeds
    const keywayBar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.06, 0.07), brassMat);
    keywayBar.position.set(1.85, 0.18, 0);
    rotorGroup.add(keywayBar);

    for (let cb = 0; cb < 4; cb++) {
      const ca = (cb / 4) * Math.PI * 2;
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.42, 10), brassMat);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(2.1, Math.sin(ca) * 0.24, Math.cos(ca) * 0.24);
      rotorGroup.add(bolt);
    }

    const blurHaloMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.0, side: THREE.DoubleSide });
    const blurHalo = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.56, 32), blurHaloMat);
    blurHalo.rotation.y = Math.PI / 2;
    blurHalo.position.x = 2.05;
    motorGroup.add(blurHalo);

    // =========================================================================
    // 4. RIGHT: DYNAMIC 3D MECHANICAL LOAD
    // =========================================================================
    const loadGroup = new THREE.Group();
    loadGroup.position.set(3.85, 0.05, 0);
    scene.add(loadGroup);

    // Bolted 2-Half Flange Coupling
    const coupling = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 24), steelMat);
    coupling.rotation.z = Math.PI / 2;
    coupling.position.x = -0.95;
    loadGroup.add(coupling);
    const coupling2 = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.14, 24), new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8, roughness: 0.25 }));
    coupling2.rotation.z = Math.PI / 2;
    coupling2.position.x = -0.78;
    loadGroup.add(coupling2);

    // Pillow-Block Bearing + Support Pedestal on Skid
    const pillowBlock = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.48, 0.56), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.45 }));
    pillowBlock.position.set(-0.42, -0.1, 0);
    loadGroup.add(pillowBlock);
    const loadPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.25, 1.15), new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.45, roughness: 0.5 }));
    loadPedestal.position.set(-0.05, -0.92, 0);
    loadGroup.add(loadPedestal);

    const pumpMesh = new THREE.Group();
    const volute = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.28, 16, 32), new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.45, roughness: 0.35 }));
    volute.rotation.y = Math.PI / 2;
    pumpMesh.add(volute);
    const dischargePipe = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.9, 18), steelMat);
    dischargePipe.position.set(0, 0.95, 0);
    pumpMesh.add(dischargePipe);
    loadGroup.add(pumpMesh);

    const flywheelMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.45, 32), new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.75, roughness: 0.3 }));
    flywheelMesh.rotation.z = Math.PI / 2;
    loadGroup.add(flywheelMesh);

    const crusherMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.85, 16), new THREE.MeshStandardMaterial({ color: 0xb45309, metalness: 0.65, roughness: 0.4 }));
    crusherMesh.rotation.z = Math.PI / 2;
    loadGroup.add(crusherMesh);

    const pGeo = new THREE.SphereGeometry(0.055, 8, 8);
    const forwardParticles = [];
    const returnParticles = [];
    for (let phaseIdx = 0; phaseIdx < 3; phaseIdx++) {
      for (let k = 0; k < 7; k++) {
        const fMat = new THREE.MeshBasicMaterial({ color: phaseColors[phaseIdx] });
        const fMesh = new THREE.Mesh(pGeo, fMat);
        scene.add(fMesh);
        forwardParticles.push({ mesh: fMesh, mat: fMat, phaseIdx, offset: k / 7 });

        const rMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
        const rMesh = new THREE.Mesh(pGeo, rMat);
        scene.add(rMesh);
        returnParticles.push({ mesh: rMesh, mat: rMat, phaseIdx, offset: k / 7 });
      }
    }

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w < 20 || h < 20) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      labelRenderer.setSize(w, h);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    const initTimer = setTimeout(handleResize, 80);

    let animId;
    let prevNow = performance.now();
    let phaseAngleRad = 0;

    const animate = (now) => {
      const dt = Math.min(0.05, (now - prevNow) / 1000);
      prevNow = now;

      const s = stateRef.current;
      scene.background.setHex(s.isLight ? 0xe2e8f0 : 0x0b1120);
      floorMat.color.setHex(s.isLight ? 0xcbd5e1 : 0x111827);

      const speedMul = s.simSpeed || 1;
      const isDeadTime = s.currentStage.includes('Dead') || s.currentStage.includes('60ms');
      const isStopped = s.isBreakerTripped || s.manualBreakerOpen || s.currentStage.includes('Ready') || isDeadTime;
      const isStarDelta = s.startMethod === 'star_delta';
      const isStar = isStarDelta && s.currentStage.includes('Star');
      const isDelta = isStarDelta && !isStar && !isStopped;

      fullHousing.visible = !s.cutawayOpen;
      cutawayHousing.visible = s.cutawayOpen;
      pumpMesh.visible = s.loadProfile === 'pump_fan';
      flywheelMesh.visible = s.loadProfile === 'constant_torque' || s.loadProfile === 'unloaded';
      crusherMesh.visible = s.loadProfile === 'heavy_overload';

      yDeltaSub.visible = isStarDelta;
      dolWiringGroup.visible = s.startMethod === 'dol';
      driveWiringGroup.visible = s.startMethod === 'soft_starter' || s.startMethod === 'vfd';
      dolSub.visible = s.startMethod === 'dol';
      softStarterSub.visible = s.startMethod === 'soft_starter';
      vfdSub.visible = s.startMethod === 'vfd';
      returnMeshes.forEach((m) => { m.visible = isStarDelta; });
      returnGlands.forEach((g) => { g.visible = isStarDelta; });
      terminalLinks.forEach((l) => { l.visible = !isStarDelta; });

      breakerLever.position.y = s.isBreakerTripped ? 0.56 : s.manualBreakerOpen ? 0.46 : 0.68;
      breakerLeverMat.color.setHex(s.isBreakerTripped ? 0xf59e0b : s.manualBreakerOpen ? 0x10b981 : 0xef4444);

      pilotLampMats.forEach((m, idx) => {
        const openPhase = s.manualBreakerOpen || (s.singlePhaseLoss && idx === 2);
        m.emissiveIntensity = openPhase ? 0.05 : 1.0;
      });
      internalWireMats.forEach(({ mat, phaseIdx }) => {
        mat.color.setHex(s.singlePhaseLoss && phaseIdx === 2 ? 0x334155 : phaseColors[phaseIdx]);
      });

      if (isStarDelta) {
        const km1Active = !isStopped || isDeadTime;
        km1Plunger.position.z += ((km1Active ? 0.06 : 0.18) - km1Plunger.position.z) * 0.22;
        km2Plunger.position.z += ((isDelta ? 0.06 : 0.18) - km2Plunger.position.z) * 0.22;
        km3Plunger.position.z += ((isStar ? 0.06 : 0.18) - km3Plunger.position.z) * 0.22;

        km1BeaconMat.emissiveIntensity = km1Active ? 1.4 : 0.08;
        km2BeaconMat.emissiveIntensity = isDelta ? 1.5 : 0.08;
        km3BeaconMat.emissiveIntensity = isStar ? 1.5 : 0.08;

        starNeutralBridgeMat.emissiveIntensity = isStar ? 1.2 : 0.05;
        deltaBusMat.emissiveIntensity = isDelta ? 1.2 : 0.05;
        deadTimeArcMat.opacity = isDeadTime ? 0.9 : 0;

        returnCableMats.forEach((m, idx) => {
          if (s.singlePhaseLoss && idx === 2) m.color.setHex(0x334155);
          else if (isDeadTime || isStopped) m.color.setHex(0x475569);
          else m.color.setHex(isStar ? 0x06b6d4 : 0x10b981);
        });

        starBridgeParticles.forEach((sp) => {
          sp.mesh.visible = isStar;
          if (isStar) {
            sp.offset = (sp.offset + dt * 1.4 * speedMul) % 1;
            sp.mesh.position.x = 0.4 + Math.sin(sp.offset * Math.PI * 2) * 0.34;
          }
        });
        deltaBusParticles.forEach((dp) => {
          dp.mesh.visible = isDelta;
          if (isDelta) {
            dp.offset = (dp.offset + dt * 1.8 * speedMul) % 1;
            dp.mesh.position.y = -0.08 + dp.offset * 0.4;
          }
        });

        yDeltaModeTag.element.textContent = s.isBreakerTripped || s.manualBreakerOpen
          ? 'Q1 OPEN / TRIPPED'
          : isDeadTime
          ? '⚡ 60ms OPEN TRANSITION'
          : isStar
          ? 'STAR (Y): 230V/coil • 1/3 I_DOL'
          : isDelta
          ? 'DELTA (Δ): 400V/coil • FULL V'
          : 'STAR-DELTA READY';
      } else if (s.startMethod === 'dol') {
        dolPlunger.position.z += ((isStopped ? 0.18 : 0.06) - dolPlunger.position.z) * 0.22;
        dolBeaconMat.emissiveIntensity = isStopped ? 0.08 : 1.4;
        const tFrac = Math.min(1, Math.max(0.08, (s.thermalCapacityPct || 0) / 100));
        olrThermalBar.scale.x = tFrac;
        olrThermalBarMat.color.setHex(tFrac > 0.75 ? 0xef4444 : 0xf59e0b);
        olrThermalBarMat.emissive.setHex(tFrac > 0.75 ? 0xef4444 : 0xf59e0b);
      } else if (s.startMethod === 'soft_starter') {
        const isBypass = !isStopped && s.currentStage.includes('Bypass');
        scrLedMats.forEach((m, idx) => {
          m.emissiveIntensity = isStopped ? 0.08 : isBypass ? 0.25 : 0.35 + Math.abs(Math.sin(phaseAngleRad - (idx * 2 * Math.PI) / 3)) * 0.9;
        });
        ssBypassMat.emissiveIntensity = isBypass ? 1.1 : 0.08;
        const pctV = isStopped ? 0 : isBypass ? 100 : Math.min(100, Math.round((s.currentRpm / Math.max(1, s.syncRpm)) * 70 + 30));
        updateDriveLcd('SOFT STARTER', `${pctV}% V`, `${Math.round(s.currentInstantA)}A • ${s.currentRpm}RPM`, '#f59e0b');
      } else if (s.startMethod === 'vfd') {
        const hz = isStopped ? 0 : Math.max(1, Math.round((s.currentRpm / Math.max(1, s.syncRpm)) * (s.gridFreqHz || 50)));
        updateDriveLcd('VFD INVERTER', `${hz}.0 Hz`, `${Math.round(s.currentInstantA)}A • 565V DC`, '#a78bfa');
      }

      // Update Aluminum Nameplate (keep motorGroup scale 1.0 so glands, cable tray & skid stay millimeter-aligned)
      updateNameplate(s.motorKw || 37, s.gridFreqHz || 50);

      // Single-Phase Loss dims Phase C (L3) cable & turns it inactive grey
      mainCableMats[2].color.setHex(s.singlePhaseLoss ? 0x334155 : phaseColors[2]);

      if (s.thermalHeatmap) {
        // Real winding temperature heatmap (40°C cool blue -> 155°C glowing amber/red)
        const heat = Math.min(1, Math.max(0, ((s.windingTempC || 40) - 40) / 115));
        ral5010Mat.color.setRGB(0.11 + heat * 0.88, 0.31 * (1 - heat * 0.72), 0.85 * (1 - heat * 0.88));
      } else {
        ral5010Mat.color.setHex(0x1d4ed8);
      }

      const effFreqRatio = s.startMethod === 'vfd' ? Math.max(0.08, s.currentRpm / Math.max(1, s.syncRpm)) : 1;
      const omegaVisual = 2 * Math.PI * (s.gridFreqHz === 60 ? 1.8 : 1.5) * effFreqRatio * speedMul;
      if (!isStopped) phaseAngleRad += omegaVisual * dt;

      // Inner Stator Copper Windings Excitation + Internal Winding Current Flow Particles
      const starVoltageScale = isStar ? 0.58 : 1.0;
      const glowAmp = Math.min(2.2, Math.max(0.25, (s.currentMultiple || 1) * 0.38)) * starVoltageScale;
      statorWindings.forEach(({ mat, phaseIdx }) => {
        if (isStopped || (s.singlePhaseLoss && phaseIdx === 2)) {
          mat.emissiveIntensity = 0.03;
        } else {
          mat.emissiveIntensity = 0.15 + Math.abs(Math.sin(phaseAngleRad - (phaseIdx * 2 * Math.PI) / 3)) * glowAmp;
        }
      });

      const flowSpeed = isStopped ? 0 : Math.min(1.9, 0.3 + (s.currentMultiple || 1) * 0.24) * speedMul;
      const pScale = isStopped ? 0.7 : Math.min(1.6, 0.85 + (s.currentMultiple || 1) * 0.12);

      windingParticles.forEach((wp) => {
        const dead = isStopped || (s.singlePhaseLoss && wp.phaseIdx === 2);
        wp.mesh.visible = !dead;
        if (!dead) {
          wp.offset = (wp.offset + flowSpeed * dt * 0.85) % 1;
          wp.mesh.position.copy(wp.curve.getPointAt(wp.offset));
        }
      });

      const slipFrac = s.syncRpm > 0 ? Math.max(0.02, (s.syncRpm - s.currentRpm) / s.syncRpm) : 1;
      const barGlow = isStopped ? 0.05 : Math.min(1.6, slipFrac * (s.currentMultiple || 1) * 0.34);
      rotorBarMats.forEach((m) => { m.emissiveIntensity = barGlow; });

      stdParticles.forEach((ip) => {
        const isDolBranch = ip.branch === 'dol';
        const activeBranch = ip.branch === 'shared' || (isDolBranch && s.startMethod === 'dol');
        const dead = isStopped || !activeBranch || (s.singlePhaseLoss && ip.phaseIdx === 2);
        ip.mesh.visible = !dead;
        if (!dead) {
          ip.offset = (ip.offset + flowSpeed * dt * 1.1) % 1;
          ip.mesh.position.copy(ip.curve.getPointAt(ip.offset));
        }
      });
      driveParticles.forEach((ip) => {
        const isDrive = s.startMethod === 'soft_starter' || s.startMethod === 'vfd';
        const dead = isStopped || !isDrive || (s.singlePhaseLoss && ip.phaseIdx === 2);
        ip.mesh.visible = !dead;
        if (!dead) {
          ip.offset = (ip.offset + flowSpeed * dt * 1.1) % 1;
          ip.mesh.position.copy(ip.curve.getPointAt(ip.offset));
        }
      });
      ydParticles.forEach((ip) => {
        const branchOn = ip.branch === 'km1' || (ip.branch === 'km2' && isDelta) || (ip.branch === 'km3' && isStar);
        const dead = isStopped || !isStarDelta || !branchOn || (s.singlePhaseLoss && ip.phaseIdx === 2);
        ip.mesh.visible = !dead;
        if (!dead) {
          ip.offset = (ip.offset + flowSpeed * dt * 1.1) % 1;
          ip.mesh.position.copy(ip.curve.getPointAt(ip.offset));
        }
      });

      forwardParticles.forEach((p) => {
        const phaseDead = isStopped || (s.singlePhaseLoss && p.phaseIdx === 2);
        p.mesh.visible = !phaseDead;
        if (!phaseDead) {
          p.offset = (p.offset + flowSpeed * dt * 0.6) % 1;
          p.mesh.position.copy(mainCurves[p.phaseIdx].getPointAt(p.offset));
          p.mesh.scale.setScalar(pScale);
        }
      });
      returnParticles.forEach((p) => {
        const phaseDead = isStopped || !isStarDelta || (s.singlePhaseLoss && p.phaseIdx === 2);
        p.mesh.visible = !phaseDead;
        if (!phaseDead) {
          // In Star: W2/U2/V2 -> KM3 neutral bridge (0->1). In Delta: KM2 400V bus -> W2/U2/V2 (1->0).
          const dir = isStar ? 1 : -1;
          p.offset = (p.offset + dir * flowSpeed * dt * 0.6 + 1) % 1;
          p.mesh.position.copy(returnCurves[p.phaseIdx].getPointAt(p.offset));
          p.mat.color.setHex(isStar ? 0x06b6d4 : 0x10b981);
          p.mesh.scale.setScalar(pScale);
        }
      });

      // Strobe-free angular speed (max ~9 deg/frame at 60FPS so 14-bar rotor NEVER wagon-wheel locks!)
      // Preserves exact RMF (Ns) vs Rotor (Nr) slip ratio and slow-motion speedMul scaling.
      fluxGroup.visible = !isStopped;
      if (!isStopped) {
        const omegaSync = (s.syncRpm / 1500) * 9.5 * effFreqRatio * speedMul;
        fluxGroup.rotation.x += omegaSync * dt;
      }
      if (s.currentRpm > 0) {
        const omegaRotor = (s.currentRpm / 1500) * 9.5 * speedMul;
        rotorGroup.rotation.x += omegaRotor * dt;
        flywheelMesh.rotation.x += omegaRotor * dt;
        crusherMesh.rotation.x += omegaRotor * dt;
      }

      const showBlur = s.currentRpm > 300 && speedMul >= 0.5;
      blurHaloMat.opacity = showBlur ? Math.min(0.42, (s.currentRpm / 1500) * 0.42) : 0;

      controls.update();
      renderer.render(scene, camera);
      labelRenderer.domElement.style.display = s.showHudTags ? 'block' : 'none';
      if (s.showHudTags) {
        labelRenderer.render(scene, camera);
      }
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    // 3D Raycaster Click Controls (Q1 Breaker, START, STOP, E-STOP)
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;
    const onPointerDown = (e) => { downX = e.clientX; downY = e.clientY; };
    const onPointerUp = (e) => {
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects([breakerLever, breakerBody, pbStart, pbStop, eStopBtn], false);
      if (!hits.length) return;
      const hitObj = hits[0].object;
      const store = useMotorStore.getState();
      if (hitObj === breakerLever || hitObj === breakerBody) {
        if (stateRef.current.isBreakerTripped) store.resetSimulation();
        else store.toggleManualBreaker();
      } else if (hitObj === pbStart) {
        store.startSimulation();
      } else if (hitObj === pbStop) {
        store.pauseSimulation();
      } else if (hitObj === eStopBtn) {
        store.resetSimulation();
        store.setManualBreakerOpen(true);
      }
    };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    return () => {
      clearTimeout(initTimer);
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      envRT.dispose();
      pmrem.dispose();
      controls.dispose();
      renderer.dispose();
      lcdTex.dispose();
      npTex.dispose();
      legTex.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      if (labelRenderer.domElement && labelRenderer.domElement.parentNode === container) {
        container.removeChild(labelRenderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="w-full h-full min-h-[260px] rounded-2xl border border-slate-700 bg-slate-900/80 flex items-center justify-center text-xs font-mono text-slate-300">
        WebGL 3D context unavailable. Switch to 2D Panel view above.
      </div>
    );
  }

  const slipPct = syncRpm > 0 ? (((syncRpm - currentRpm) / syncRpm) * 100).toFixed(1) : '0.0';

  return (
    <div className={`relative w-full h-full min-h-[320px] rounded-2xl border overflow-hidden shadow-2xl ${
      isLight ? 'bg-slate-200 border-slate-300' : 'bg-[#0b1120] border-[#1E293B]'
    }`}>
      <div ref={mountRef} className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing" />

      <div className="absolute top-2 left-2 right-2 flex flex-wrap items-center justify-between gap-1.5 pointer-events-none font-mono text-[10.5px]">
        <div className="flex items-center gap-1 pointer-events-auto flex-wrap">
          {[
            { id: 'overview', label: 'Overview' },
            { id: 'starter', label: 'Starter Panel' },
            { id: 'terminal', label: 'Terminal Box' },
            { id: 'rotor', label: 'Cutaway Rotor' }
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyCameraPreset(p.id)}
              className={`px-2 py-1 rounded-lg border font-bold cursor-pointer transition-colors ${
                activePreset === p.id
                  ? 'bg-blue-600 text-white border-blue-400'
                  : isLight ? 'bg-white/90 text-slate-700 border-slate-300 hover:bg-slate-100' : 'bg-[#0B101D]/90 text-slate-300 border-[#26324A] hover:bg-[#161F33]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 pointer-events-auto">
          <button
            type="button"
            onClick={() => setCutawayOpen((v) => !v)}
            className={`px-2 py-1 rounded-lg border font-bold flex items-center gap-1 cursor-pointer ${
              cutawayOpen ? 'bg-cyan-600 text-white border-cyan-400' : 'bg-[#0B101D]/90 text-slate-300 border-[#26324A]'
            }`}
          >
            <Eye className="w-3 h-3" /> Cutaway
          </button>
          <button
            type="button"
            onClick={() => setThermalHeatmap((v) => !v)}
            className={`px-2 py-1 rounded-lg border font-bold flex items-center gap-1 cursor-pointer ${
              thermalHeatmap ? 'bg-rose-600 text-white border-rose-400' : 'bg-[#0B101D]/90 text-slate-300 border-[#26324A]'
            }`}
          >
            <Flame className="w-3 h-3" /> Thermal
          </button>
          <button
            type="button"
            onClick={() => setShowHudTags((v) => !v)}
            className={`px-2 py-1 rounded-lg border font-bold flex items-center gap-1 cursor-pointer ${
              showHudTags ? 'bg-emerald-600 text-white border-emerald-400' : 'bg-[#0B101D]/90 text-slate-300 border-[#26324A]'
            }`}
          >
            <Tag className="w-3 h-3" /> HUD
          </button>
        </div>
      </div>

      {showHudTags && (
        <div className={`absolute bottom-2 left-2.5 right-2.5 flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono pointer-events-none px-2.5 py-1 rounded-xl backdrop-blur-md ${
          isLight ? 'bg-white/85 text-slate-800 border border-slate-300' : 'bg-[#080C16]/85 text-slate-200 border border-[#1E293B]'
        }`}>
          <div className="flex items-center gap-3 flex-wrap">
            <span><Box className="w-3 h-3 inline mr-1 text-cyan-400" />RMF Ns={syncRpm} RPM</span>
            <span>Rotor Nr={currentRpm} RPM (s={slipPct}%)</span>
            <span className={windingTempC > 115 ? 'text-rose-400 font-bold' : 'text-amber-400'}>
              Temp: {windingTempC}°C (I²t {thermalCapacityPct}%)
            </span>
          </div>
          <span className="hidden sm:inline opacity-75">360° Free Orbit • Scroll to zoom</span>
        </div>
      )}
    </div>
  );
}
