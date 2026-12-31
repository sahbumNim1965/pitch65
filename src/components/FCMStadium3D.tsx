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
 * Stylized architectural 3D model of the Avnet Arena (MDCC-Arena), home of 1. FC Magdeburg.
 * Built procedurally in Three.js so it stays ultra-lightweight (~few KB) and sharp on iPhone.
 * Features:
 * - Iconic rectangular bowl with chamfered roof corners
 * - Royal blue & white tiered stands with pitch-side seating
 * - Striped lush green turf with crisp white pitch markings
 * - Characteristic white/silver steel roof overhang & blue outer facade ribs
 * - Corner floodlight accents & subtle floating ground plinth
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

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(5.4, 4.4, 6.2);
    camera.lookAt(0, 0.15, 0);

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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // Lighting — stadium twilight look with royal blue rim light
    const ambient = new THREE.AmbientLight(0xdbeafe, 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
    keyLight.position.set(6, 10, 5);
    scene.add(keyLight);

    const rimBlue = new THREE.DirectionalLight(0x38bdf8, 1.15);
    rimBlue.position.set(-6, 4, -5);
    scene.add(rimBlue);

    const warmPitch = new THREE.PointLight(0xe0f2fe, 1.8, 12);
    warmPitch.position.set(0, 3.2, 0);
    scene.add(warmPitch);

    const root = new THREE.Group();
    scene.add(root);

    // Base plinth (subtle floating dark disc / chamfered plate)
    const baseGeo = new THREE.BoxGeometry(5.2, 0.14, 3.9);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x0b1629,
      roughness: 0.65,
      metalness: 0.35,
    });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.y = -0.1;
    root.add(base);

    // Glowing blue edge ring around base
    const trimGeo = new THREE.BoxGeometry(5.28, 0.035, 3.98);
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0x0066cc,
      emissive: 0x0052a5,
      emissiveIntensity: 0.75,
      roughness: 0.3,
    });
    const trim = new THREE.Mesh(trimGeo, trimMat);
    trim.position.y = -0.17;
    root.add(trim);

    // Procedural striped pitch canvas texture
    const pitchCanvas = document.createElement('canvas');
    pitchCanvas.width = 512;
    pitchCanvas.height = 340;
    const pctx = pitchCanvas.getContext('2d');
    if (pctx) {
      const stripes = 12;
      const sw = pitchCanvas.width / stripes;
      for (let i = 0; i < stripes; i++) {
        pctx.fillStyle = i % 2 === 0 ? '#1f7a3d' : '#186632';
        pctx.fillRect(i * sw, 0, sw + 1, pitchCanvas.height);
      }
      // Pitch border margin
      pctx.strokeStyle = 'rgba(255,255,255,0.92)';
      pctx.lineWidth = 4;
      pctx.strokeRect(24, 20, pitchCanvas.width - 48, pitchCanvas.height - 40);
      // Halfway line
      pctx.beginPath();
      pctx.moveTo(pitchCanvas.width / 2, 20);
      pctx.lineTo(pitchCanvas.width / 2, pitchCanvas.height - 20);
      pctx.stroke();
      // Center circle
      pctx.beginPath();
      pctx.arc(pitchCanvas.width / 2, pitchCanvas.height / 2, 42, 0, Math.PI * 2);
      pctx.stroke();
      // Center spot
      pctx.fillStyle = '#ffffff';
      pctx.beginPath();
      pctx.arc(pitchCanvas.width / 2, pitchCanvas.height / 2, 4, 0, Math.PI * 2);
      pctx.fill();
      // Penalty boxes
      pctx.strokeRect(24, 90, 74, 160);
      pctx.strokeRect(pitchCanvas.width - 98, 90, 74, 160);
      pctx.strokeRect(24, 128, 30, 84);
      pctx.strokeRect(pitchCanvas.width - 54, 128, 30, 84);
    }
    const pitchTex = new THREE.CanvasTexture(pitchCanvas);
    pitchTex.colorSpace = THREE.SRGBColorSpace;
    const pitchMat = new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 0.85 });
    const pitch = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.0), pitchMat);
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.y = 0.01;
    root.add(pitch);

    // Outer stadium facade (blue-white Avnet Arena walls)
    const fcmBlue = new THREE.MeshStandardMaterial({
      color: 0x0052a5,
      roughness: 0.4,
      metalness: 0.25,
    });
    const fcmBrightBlue = new THREE.MeshStandardMaterial({
      color: 0x1d7be0,
      roughness: 0.35,
      metalness: 0.2,
    });
    const fcmWhite = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.45,
      metalness: 0.15,
    });
    const roofMat = new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      roughness: 0.32,
      metalness: 0.45,
    });
    const darkSteel = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.5,
      metalness: 0.6,
    });

    // Helper to build a tiered stand with outer blue cladding and angled seating
    const addStand = (
      x: number,
      z: number,
      length: number,
      depth: number,
      rotY: number,
      isEndStand: boolean
    ) => {
      const stand = new THREE.Group();
      stand.position.set(x, 0, z);
      stand.rotation.y = rotY;

      // Outer facade box (lower white base + upper FCM blue cladding)
      const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(length, 0.32, depth), fcmWhite);
      lowerWall.position.set(0, 0.16, 0);
      stand.add(lowerWall);

      const upperWall = new THREE.Mesh(new THREE.BoxGeometry(length + 0.04, 0.56, depth * 0.92), fcmBlue);
      upperWall.position.set(0, 0.56, -depth * 0.03);
      stand.add(upperWall);

      // Sloped blue/white seating steps inside
      const steps = 4;
      for (let i = 0; i < steps; i++) {
        const mat = i === 1 || (isEndStand && i === 2) ? fcmWhite : fcmBrightBlue;
        const step = new THREE.Mesh(new THREE.BoxGeometry(length - 0.1, 0.16, depth * 0.24), mat);
        step.position.set(0, 0.09 + i * 0.15, depth * 0.42 - i * (depth * 0.18));
        stand.add(step);
      }

      // Roof deck sloping slightly inward
      const roof = new THREE.Mesh(new THREE.BoxGeometry(length + 0.22, 0.08, depth * 1.18), roofMat);
      roof.position.set(0, 1.04, depth * 0.08);
      roof.rotation.x = 0.06;
      stand.add(roof);

      // Signature blue roof fascia strip along inner edge
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(length + 0.22, 0.07, 0.06), fcmBrightBlue);
      fascia.position.set(0, 0.99, depth * 0.66);
      stand.add(fascia);

      // Outer vertical architectural ribs
      const ribCount = Math.max(4, Math.floor(length / 0.55));
      for (let i = 0; i <= ribCount; i++) {
        const rx = -length / 2 + (i / ribCount) * length;
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.96, 0.09), darkSteel);
        rib.position.set(rx, 0.54, -depth * 0.5);
        stand.add(rib);
      }

      root.add(stand);
    };

    // North & South stands (Nordtribüne / Südtribüne) + East & West stands
    addStand(0, -1.38, 3.65, 0.68, 0, false); // back side
    addStand(0, 1.38, 3.65, 0.68, Math.PI, false); // front side
    addStand(-1.92, 0, 2.55, 0.64, Math.PI / 2, true); // Nordtribüne (short side)
    addStand(1.92, 0, 2.55, 0.64, -Math.PI / 2, true); // Südtribüne (short side)

    // Corner towers / chamfered connectors + subtle glowing floodlight strips
    const corners: Array<[number, number]> = [
      [-1.78, -1.24],
      [1.78, -1.24],
      [-1.78, 1.24],
      [1.78, 1.24],
    ];
    for (const [cx, cz] of corners) {
      const pylon = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.06, 8), fcmBlue);
      pylon.position.set(cx, 0.53, cz);
      root.add(pylon);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.09, 8), roofMat);
      cap.position.set(cx, 1.08, cz);
      root.add(cap);

      // Floodlight glow bar on top inside corner
      const lightBar = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.05, 0.06),
        new THREE.MeshBasicMaterial({ color: 0xe0f2fe })
      );
      lightBar.position.set(cx * 0.9, 1.15, cz * 0.88);
      lightBar.lookAt(0, 0, 0);
      root.add(lightBar);
    }

    // Subtle pointer drag rotation when interactive
    let isDragging = false;
    let lastX = 0;
    let targetRotY = -0.35;
    let currentRotY = -0.35;
    let targetRotX = 0.06;

    const onPointerDown = (e: PointerEvent) => {
      if (!interactive) return;
      isDragging = true;
      lastX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!interactive || !isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      targetRotY += dx * 0.012;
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
    let t = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      t += 0.01;
      if (autoRotate && !isDragging) {
        targetRotY += 0.0055;
      }
      currentRotY += (targetRotY - currentRotY) * 0.08;
      root.rotation.y = currentRotY;
      root.rotation.x = targetRotX + Math.sin(t * 1.1) * 0.018;
      root.position.y = Math.sin(t * 1.4) * 0.04;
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
      className={`relative ${glow ? 'drop-shadow-[0_0_26px_rgba(0,112,209,0.55)]' : ''} ${className}`}
      style={{ width: '100%', height: size }}
      aria-label="3D-Modell der Avnet Arena (1. FC Magdeburg)"
    />
  );
}
