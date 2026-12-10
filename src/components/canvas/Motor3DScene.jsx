import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RotateCcw, Box } from 'lucide-react';
import { useLabStore } from '../../store/useLabStore.js';

/**
 * Engineering-Grade 3D WebGL Motor & Starter Simulator (IEC 60947-4-1 & IEC 60034-1)
 *
 * Authentic Construction & Physics per Starting Method:
 * 1) STAR-DELTA (Y-Δ): 6-wire connection (U1/V1/W1 + W2/U2/V2) with NO terminal links on motor.
 *    - KM1 (Main) feeds U1/V1/W1.
 *    - KM2 (Star) shorts W2-U2-V2 to neutral (230V/coil, I_line = I_phase = 1/3 I_DOL).
 *    - KM3 (Delta) bridges U1-W2, V1-U2, W1-V2 (400V/coil, I_line = sqrt(3)*I_phase).
 * 2) DOL: 3-wire feed via KM1 + F2 Thermal Overload -> fixed vertical Delta links on motor block.
 * 3) SOFT STARTER: 3 pairs of Antiparallel SCR Thyristors + Bypass Contactor -> 3-wire Delta motor.
 * 4) VFD: 3Φ Diode Rectifier -> 565V DC Link Capacitor Bank -> 6-IGBT PWM Inverter -> Variable V/f motor.
 */
export default function Motor3DScene({
  startMethod = 'star_delta',
  currentStage = 'Standby',
  currentRpm = 0,
  syncRpm = 1500,
  currentMultiple = 1,
  currentInstantA = 0,
  simSpeed = 1,
  isLight = false
}) {
  const mountRef = useRef(null);
  const controlsRef = useRef(null);
  const cameraRef = useRef(null);

  const gridFreqHz = useLabStore((s) => s.gridFreqHz) || 50;
  const stateRef = useRef({
    startMethod,
    currentStage,
    currentRpm,
    syncRpm,
    currentMultiple,
    currentInstantA,
    simSpeed,
    gridFreqHz,
    isLight
  });
  stateRef.current = {
    startMethod,
    currentStage,
    currentRpm,
    syncRpm,
    currentMultiple,
    currentInstantA,
    simSpeed,
    gridFreqHz,
    isLight
  };

  const [webglError, setWebglError] = useState(false);

  const resetCamera = () => {
    if (cameraRef.current && controlsRef.current) {
      cameraRef.current.position.set(0.2, 3.6, 8.2);
      controlsRef.current.target.set(0.1, 0.0, 0);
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

    const getDims = () => ({
      w: Math.max(320, container.clientWidth || 640),
      h: Math.max(220, container.clientHeight || 290)
    });

    const { w: initW, h: initH } = getDims();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(initW, initH, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.shadowMap.enabled = false;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const handleContextLost = (e) => {
      e.preventDefault();
      setWebglError(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(stateRef.current.isLight ? 0xf1f5f9 : 0x090e1a);

    const camera = new THREE.PerspectiveCamera(40, initW / initH, 0.1, 100);
    camera.position.set(0.2, 3.6, 8.2);
    cameraRef.current = camera;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 4.2;
    controls.maxDistance = 14;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0.1, 0.0, 0);
    controls.update();
    controlsRef.current = controls;

    // Studio Lighting
    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
    rimLight.position.set(-6, 4, -5);
    scene.add(rimLight);

    // Grounded Baseplate & Grid
    const basePlate = new THREE.Mesh(
      new THREE.BoxGeometry(10.2, 0.18, 4.6),
      new THREE.MeshStandardMaterial({ color: isLight ? 0xe2e8f0 : 0x0f172a, metalness: 0.35, roughness: 0.65 })
    );
    basePlate.position.set(0.05, -1.55, 0);
    scene.add(basePlate);

    const gridHelper = new THREE.GridHelper(10, 20, 0x3b82f6, isLight ? 0xcbd5e1 : 0x1e293b);
    gridHelper.position.set(0.05, -1.45, 0);
    scene.add(gridHelper);

    const phaseColors = [0xef4444, 0xf59e0b, 0x3b82f6]; // L1 Red, L2 Amber, L3 Blue
    const xCols = [-0.85, 0, 0.85];
    const copperMat = new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.25 });
    const brassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 });

    // =========================================================================
    // 1. STARTER CABINET (LEFT: SWITCHES PHYSICALLY BY startMethod)
    // =========================================================================
    const starterGroup = new THREE.Group();
    starterGroup.position.set(-2.9, -0.05, 0);
    scene.add(starterGroup);

    // DIN Backplate
    const backplate = new THREE.Mesh(
      new THREE.BoxGeometry(3.3, 2.55, 0.2),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.4, roughness: 0.6 })
    );
    backplate.position.set(0, 0, -0.25);
    starterGroup.add(backplate);

    // Top 3-Phase Incoming Supply Busbars (L1, L2, L3)
    xCols.forEach((x, idx) => {
      const bus = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.65, 0.1),
        new THREE.MeshStandardMaterial({ color: phaseColors[idx], metalness: 0.6, roughness: 0.3, emissive: phaseColors[idx], emissiveIntensity: 0.25 })
      );
      bus.position.set(x, 0.92, 0);
      starterGroup.add(bus);
    });

    // --- 1A. STAR-DELTA (KM1 + KM2 Star + KM3 Delta) ---
    const yDeltaSub = new THREE.Group();
    starterGroup.add(yDeltaSub);

    // KM1 Main Contactor (top-left)
    const km1Body = new THREE.Mesh(
      new THREE.BoxGeometry(2.15, 0.42, 0.35),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 })
    );
    km1Body.position.set(0, 0.38, 0.02);
    yDeltaSub.add(km1Body);

    const km1ArmatureMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 0.5 });
    const km1Armature = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.15), km1ArmatureMat);
    km1Armature.position.set(0, 0.38, 0.26);
    yDeltaSub.add(km1Armature);

    // KM2 Star Contactor (bottom-left) + Cyan Neutral Star Point Bridge
    const km2Body = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.48, 0.35),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.4 })
    );
    km2Body.position.set(-0.56, -0.62, 0.02);
    yDeltaSub.add(km2Body);

    const km2StarBarMat = new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x06b6d4, emissiveIntensity: 0.6, metalness: 0.7 });
    const km2StarBar = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.14, 0.16), km2StarBarMat);
    km2StarBar.position.set(-0.56, -0.62, 0.28);
    yDeltaSub.add(km2StarBar);

    // KM3 Delta Contactor (bottom-right) + Emerald Delta Bridges
    const km3Body = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 0.48, 0.35),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.4 })
    );
    km3Body.position.set(0.56, -0.62, 0.02);
    yDeltaSub.add(km3Body);

    const km3DeltaMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.6, metalness: 0.7 });
    const km3DeltaBars = [-0.26, 0, 0.26].map((dx) => {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.38, 0.14), km3DeltaMat);
      b.position.set(0.56 + dx, -0.62, 0.28);
      yDeltaSub.add(b);
      return b;
    });

    // --- 1B. DOL (KM1 + F2 Bimetallic Thermal Overload Relay) ---
    const dolSub = new THREE.Group();
    starterGroup.add(dolSub);
    const dolKm1 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.55, 0.4), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 }));
    dolKm1.position.set(0, 0.25, 0.04);
    dolSub.add(dolKm1);
    const dolF2 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.52, 0.38), new THREE.MeshStandardMaterial({ color: 0x1d4ed8, metalness: 0.4, roughness: 0.5 }));
    dolF2.position.set(0, -0.45, 0.04);
    dolSub.add(dolF2);

    // --- 1C. SOFT STARTER (6x Antiparallel SCR Heatsinks + Bypass Contactor) ---
    const softSub = new THREE.Group();
    starterGroup.add(softSub);
    const scrMats = xCols.map((x, idx) => {
      const heatsink = new THREE.Mesh(
        new THREE.BoxGeometry(0.55, 1.05, 0.38),
        new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8, roughness: 0.3 })
      );
      heatsink.position.set(x, -0.1, 0.04);
      softSub.add(heatsink);
      const scrMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.5 });
      const gateLed = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.12), scrMat);
      gateLed.position.set(x, -0.1, 0.26);
      softSub.add(gateLed);
      return scrMat;
    });

    // --- 1D. VFD (3-Phase Rectifier + DC Link Capacitors + 6-IGBT Inverter) ---
    const vfdSub = new THREE.Group();
    starterGroup.add(vfdSub);
    const rectBlock = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.1, 0.4), new THREE.MeshStandardMaterial({ color: 0x1e40af, metalness: 0.5, roughness: 0.4 }));
    rectBlock.position.set(-0.92, -0.1, 0.04);
    vfdSub.add(rectBlock);
    [-0.18, 0.18].forEach((xCap) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.85, 18), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.65, roughness: 0.3 }));
      cap.position.set(xCap, -0.1, 0.08);
      vfdSub.add(cap);
    });
    const igbtMat = new THREE.MeshStandardMaterial({ color: 0x8b5cf6, emissive: 0x8b5cf6, emissiveIntensity: 0.5 });
    const igbtBlock = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.1, 0.4), igbtMat);
    igbtBlock.position.set(0.92, -0.1, 0.04);
    vfdSub.add(igbtBlock);

    // =========================================================================
    // 2. 3-PHASE POWER FEEDERS (3-WIRE FOR DOL/SOFT/VFD, 6-WIRE FOR STAR-DELTA)
    // =========================================================================
    const mainFeedCurves = xCols.map((x, idx) => {
      const yOff = (idx - 1) * 0.22;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.9 + x, -0.95, 0.05),
        new THREE.Vector3(-1.4, -1.15 + yOff * 0.4, 0.22 + yOff),
        new THREE.Vector3(0.4, -0.9 + yOff * 0.4, 0.22 + yOff),
        new THREE.Vector3(1.65, 1.35, (idx - 1) * 0.24)
      ]);
      scene.add(new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.045, 8, false),
        new THREE.MeshStandardMaterial({ color: phaseColors[idx], metalness: 0.4, roughness: 0.4, transparent: true, opacity: 0.65 })
      ));
      return curve;
    });

    // Return 3-wire bundle (W2, U2, V2) ONLY visible in Star-Delta (6-wire connection!)
    const returnWireMeshes = [];
    const returnFeedCurves = xCols.map((x, idx) => {
      const yOff = (idx - 1) * 0.22;
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.65, 1.2, (idx - 1) * 0.24 - 0.18),
        new THREE.Vector3(0.3, -1.25 + yOff * 0.3, -0.25 + yOff),
        new THREE.Vector3(-1.5, -1.3 + yOff * 0.3, -0.25 + yOff),
        new THREE.Vector3(-2.9 + x, -0.88, -0.1)
      ]);
      const mesh = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 24, 0.04, 8, false),
        new THREE.MeshStandardMaterial({ color: 0x06b6d4, metalness: 0.4, roughness: 0.4, transparent: true, opacity: 0.55 })
      );
      scene.add(mesh);
      returnWireMeshes.push(mesh);
      return curve;
    });

    // =========================================================================
    // 3. 3D CUTAWAY TEFC MOTOR & 6-TERMINAL MOTOR BOX (RIGHT SIDE)
    // =========================================================================
    const motorGroup = new THREE.Group();
    motorGroup.position.set(2.1, 0.05, 0);
    scene.add(motorGroup);

    const housingMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.65, roughness: 0.45, side: THREE.DoubleSide });
    const housing = new THREE.Mesh(
      new THREE.CylinderGeometry(1.32, 1.32, 2.25, 36, 1, true, Math.PI * 0.35, Math.PI * 1.45),
      housingMat
    );
    housing.rotation.z = Math.PI / 2;
    motorGroup.add(housing);

    for (let f = -0.92; f <= 0.92; f += 0.23) {
      const fin = new THREE.Mesh(new THREE.TorusGeometry(1.36, 0.032, 8, 36, Math.PI * 1.45), housingMat);
      fin.rotation.y = Math.PI / 2;
      fin.rotation.z = Math.PI * 0.35;
      fin.position.x = f;
      motorGroup.add(fin);
    }

    // Open-Top 6-Terminal Motor Terminal Box (Shows brass Delta links for DOL/Soft/VFD, or 6 separate wires for Y-Δ!)
    const mTermBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.85), new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.5, roughness: 0.4 }));
    mTermBase.position.set(-0.4, 1.38, 0);
    motorGroup.add(mTermBase);

    const terminalLinks = [-0.26, 0, 0.26].map((zPos) => {
      // 2 studs per column (U1-W2, V1-U2, W1-V2)
      const studA = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 12), brassMat);
      studA.position.set(-0.62, 1.52, zPos);
      motorGroup.add(studA);
      const studB = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 12), brassMat);
      studB.position.set(-0.18, 1.52, zPos);
      motorGroup.add(studB);
      // Fixed brass Delta link bar (ONLY present in DOL / Soft / VFD!)
      const linkBar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.11), copperMat);
      linkBar.position.set(-0.4, 1.54, zPos);
      motorGroup.add(linkBar);
      return linkBar;
    });

    // Mounting Feet & PE Ground Stud
    [-0.72, 0.72].forEach((zOff) => {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 0.34), housingMat);
      foot.position.set(0, -1.36, zOff);
      motorGroup.add(foot);
    });
    const peBolt = new THREE.Mesh(
      new THREE.CylinderGeometry(0.075, 0.075, 0.22, 12),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x10b981, emissiveIntensity: 0.4 })
    );
    peBolt.position.set(-0.95, -1.32, 0.88);
    motorGroup.add(peBolt);

    // 12 Stator Winding Coils (3 Phases x 4 Poles = 120° displaced)
    const statorCoils = [];
    for (let i = 0; i < 12; i++) {
      const angle = (i / 12) * Math.PI * 2;
      const phaseIdx = i % 3;
      const cMat = new THREE.MeshStandardMaterial({
        color: phaseColors[phaseIdx],
        metalness: 0.75,
        roughness: 0.25,
        emissive: phaseColors[phaseIdx],
        emissiveIntensity: 0.2
      });
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.055, 10, 18), cMat);
      coil.position.set(0, Math.sin(angle) * 1.04, Math.cos(angle) * 1.04);
      coil.rotation.y = Math.PI / 2;
      motorGroup.add(coil);
      statorCoils.push({ mat: cMat, phaseIdx });
    }

    // Air-Gap Rotating Flux Arrow (Ns)
    const fluxGroup = new THREE.Group();
    const fluxArrow = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 14), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    fluxArrow.position.set(0, 0.88, 0);
    fluxGroup.add(fluxArrow);
    const fluxRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.02, 8, 40), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.5 }));
    fluxRing.rotation.y = Math.PI / 2;
    fluxGroup.add(fluxRing);
    motorGroup.add(fluxGroup);

    // Squirrel-Cage Rotor + End Rings + Skewed Bars + Keyed Shaft
    const rotorGroup = new THREE.Group();
    motorGroup.add(rotorGroup);
    const rotorCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.67, 0.67, 1.72, 28),
      new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.85, roughness: 0.3 })
    );
    rotorCore.rotation.z = Math.PI / 2;
    rotorGroup.add(rotorCore);

    [-0.88, 0.88].forEach((xEnd) => {
      const endRing = new THREE.Mesh(new THREE.TorusGeometry(0.61, 0.06, 12, 28), copperMat);
      endRing.rotation.y = Math.PI / 2;
      endRing.position.x = xEnd;
      rotorGroup.add(endRing);
    });

    for (let b = 0; b < 14; b++) {
      const angle = (b / 14) * Math.PI * 2;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.055, 0.055), brassMat);
      bar.position.set(0, Math.sin(angle) * 0.66, Math.cos(angle) * 0.66);
      bar.rotation.x = angle;
      rotorGroup.add(bar);
    }

    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.18, 3.05, 20),
      new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.9, roughness: 0.15 })
    );
    shaft.rotation.z = Math.PI / 2;
    shaft.position.x = 0.25;
    rotorGroup.add(shaft);

    const keyway = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.06, 0.07), new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.8, roughness: 0.2 }));
    keyway.position.set(1.48, 0.18, 0);
    rotorGroup.add(keyway);

    // 3-Phase Current Particles (Separate particles on L1/L2/L3 forward + return paths!)
    const pGeo = new THREE.SphereGeometry(0.055, 8, 8);
    const forwardParticles = [];
    const returnParticles = [];
    for (let phaseIdx = 0; phaseIdx < 3; phaseIdx++) {
      for (let k = 0; k < 6; k++) {
        const fMesh = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: phaseColors[phaseIdx] }));
        scene.add(fMesh);
        forwardParticles.push({ mesh: fMesh, phaseIdx, offset: k / 6 });

        const rMesh = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: 0x22d3ee }));
        scene.add(rMesh);
        returnParticles.push({ mesh: rMesh, phaseIdx, offset: k / 6 });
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
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);
    // Run one deferred resize check after initial flex layout settles
    const initTimer = setTimeout(handleResize, 80);

    let animId;
    let prevNow = performance.now();
    let phaseAngleRad = 0;

    const animate = (now) => {
      const dt = Math.min(0.05, (now - prevNow) / 1000);
      prevNow = now;

      const s = stateRef.current;
      scene.background.setHex(s.isLight ? 0xf1f5f9 : 0x090e1a);
      basePlate.material.color.setHex(s.isLight ? 0xe2e8f0 : 0x0f172a);
      const speedMul = s.simSpeed || 1;
      const isStopped = s.currentStage.includes('Standby') || s.currentStage.includes('Idle') || s.currentStage.includes('Stopped');
      const isStarDelta = s.startMethod === 'star_delta';
      const isStar = isStarDelta && s.currentStage.includes('Star');
      const isDelta = isStarDelta && !isStar && !isStopped;

      // Toggle Starter Hardware Geometry by Method
      yDeltaSub.visible = isStarDelta;
      dolSub.visible = s.startMethod === 'dol';
      softSub.visible = s.startMethod === 'soft_starter';
      vfdSub.visible = s.startMethod === 'vfd';

      // Toggle 6-wire return cables (Star-Delta) vs fixed Motor Terminal Delta brass links (DOL/Soft/VFD)
      returnWireMeshes.forEach((m) => { m.visible = isStarDelta; });
      terminalLinks.forEach((link) => { link.visible = !isStarDelta; });

      // Animate KM1 / KM2(Star) / KM3(Delta) physical contactors
      if (isStarDelta) {
        km1Armature.position.z += ((isStopped ? 0.42 : 0.22) - km1Armature.position.z) * 0.18;
        km1ArmatureMat.emissiveIntensity = isStopped ? 0.05 : 0.7;

        km2StarBar.position.z += ((isStar ? 0.22 : 0.46) - km2StarBar.position.z) * 0.18;
        km2StarBarMat.emissiveIntensity = isStar ? 0.95 : 0.05;

        const deltaZ = isDelta ? 0.22 : 0.46;
        km3DeltaBars.forEach((b) => { b.position.z += (deltaZ - b.position.z) * 0.18; });
        km3DeltaMat.emissiveIntensity = isDelta ? 0.95 : 0.05;
      }

      // Soft Starter / VFD semiconductor pulse
      if (s.startMethod === 'soft_starter') {
        scrMats.forEach((m) => { m.emissiveIntensity = isStopped ? 0.08 : 0.4 + Math.min(1, s.currentMultiple * 0.25); });
      }
      if (s.startMethod === 'vfd') {
        igbtMat.emissiveIntensity = isStopped ? 0.08 : 0.55 + Math.sin(now * 0.02) * 0.25;
      }

      // Variable frequency for VFD (ramps Ns smoothly from 0 -> syncRpm!)
      const effectiveFreqRatio = s.startMethod === 'vfd' ? Math.max(0.08, s.currentRpm / Math.max(1, s.syncRpm)) : 1;
      const omegaVisual = 2 * Math.PI * (s.gridFreqHz === 60 ? 1.8 : 1.5) * effectiveFreqRatio * speedMul;
      if (!isStopped) {
        phaseAngleRad += omegaVisual * dt;
      }

      // 120°-Displaced Stator Winding Excitation
      const glowAmp = Math.min(2.2, Math.max(0.25, (s.currentMultiple || 1) * 0.35));
      statorCoils.forEach(({ mat, phaseIdx }) => {
        if (isStopped) {
          mat.emissiveIntensity = 0.05;
        } else {
          const wave = Math.abs(Math.sin(phaseAngleRad - (phaseIdx * 2 * Math.PI) / 3));
          mat.emissiveIntensity = 0.15 + wave * glowAmp * (isStar ? 0.55 : 1.0);
        }
      });

      // 3-Phase Forward & Star-Delta Return Current Particles
      const flowSpeed = isStopped ? 0 : Math.min(1.8, 0.3 + (s.currentMultiple || 1) * 0.22) * speedMul;
      forwardParticles.forEach((p) => {
        p.mesh.visible = !isStopped;
        if (!isStopped) {
          p.offset = (p.offset + flowSpeed * dt * 0.6) % 1;
          const pt = mainFeedCurves[p.phaseIdx].getPointAt(p.offset);
          p.mesh.position.copy(pt);
        }
      });
      returnParticles.forEach((p) => {
        p.mesh.visible = !isStopped && isStarDelta;
        if (!isStopped && isStarDelta) {
          p.offset = (p.offset + flowSpeed * dt * 0.6) % 1;
          const pt = returnFeedCurves[p.phaseIdx].getPointAt(p.offset);
          p.mesh.position.copy(pt);
          p.mesh.material.color.setHex(isStar ? 0x06b6d4 : 0x10b981);
        }
      });

      // Synchronous Flux Arrow (VFD ramps smoothly, fixed frequency sweeps at full Ns)
      if (!isStopped) {
        const nsVisual = (s.syncRpm / 60) * 0.32 * effectiveFreqRatio * speedMul;
        fluxGroup.rotation.x += nsVisual * dt;
      }
      if (s.currentRpm > 0) {
        const nrVisual = (s.currentRpm / 60) * 0.32 * speedMul;
        rotorGroup.rotation.x += nrVisual * dt;
      }

      controls.update();
      renderer.render(scene, camera);
      animId = requestAnimationFrame(animate);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      clearTimeout(initTimer);
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="w-full h-56 rounded-2xl border border-slate-700 bg-slate-900/80 flex items-center justify-center text-xs font-mono text-slate-300">
        WebGL 3D context unavailable. Use 2D Meters view above.
      </div>
    );
  }

  const isStar = startMethod === 'star_delta' && currentStage.includes('Star');
  const isStopped = currentStage.includes('Standby') || currentStage.includes('Idle') || currentStage.includes('Stopped');
  const vPhase = isStopped ? 0 : isStar ? 230 : 400;
  const slipPct = syncRpm > 0 ? (((syncRpm - currentRpm) / syncRpm) * 100).toFixed(1) : '0.0';

  const modeBadge = startMethod === 'star_delta'
    ? (isStar ? 'STAR (Y): 6-Wire • KM1+KM2 • 230V/coil' : isStopped ? 'STAR-DELTA: OPEN (0V)' : 'DELTA (Δ): 6-Wire • KM1+KM3 • 400V/coil')
    : startMethod === 'dol'
    ? 'DOL: 3-Wire • KM1+F2 • Motor Links in Δ (400V)'
    : startMethod === 'soft_starter'
    ? 'SOFT STARTER: 6× SCR Thyristors • 3-Wire Δ'
    : 'VFD: Rectifier → 565V DC → 6× IGBT PWM (V/f)';

  return (
    <div className={`relative w-full h-full min-h-[290px] rounded-2xl border overflow-hidden shadow-2xl ${
      isLight ? 'bg-linear-to-b from-slate-100 to-slate-200 border-slate-300' : 'bg-linear-to-b from-[#070B14] to-[#0C1322] border-[#1E293B]'
    }`}>
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      <div className="absolute top-2.5 left-2.5 pr-24 flex flex-wrap items-center gap-1.5 pointer-events-none font-mono text-[11px]">
        <span className={`px-2 py-0.5 rounded-lg border font-bold backdrop-blur-md ${
          isLight ? 'bg-white/90 text-slate-800 border-slate-300' : 'bg-[#0B101D]/90 text-slate-200 border-[#26324A]'
        }`}>
          <Box className="w-3 h-3 inline mr-1 text-cyan-400" />
          3D Physics
        </span>
        <span className={`px-2 py-0.5 rounded-lg border font-bold backdrop-blur-md ${
          isStar
            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
            : isStopped
            ? 'bg-slate-800/80 text-slate-400 border-slate-700'
            : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
        }`}>
          {modeBadge}
        </span>
        <span className={`px-2 py-0.5 rounded-lg border font-bold backdrop-blur-md ${
          isLight ? 'bg-white/90 text-blue-700 border-blue-200' : 'bg-[#0B101D]/90 text-sky-300 border-sky-500/30'
        }`}>
          Ns={syncRpm} • Nr={currentRpm} RPM (s={slipPct}%)
        </span>
      </div>

      <button
        type="button"
        onClick={resetCamera}
        title="Reset 3D Camera (Drag to Orbit, Scroll to Zoom)"
        className={`absolute top-2.5 right-2.5 px-2 py-1 rounded-lg border text-[11px] font-mono font-bold flex items-center gap-1 cursor-pointer transition-colors ${
          isLight
            ? 'bg-white/90 hover:bg-slate-100 text-slate-700 border-slate-300'
            : 'bg-[#0B101D]/90 hover:bg-[#161F33] text-slate-300 border-[#26324A]'
        }`}
      >
        <RotateCcw className="w-3 h-3" />
        <span>Reset 3D</span>
      </button>

      <div className={`absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[10px] font-mono pointer-events-none px-2 py-1 rounded-lg backdrop-blur-sm ${
        isLight ? 'bg-white/75 text-slate-700' : 'bg-[#080B12]/75 text-slate-300'
      }`}>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" />L1 (U1)</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-amber-500" />L2 (V1)</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500" />L3 (W1)</span>
          {startMethod === 'star_delta' && (
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-cyan-400" />W2/U2/V2 Return</span>
          )}
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-sky-400" />Flux Ns</span>
        </div>
        <span className="hidden sm:inline opacity-80">Drag to rotate 3D • Scroll to zoom</span>
      </div>
    </div>
  );
}
