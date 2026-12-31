import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface FCMStadium3DProps {
  className?: string;
  size?: number;
  autoRotate?: boolean;
  interactive?: boolean;
  glow?: boolean;
}

/**
 * Detailed architectural 3D model of the Avnet Arena (MDCC-Arena), home of 1. FC Magdeburg.
 * Key real-world characteristics:
 * - Closed rectangular bowl with chamfered corner joints
 * - Iconic royal-blue & white seating tiers with concrete Mundlöcher (vomitories)
 * - Nordtribüne (Block U) standing terrace + West Haupttribüne VIP glass box deck
 * - Perimeter advertising boards, corner flags, dugouts & real goal frames with nets
 * - Cantilevered white/silver roof with exposed steel truss ribs & corner LED scoreboards
 * - Concrete exterior structural columns, glass concourse band & blue upper cladding
 */
export function FCMStadium3D({
  className = '',
  size = 180,
  autoRotate = true,
  interactive = false,
  glow = true,
}: FCMStadium3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || size;
    const height = container.clientHeight || size;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(6.4, 4.9, 7.2);
    camera.lookAt(0, 0.2, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'default',
      });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    container.appendChild(renderer.domElement);

    // Floodlight twilight lighting
    const hemi = new THREE.HemisphereLight(0xeef6ff, 0x16202a, 0.9);
    scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff8e7, 1.5);
    sun.position.set(8, 12, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    sun.shadow.camera.near = 2;
    sun.shadow.camera.far = 26;
    sun.shadow.camera.left = -5.5;
    sun.shadow.camera.right = 5.5;
    sun.shadow.camera.top = 5.5;
    sun.shadow.camera.bottom = -5.5;
    sun.shadow.bias = -0.001;
    scene.add(sun);

    const fillCool = new THREE.DirectionalLight(0x60a5fa, 0.75);
    fillCool.position.set(-7, 5, -6);
    scene.add(fillCool);

    // Interior floodlight glow onto pitch
    const pitchGlow = new THREE.PointLight(0xffffff, 2.2, 10);
    pitchGlow.position.set(0, 2.6, 0);
    scene.add(pitchGlow);

    const root = new THREE.Group();
    scene.add(root);

    // Materials
    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85, metalness: 0.05 });
    const concreteDarkMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9, metalness: 0.05 });
    const plinthMat = new THREE.MeshStandardMaterial({ color: 0x1f2622, roughness: 0.92, metalness: 0.04 });
    const fcmBlue = new THREE.MeshStandardMaterial({ color: 0x004e9e, roughness: 0.45, metalness: 0.15 });
    const fcmDeepBlue = new THREE.MeshStandardMaterial({ color: 0x003366, roughness: 0.55, metalness: 0.15 });
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x0f2744,
      roughness: 0.12,
      metalness: 0.78,
    });
    const roofSheetMat = new THREE.MeshStandardMaterial({
      color: 0xe5e7eb,
      roughness: 0.38,
      metalness: 0.35,
    });
    const roofUnderMat = new THREE.MeshStandardMaterial({
      color: 0x475569,
      roughness: 0.65,
      metalness: 0.45,
    });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.4, metalness: 0.7 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.5 });
    const seatBlueMat = new THREE.MeshStandardMaterial({ color: 0x0b5ec2, roughness: 0.7 });

    // Concrete plaza ground base
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.16, 5.4), plinthMat);
    plaza.position.y = -0.14;
    plaza.receiveShadow = true;
    root.add(plaza);

    // Subtle paved walkway apron around stadium
    const apron = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.04, 4.4), new THREE.MeshStandardMaterial({ color: 0x475056, roughness: 0.95 }));
    apron.position.y = -0.05;
    apron.receiveShadow = true;
    root.add(apron);

    // Subtle green lawn patches outside corners
    const lawnMat = new THREE.MeshStandardMaterial({ color: 0x204d2c, roughness: 0.95 });
    const lawnPositions: Array<[number, number]> = [
      [-2.85, -2.15], [2.85, -2.15], [-2.85, 2.15], [2.85, 2.15],
    ];
    for (const [lx, lz] of lawnPositions) {
      const lawn = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.03, 0.65), lawnMat);
      lawn.position.set(lx, -0.045, lz);
      lawn.receiveShadow = true;
      root.add(lawn);
    }

    // Track/apron surround right around pitch
    const pitchApron = new THREE.Mesh(
      new THREE.PlaneGeometry(4.0, 2.75),
      new THREE.MeshStandardMaterial({ color: 0x1a2c40, roughness: 0.85 })
    );
    pitchApron.rotation.x = -Math.PI / 2;
    pitchApron.position.y = -0.01;
    pitchApron.receiveShadow = true;
    root.add(pitchApron);

    // High-detail procedural football pitch texture
    const pitchCanvas = document.createElement('canvas');
    pitchCanvas.width = 1024;
    pitchCanvas.height = 680;
    const pctx = pitchCanvas.getContext('2d');
    if (pctx) {
      const stripes = 18;
      const sw = pitchCanvas.width / stripes;
      for (let i = 0; i < stripes; i++) {
        pctx.fillStyle = i % 2 === 0 ? '#1d7e3f' : '#186d35';
        pctx.fillRect(i * sw, 0, sw + 1, pitchCanvas.height);
      }
      // Subtle pitch surround border
      pctx.strokeStyle = 'rgba(255,255,255,0.92)';
      pctx.lineWidth = 6;
      pctx.strokeRect(48, 38, pitchCanvas.width - 96, pitchCanvas.height - 76);
      // Halfway line
      pctx.beginPath();
      pctx.moveTo(pitchCanvas.width / 2, 38);
      pctx.lineTo(pitchCanvas.width / 2, pitchCanvas.height - 38);
      pctx.stroke();
      // Center circle & spot
      pctx.beginPath();
      pctx.arc(pitchCanvas.width / 2, pitchCanvas.height / 2, 76, 0, Math.PI * 2);
      pctx.stroke();
      pctx.fillStyle = '#fff';
      pctx.beginPath();
      pctx.arc(pitchCanvas.width / 2, pitchCanvas.height / 2, 7, 0, Math.PI * 2);
      pctx.fill();
      // Penalty areas & 6-yard boxes
      pctx.strokeRect(48, 168, 148, 344);
      pctx.strokeRect(pitchCanvas.width - 196, 168, 148, 344);
      pctx.strokeRect(48, 250, 56, 180);
      pctx.strokeRect(pitchCanvas.width - 104, 250, 56, 180);
      // Penalty spots + arcs
      pctx.beginPath();
      pctx.arc(146, pitchCanvas.height / 2, 5, 0, Math.PI * 2);
      pctx.arc(pitchCanvas.width - 146, pitchCanvas.height / 2, 5, 0, Math.PI * 2);
      pctx.fill();
      pctx.beginPath();
      pctx.arc(146, pitchCanvas.height / 2, 70, -0.68, 0.68);
      pctx.stroke();
      pctx.beginPath();
      pctx.arc(pitchCanvas.width - 146, pitchCanvas.height / 2, 70, Math.PI - 0.68, Math.PI + 0.68);
      pctx.stroke();
    }
    const pitchTex = new THREE.CanvasTexture(pitchCanvas);
    pitchTex.colorSpace = THREE.SRGBColorSpace;
    const pitch = new THREE.Mesh(
      new THREE.PlaneGeometry(3.45, 2.3),
      new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 0.88 })
    );
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.y = 0.005;
    pitch.receiveShadow = true;
    root.add(pitch);

    // Real Goals with posts & subtle nets
    const netMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.42,
      wireframe: true,
    });
    const addGoal = (gx: number, facingRight: boolean) => {
      const g = new THREE.Group();
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 6), whiteMat);
      postL.position.set(0, 0.07, -0.17);
      const postR = postL.clone();
      postR.position.z = 0.17;
      const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 6), whiteMat);
      crossbar.rotation.x = Math.PI / 2;
      crossbar.position.set(0, 0.14, 0);
      const net = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.33), netMat);
      net.position.set(facingRight ? -0.055 : 0.055, 0.068, 0);
      g.add(postL, postR, crossbar, net);
      g.position.set(gx, 0, 0);
      root.add(g);
    };
    addGoal(-1.55, false);
    addGoal(1.55, true);

    // Corner flags
    const flagMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    for (const [fx, fz] of [[-1.56, -1.03], [1.56, -1.03], [-1.56, 1.03], [1.56, 1.03]]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 5), whiteMat);
      pole.position.set(fx, 0.045, fz);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.03, 0.005), flagMat);
      flag.position.set(fx + 0.02, 0.075, fz);
      root.add(pole, flag);
    }

    // Perimeter LED advertising boards (blue/white)
    const adMat = new THREE.MeshStandardMaterial({ color: 0x0057b8, emissive: 0x002d62, emissiveIntensity: 0.45, roughness: 0.4 });
    const adLong1 = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.08, 0.03), adMat);
    adLong1.position.set(0, 0.04, -1.24);
    const adLong2 = adLong1.clone();
    adLong2.position.z = 1.24;
    const adShort1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.08, 2.48), adMat);
    adShort1.position.set(-1.74, 0.04, 0);
    const adShort2 = adShort1.clone();
    adShort2.position.x = 1.74;
    root.add(adLong1, adLong2, adShort1, adShort2);

    // Team dugouts on Haupttribüne side (West/Back)
    for (const dx of [-0.45, 0.45]) {
      const dugout = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.1), glassMat);
      dugout.position.set(dx, 0.05, -1.16);
      root.add(dugout);
    }

    // Procedural seating texture with crisp rows, aisles & white Block U contrast stripe
    const makeSeatingTex = (hasWhiteBand: boolean, isEndStand: boolean) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 192;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#094ea1';
        ctx.fillRect(0, 0, c.width, c.height);
        // Horizontal seat rows
        for (let r = 0; r < 24; r++) {
          ctx.fillStyle = r % 2 === 0 ? '#0b5ec2' : '#084794';
          ctx.fillRect(0, r * 8, c.width, 5);
        }
        // Iconic white lettering / band effect (clean geometric, authentic stand look)
        if (hasWhiteBand) {
          ctx.fillStyle = 'rgba(241,245,249,0.88)';
          ctx.fillRect(isEndStand ? 70 : 90, 88, c.width - (isEndStand ? 140 : 180), 16);
          ctx.fillStyle = '#094ea1';
          for (let gx = isEndStand ? 92 : 112; gx < c.width - 96; gx += 26) {
            ctx.fillRect(gx, 88, 6, 16);
          }
        }
        // Vertical concrete stairways (Blocktrennung)
        ctx.fillStyle = '#94a3b8';
        for (let x = 56; x < c.width; x += 64) {
          ctx.fillRect(x, 0, 5, c.height);
        }
        // Dark concrete vomitories (Mundlöcher)
        ctx.fillStyle = '#0f172a';
        for (let x = 80; x < c.width - 40; x += 116) {
          ctx.fillRect(x, 124, 24, 26);
        }
        // Concrete front parapet wall
        ctx.fillStyle = '#cbd5e1';
        ctx.fillRect(0, c.height - 10, c.width, 10);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const sideTex = makeSeatingTex(true, false);
    const endTex = makeSeatingTex(true, true);

    // Build realistic tiered stand with sloped seating bowl, outer columns, VIP glass band & roof trusses
    const addStand = (
      x: number,
      z: number,
      length: number,
      depth: number,
      rotY: number,
      opts: { isMainStand?: boolean; isEnd?: boolean }
    ) => {
      const stand = new THREE.Group();
      stand.position.set(x, 0, z);
      stand.rotation.y = rotY;

      // Exterior concrete lower wall
      const baseWall = new THREE.Mesh(new THREE.BoxGeometry(length, 0.38, 0.16), concreteMat);
      baseWall.position.set(0, 0.19, -depth / 2 + 0.08);
      baseWall.castShadow = true;
      baseWall.receiveShadow = true;
      stand.add(baseWall);

      // Glass concourse / VIP band on exterior
      const concourseGlass = new THREE.Mesh(new THREE.BoxGeometry(length - 0.04, 0.24, 0.13), glassMat);
      concourseGlass.position.set(0, 0.5, -depth / 2 + 0.08);
      stand.add(concourseGlass);

      // Upper royal-blue cladding panel (iconic Avnet Arena silhouette!)
      const upperBlue = new THREE.Mesh(new THREE.BoxGeometry(length + 0.02, 0.42, 0.16), fcmBlue);
      upperBlue.position.set(0, 0.83, -depth / 2 + 0.08);
      upperBlue.castShadow = true;
      stand.add(upperBlue);

      // Exterior vertical structural concrete columns
      const cols = Math.max(5, Math.floor(length / 0.48));
      for (let i = 0; i <= cols; i++) {
        const cx = -length / 2 + (i / cols) * length;
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.18, 0.11), concreteMat);
        col.position.set(cx, 0.59, -depth / 2);
        col.castShadow = true;
        stand.add(col);
      }

      // Solid sloped seating bowl (wedge box tilted toward pitch)
      const bowlShape = new THREE.BoxGeometry(length - 0.02, 0.18, depth * 1.12);
      const seatMat = new THREE.MeshStandardMaterial({
        map: opts.isEnd ? endTex : sideTex,
        roughness: 0.72,
      });
      const bowl = new THREE.Mesh(bowlShape, [
        concreteDarkMat,
        concreteDarkMat,
        seatMat,
        concreteDarkMat,
        fcmDeepBlue,
        fcmDeepBlue,
      ]);
      bowl.position.set(0, 0.48, 0.06);
      bowl.rotation.x = 0.54;
      bowl.castShadow = true;
      bowl.receiveShadow = true;
      stand.add(bowl);

      // Solid under-bowl concrete backing block so no light leaks underneath
      const backing = new THREE.Mesh(new THREE.BoxGeometry(length - 0.04, 0.52, depth * 0.42), concreteDarkMat);
      backing.position.set(0, 0.26, -depth * 0.22);
      stand.add(backing);

      // West Haupttribüne VIP skybox glass ribbon + press boxes
      if (opts.isMainStand) {
        const vipWall = new THREE.Mesh(new THREE.BoxGeometry(length * 0.88, 0.22, 0.16), glassMat);
        vipWall.position.set(0, 0.94, -depth * 0.24);
        stand.add(vipWall);
        const vipFrame = new THREE.Mesh(new THREE.BoxGeometry(length * 0.9, 0.05, 0.18), whiteMat);
        vipFrame.position.set(0, 1.06, -depth * 0.24);
        stand.add(vipFrame);
      }

      // Cantilevered steel roof deck (subtle outward upward tilt like the real arena)
      const roofW = length + 0.16;
      const roofD = depth * 1.38;
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(roofW, 0.065, roofD),
        [steelMat, steelMat, roofSheetMat, roofUnderMat, steelMat, steelMat]
      );
      roof.position.set(0, 1.24, 0.18);
      roof.rotation.x = 0.07;
      roof.castShadow = true;
      roof.receiveShadow = true;
      stand.add(roof);

      // Blue fascia strip on inner edge facing the pitch
      const innerFascia = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.06, 0.045), seatBlueMat);
      innerFascia.position.set(0, 1.2, 0.18 + roofD / 2);
      stand.add(innerFascia);

      // Outer white steel edge trim
      const outerFascia = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.08, 0.05), whiteMat);
      outerFascia.position.set(0, 1.29, 0.18 - roofD / 2);
      stand.add(outerFascia);

      // Exposed steel roof truss ribs on top
      const trussCount = Math.max(4, Math.floor(length / 0.62));
      for (let i = 0; i <= trussCount; i++) {
        const tx = -length / 2 + (i / trussCount) * length;
        const truss = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.11, roofD * 0.96), steelMat);
        truss.position.set(tx, 1.31, 0.18);
        truss.rotation.x = 0.07;
        truss.castShadow = true;
        stand.add(truss);
      }

      // Subtle warm/white LED floodlight bar hanging under roof lip
      const lightBar = new THREE.Mesh(
        new THREE.BoxGeometry(length * 0.8, 0.025, 0.03),
        new THREE.MeshBasicMaterial({ color: 0xf8fafc })
      );
      lightBar.position.set(0, 1.15, 0.18 + roofD * 0.44);
      stand.add(lightBar);

      root.add(stand);
    };

    // Main West Stand (Haupttribüne), East Stand (Gegengerade), North (Block U), South
    addStand(0, -1.62, 3.88, 0.82, 0, { isMainStand: true });
    addStand(0, 1.62, 3.88, 0.82, Math.PI, {});
    addStand(-2.14, 0, 2.74, 0.78, Math.PI / 2, { isEnd: true });
    addStand(2.14, 0, 2.74, 0.78, -Math.PI / 2, { isEnd: true });

    // Closed chamfered architectural corners + interior video scoreboards
    const cornerData: Array<{ x: number; z: number; rot: number; hasScreen: boolean }> = [
      { x: -1.98, z: -1.46, rot: Math.PI / 4, hasScreen: true },
      { x: 1.98, z: -1.46, rot: -Math.PI / 4, hasScreen: false },
      { x: -1.98, z: 1.46, rot: (3 * Math.PI) / 4, hasScreen: false },
      { x: 1.98, z: 1.46, rot: (-3 * Math.PI) / 4, hasScreen: true },
    ];
    for (const cd of cornerData) {
      const corner = new THREE.Group();
      corner.position.set(cd.x, 0, cd.z);
      corner.rotation.y = cd.rot;

      const cWall = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.06, 0.62), concreteMat);
      cWall.position.y = 0.53;
      cWall.castShadow = true;
      corner.add(cWall);

      const cBand = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.36, 0.64), fcmBlue);
      cBand.position.y = 0.82;
      corner.add(cBand);

      const cRoof = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.08, 0.9), roofSheetMat);
      cRoof.position.set(0, 1.24, 0.06);
      cRoof.castShadow = true;
      corner.add(cRoof);

      // LED Video Scoreboard suspended in two diagonal corners (just like the real arena!)
      if (cd.hasScreen) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.04), concreteDarkMat);
        frame.position.set(0, 1.0, 0.38);
        const screen = new THREE.Mesh(
          new THREE.PlaneGeometry(0.4, 0.19),
          new THREE.MeshBasicMaterial({ color: 0x0b66c3 })
        );
        screen.position.set(0, 1.0, 0.405);
        corner.add(frame, screen);
      }

      root.add(corner);
    }

    // Pointer drag orbit (horizontal + slight vertical tilt)
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotY = -0.45;
    let currentRotY = -0.45;
    let targetElev = 4.9;
    let currentElev = 4.9;

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || !isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      targetRotY += dx * 0.011;
      targetElev = Math.max(2.4, Math.min(8.6, targetElev + dy * 0.03));
    };
    const onPointerUp = () => {
      isDragging = false;
    };

    const el = renderer.domElement;
    if (interactive) {
      el.style.cursor = 'grab';
      el.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    }

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (autoRotate && !isDragging) targetRotY += 0.004;
      currentRotY += (targetRotY - currentRotY) * 0.08;
      currentElev += (targetElev - currentElev) * 0.08;
      root.rotation.y = currentRotY;
      camera.position.set(0, currentElev, 9.2);
      camera.lookAt(0, 0.22, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      if (interactive) {
        el.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
      }
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    };
  }, [size, autoRotate, interactive]);

  return (
    <div
      ref={containerRef}
      className={`relative ${glow ? 'drop-shadow-[0_0_24px_rgba(0,82,165,0.45)]' : ''} ${className}`}
      style={{ width: '100%', height: size }}
      aria-label="Realistisches 3D-Modell der Avnet Arena (1. FC Magdeburg)"
    />
  );
}
