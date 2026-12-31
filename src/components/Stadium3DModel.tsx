import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { Stadium } from '../types';

export type StadiumArchitecture = 'fcm-custom' | 'oval' | 'bowl' | 'classic';

const OVAL_IDS = new Set([
  'fcb',
  'bsc',
  'svw',
  'vfb',
  'sge',
  'b04',
  'rbl',
  'fcn',
  'h96',
  'hav',
  'fch-hansa',
  'ebs',
  'wob',
  'm05',
  'fca',
]);

const CLASSIC_IDS = new Set([
  'fcu',
  'osn',
  'boc',
  'rwe',
  'fck',
  'fce',
  'sgf',
  'svd',
  'ksv',
  'dsc',
  'scp06',
  'scv',
  'vik',
  'fck-koeln',
  'sg',
  'vfb2',
  'tsg2',
  'svm',
  'fwk',
  'sve',
]);

export function getStadiumArchitecture(stadium: Stadium): StadiumArchitecture {
  if (stadium.isFCM) return 'fcm-custom';
  if (OVAL_IDS.has(stadium.id)) return 'oval';
  if (CLASSIC_IDS.has(stadium.id)) return 'classic';
  return 'bowl';
}

interface Stadium3DModelProps {
  stadium: Stadium;
  size?: number;
  autoRotate?: boolean;
  interactive?: boolean;
}

/**
 * Modular 3D Stadium Engine for ALL 56 German clubs (1.–3. Liga)
 * PLUS an extra-detailed custom architectural model of the Avnet Arena (1. FC Magdeburg).
 */
export function Stadium3DModel({
  stadium,
  size = 220,
  autoRotate = true,
  interactive = true,
}: Stadium3DModelProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || size;
    const height = container.clientHeight || size;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(31, width / height, 0.1, 100);
    camera.position.set(0, 5.1, 9.6);
    camera.lookAt(0, 0.25, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.14;
    container.appendChild(renderer.domElement);

    // Architectural daylight / floodlight lighting
    scene.add(new THREE.HemisphereLight(0xffffff, 0x161616, 0.88));
    const key = new THREE.DirectionalLight(0xffffff, 1.55);
    key.position.set(8, 13, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.left = -6;
    key.shadow.camera.right = 6;
    key.shadow.camera.top = 6;
    key.shadow.camera.bottom = -6;
    key.shadow.bias = -0.001;
    scene.add(key);

    const rim = new THREE.DirectionalLight(
      new THREE.Color(stadium.isFCM ? '#60a5fa' : stadium.colors[0]),
      0.55
    );
    rim.position.set(-7, 5, -6);
    scene.add(rim);

    const pitchLight = new THREE.PointLight(0xffffff, 1.8, 10);
    pitchLight.position.set(0, 2.7, 0);
    scene.add(pitchLight);

    const root = new THREE.Group();
    scene.add(root);

    const arch = getStadiumArchitecture(stadium);
    const primaryHex = new THREE.Color(stadium.colors[0]);
    const secondaryHex = new THREE.Color(stadium.colors[1]);

    // Shared detailed pitch texture
    const pitchCanvas = document.createElement('canvas');
    pitchCanvas.width = 1024;
    pitchCanvas.height = 680;
    const pctx = pitchCanvas.getContext('2d');
    if (pctx) {
      const stripes = 18;
      const sw = pitchCanvas.width / stripes;
      for (let i = 0; i < stripes; i++) {
        pctx.fillStyle = i % 2 === 0 ? '#1d7e3f' : '#176b34';
        pctx.fillRect(i * sw, 0, sw + 1, pitchCanvas.height);
      }
      pctx.strokeStyle = 'rgba(255,255,255,0.94)';
      pctx.lineWidth = 6;
      pctx.strokeRect(48, 38, pitchCanvas.width - 96, pitchCanvas.height - 76);
      pctx.beginPath();
      pctx.moveTo(pitchCanvas.width / 2, 38);
      pctx.lineTo(pitchCanvas.width / 2, pitchCanvas.height - 38);
      pctx.stroke();
      pctx.beginPath();
      pctx.arc(pitchCanvas.width / 2, pitchCanvas.height / 2, 76, 0, Math.PI * 2);
      pctx.stroke();
      pctx.fillStyle = '#fff';
      pctx.beginPath();
      pctx.arc(pitchCanvas.width / 2, pitchCanvas.height / 2, 7, 0, Math.PI * 2);
      pctx.fill();
      pctx.strokeRect(48, 168, 148, 344);
      pctx.strokeRect(pitchCanvas.width - 196, 168, 148, 344);
      pctx.strokeRect(48, 250, 56, 180);
      pctx.strokeRect(pitchCanvas.width - 104, 250, 56, 180);
      pctx.beginPath();
      pctx.arc(146, pitchCanvas.height / 2, 5, 0, Math.PI * 2);
      pctx.arc(pitchCanvas.width - 146, pitchCanvas.height / 2, 5, 0, Math.PI * 2);
      pctx.fill();
    }
    const pitchTex = new THREE.CanvasTexture(pitchCanvas);
    pitchTex.colorSpace = THREE.SRGBColorSpace;

    const concreteMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.85, metalness: 0.05 });
    const darkConcrete = new THREE.MeshStandardMaterial({ color: 0x2a2f35, roughness: 0.9 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.35, metalness: 0.72 });
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0d1b2a, roughness: 0.12, metalness: 0.85 });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.36, metalness: 0.32 });
    const roofUnder = new THREE.MeshStandardMaterial({ color: 0x3f4750, roughness: 0.7, metalness: 0.4 });
    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.45 });
    const clubMat = new THREE.MeshStandardMaterial({ color: primaryHex, roughness: 0.5, metalness: 0.12 });
    const secMat = new THREE.MeshStandardMaterial({ color: secondaryHex, roughness: 0.55 });

    // Ground plaza
    const plaza = new THREE.Mesh(
      new THREE.BoxGeometry(6.8, 0.16, 5.4),
      new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.95 })
    );
    plaza.position.y = -0.14;
    plaza.receiveShadow = true;
    root.add(plaza);

    const apron = new THREE.Mesh(
      new THREE.BoxGeometry(5.9, 0.04, 4.5),
      new THREE.MeshStandardMaterial({ color: 0x32373b, roughness: 0.94 })
    );
    apron.position.y = -0.05;
    apron.receiveShadow = true;
    root.add(apron);

    const pitch = new THREE.Mesh(
      new THREE.PlaneGeometry(3.42, 2.28),
      new THREE.MeshStandardMaterial({ map: pitchTex, roughness: 0.88 })
    );
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.y = 0.006;
    pitch.receiveShadow = true;
    root.add(pitch);

    // Real goals with nets
    const netMat = new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.42, wireframe: true });
    const addGoal = (gx: number, right: boolean) => {
      const g = new THREE.Group();
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 6), whiteMat);
      postL.position.set(0, 0.07, -0.17);
      const postR = postL.clone();
      postR.position.z = 0.17;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.36, 6), whiteMat);
      bar.rotation.x = Math.PI / 2;
      bar.position.set(0, 0.14, 0);
      const net = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.33), netMat);
      net.position.set(right ? -0.055 : 0.055, 0.068, 0);
      g.add(postL, postR, bar, net);
      g.position.set(gx, 0, 0);
      root.add(g);
    };
    addGoal(-1.54, false);
    addGoal(1.54, true);

    // Corner flags
    for (const [fx, fz] of [[-1.55, -1.02], [1.55, -1.02], [-1.55, 1.02], [1.55, 1.02]]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.09, 5), whiteMat);
      pole.position.set(fx, 0.045, fz);
      const fl = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.028, 0.005), clubMat);
      fl.position.set(fx + 0.02, 0.076, fz);
      root.add(pole, fl);
    }

    // Helper: realistic procedural seating texture with club colors & Block U option
    const makeSeatingTex = (c1: string, c2: string, isFCM: boolean, isEnd: boolean) => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 192;
      const ctx = c.getContext('2d');
      if (ctx) {
        ctx.fillStyle = c1;
        ctx.fillRect(0, 0, c.width, c.height);
        for (let r = 0; r < 24; r++) {
          ctx.fillStyle = r % 2 === 0 ? c1 : '#000000';
          ctx.globalAlpha = r % 2 === 0 ? 1 : 0.18;
          ctx.fillRect(0, r * 8, c.width, 5);
        }
        ctx.globalAlpha = 1;
        if (isFCM) {
          // Signature white accent seat lettering band (Avnet Arena / Block U feel)
          ctx.fillStyle = 'rgba(255,255,255,0.92)';
          ctx.fillRect(isEnd ? 64 : 84, 78, c.width - (isEnd ? 128 : 168), 22);
          ctx.fillStyle = '#004791';
          for (let gx = isEnd ? 88 : 108; gx < c.width - 90; gx += 28) {
            ctx.fillRect(gx, 78, 8, 22);
          }
        } else {
          ctx.fillStyle = c2;
          ctx.globalAlpha = 0.6;
          ctx.fillRect(60, 86, c.width - 120, 14);
          ctx.globalAlpha = 1;
        }
        // Concrete stair aisles
        ctx.fillStyle = 'rgba(220,226,232,0.85)';
        for (let x = 52; x < c.width; x += 64) ctx.fillRect(x, 0, 5, c.height);
        // Dark vomitories (Mundlöcher)
        ctx.fillStyle = '#0c1015';
        for (let x = 76; x < c.width - 36; x += 116) ctx.fillRect(x, 126, 26, 28);
        // Front wall
        ctx.fillStyle = '#d1d5db';
        ctx.fillRect(0, c.height - 10, c.width, 10);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const addFloodlightMast = (mx: number, mz: number, height: number) => {
      const mast = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.055, height, 6), steelMat);
      pole.position.y = height / 2;
      pole.castShadow = true;
      mast.add(pole);

      const head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.06), darkConcrete);
      head.position.set(0, height + 0.04, 0);
      head.lookAt(-mx, height * 0.4, -mz);
      mast.add(head);

      const lamp = new THREE.Mesh(
        new THREE.PlaneGeometry(0.3, 0.11),
        new THREE.MeshBasicMaterial({ color: 0xfff8dc })
      );
      lamp.position.set(0, height + 0.04, 0);
      lamp.lookAt(-mx, height * 0.4, -mz);
      lamp.translateZ(0.035);
      mast.add(lamp);

      mast.position.set(mx, 0, mz);
      root.add(mast);
    };

    // Scale height cleanly based on real stadium capacity
    const cap = stadium.capacity;
    const heightScale = cap >= 55000 ? 1.24 : cap >= 32000 ? 1.08 : cap >= 18000 ? 0.96 : 0.78;

    if (arch === 'oval') {
      // Modern oval arena (Allianz Arena, Olympiastadion, Weserstadion, MHPArena...)
      const outerSeg = 48;
      const wallH = 1.05 * heightScale;
      const outerWall = new THREE.Mesh(
        new THREE.CylinderGeometry(2.65, 2.55, wallH, outerSeg, 1, true),
        clubMat
      );
      outerWall.scale.set(1.06, 1, 0.78);
      outerWall.position.y = wallH / 2;
      outerWall.castShadow = true;
      root.add(outerWall);

      const baseRing = new THREE.Mesh(
        new THREE.CylinderGeometry(2.58, 2.6, 0.24, outerSeg, 1, true),
        concreteMat
      );
      baseRing.scale.set(1.06, 1, 0.78);
      baseRing.position.y = 0.12;
      root.add(baseRing);

      // Sloped ring bowl
      const innerBowl = new THREE.Mesh(
        new THREE.CylinderGeometry(2.48, 1.98, wallH * 0.9, outerSeg, 1, true),
        new THREE.MeshStandardMaterial({
          map: makeSeatingTex(stadium.colors[0], stadium.colors[1], false, false),
          side: THREE.DoubleSide,
          roughness: 0.78,
        })
      );
      innerBowl.scale.set(1.04, 1, 0.75);
      innerBowl.position.y = wallH * 0.45;
      root.add(innerBowl);

      // Sculpted oval roof ring with skylight cutout
      const roofRing = new THREE.Mesh(
        new THREE.RingGeometry(1.78, 2.74, outerSeg),
        new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.35, metalness: 0.3, side: THREE.DoubleSide })
      );
      roofRing.rotation.x = -Math.PI / 2;
      roofRing.scale.set(1.06, 0.79, 1);
      roofRing.position.y = wallH + 0.03;
      roofRing.castShadow = true;
      root.add(roofRing);

      // Rib lines across roof
      for (let i = 0; i < 20; i++) {
        const ang = (i / 20) * Math.PI * 2;
        const rib = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.92), steelMat);
        rib.position.set(Math.cos(ang) * 2.38, wallH + 0.06, Math.sin(ang) * 1.78);
        rib.rotation.y = -ang + Math.PI / 2;
        root.add(rib);
      }

      // Inner accent club band
      const rimGlow = new THREE.Mesh(
        new THREE.TorusGeometry(1.79, 0.035, 8, outerSeg),
        secMat
      );
      rimGlow.rotation.x = Math.PI / 2;
      rimGlow.scale.set(1.06, 0.79, 1);
      rimGlow.position.y = wallH + 0.01;
      root.add(rimGlow);
    } else {
      // Rectangular bowl (custom EXTRA detail for FCM, plus bowl & classic open-corner stadiums!)
      const isFCM = arch === 'fcm-custom';
      const isClassic = arch === 'classic';
      const fcmSideTex = makeSeatingTex(stadium.colors[0], stadium.colors[1], isFCM, false);
      const fcmEndTex = makeSeatingTex(stadium.colors[0], stadium.colors[1], isFCM, true);

      // Perimeter LED boards
      const adMat = new THREE.MeshStandardMaterial({
        color: primaryHex,
        emissive: primaryHex,
        emissiveIntensity: isFCM ? 0.35 : 0.22,
        roughness: 0.4,
      });
      const adL1 = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.075, 0.03), adMat);
      adL1.position.set(0, 0.04, -1.24);
      const adL2 = adL1.clone();
      adL2.position.z = 1.24;
      const adS1 = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.075, 2.48), adMat);
      adS1.position.set(-1.74, 0.04, 0);
      const adS2 = adS1.clone();
      adS2.position.x = 1.74;
      root.add(adL1, adL2, adS1, adS2);

      // Team dugouts
      for (const dx of [-0.46, 0.46]) {
        const dg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.1), glassMat);
        dg.position.set(dx, 0.05, -1.16);
        root.add(dg);
      }

      const addStand = (
        x: number,
        z: number,
        length: number,
        depth: number,
        rotY: number,
        isMain: boolean,
        isEnd: boolean
      ) => {
        const stand = new THREE.Group();
        stand.position.set(x, 0, z);
        stand.rotation.y = rotY;
        const h = (isFCM ? 1.12 : 1.0) * heightScale;

        // Exterior lower concrete plinth
        const baseWall = new THREE.Mesh(new THREE.BoxGeometry(length, h * 0.32, 0.16), concreteMat);
        baseWall.position.set(0, h * 0.16, -depth / 2 + 0.08);
        baseWall.castShadow = true;
        stand.add(baseWall);

        // Glass concourse band
        const cGlass = new THREE.Mesh(new THREE.BoxGeometry(length - 0.04, h * 0.22, 0.13), glassMat);
        cGlass.position.set(0, h * 0.44, -depth / 2 + 0.08);
        stand.add(cGlass);

        // Upper club-colored facade cladding
        const upper = new THREE.Mesh(new THREE.BoxGeometry(length + 0.02, h * 0.42, 0.16), clubMat);
        upper.position.set(0, h * 0.76, -depth / 2 + 0.08);
        upper.castShadow = true;
        stand.add(upper);

        // Exterior structural concrete columns
        const cols = Math.max(5, Math.floor(length / (isFCM ? 0.42 : 0.55)));
        for (let i = 0; i <= cols; i++) {
          const cx = -length / 2 + (i / cols) * length;
          const col = new THREE.Mesh(new THREE.BoxGeometry(isFCM ? 0.068 : 0.055, h * 1.06, 0.12), concreteMat);
          col.position.set(cx, h * 0.53, -depth / 2);
          col.castShadow = true;
          stand.add(col);
        }

        // Solid sloped seating bowl
        const bowl = new THREE.Mesh(
          new THREE.BoxGeometry(length - 0.02, 0.18, depth * 1.14),
          [
            darkConcrete,
            darkConcrete,
            new THREE.MeshStandardMaterial({ map: isEnd ? fcmEndTex : fcmSideTex, roughness: 0.72 }),
            darkConcrete,
            darkConcrete,
            darkConcrete,
          ]
        );
        bowl.position.set(0, h * 0.44, 0.06);
        bowl.rotation.x = 0.52;
        bowl.castShadow = true;
        bowl.receiveShadow = true;
        stand.add(bowl);

        // Solid under-bowl fill
        const under = new THREE.Mesh(new THREE.BoxGeometry(length - 0.04, h * 0.46, depth * 0.45), darkConcrete);
        under.position.set(0, h * 0.23, -depth * 0.22);
        stand.add(under);

        // VIP glass box ribbon on main stand
        if (isMain) {
          const vip = new THREE.Mesh(new THREE.BoxGeometry(length * 0.9, h * 0.2, 0.16), glassMat);
          vip.position.set(0, h * 0.85, -depth * 0.25);
          stand.add(vip);
          const frame = new THREE.Mesh(new THREE.BoxGeometry(length * 0.92, 0.05, 0.19), whiteMat);
          frame.position.set(0, h * 0.96, -depth * 0.25);
          stand.add(frame);
        }

        // Cantilevered steel roof deck
        const roofW = length + (isFCM ? 0.18 : 0.12);
        const roofD = depth * (isClassic ? 1.15 : 1.42);
        const roof = new THREE.Mesh(
          new THREE.BoxGeometry(roofW, 0.065, roofD),
          [steelMat, steelMat, roofMat, roofUnder, steelMat, steelMat]
        );
        roof.position.set(0, h * 1.13, 0.16);
        roof.rotation.x = isFCM ? 0.08 : 0.05;
        roof.castShadow = true;
        roof.receiveShadow = true;
        stand.add(roof);

        // Club color fascia strip along inner roof edge
        const fascia = new THREE.Mesh(new THREE.BoxGeometry(roofW, 0.065, 0.045), isFCM ? clubMat : secMat);
        fascia.position.set(0, h * 1.09, 0.16 + roofD / 2);
        stand.add(fascia);

        // Exposed steel roof truss ribs (signature realistic touch for Avnet Arena!)
        const trussN = isFCM ? Math.max(6, Math.floor(length / 0.48)) : Math.max(4, Math.floor(length / 0.72));
        for (let i = 0; i <= trussN; i++) {
          const tx = -length / 2 + (i / trussN) * length;
          const truss = new THREE.Mesh(new THREE.BoxGeometry(0.048, isFCM ? 0.13 : 0.08, roofD * 0.96), steelMat);
          truss.position.set(tx, h * 1.2, 0.16);
          truss.rotation.x = isFCM ? 0.08 : 0.05;
          truss.castShadow = true;
          stand.add(truss);

          // Diagonal tension cables on outer roof edge for FCM custom model
          if (isFCM) {
            const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.65, 4), steelMat);
            cable.position.set(tx, h * 1.02, -depth * 0.56);
            cable.rotation.x = -0.35;
            stand.add(cable);
          }
        }

        // Under-roof white floodlight strip
        const strip = new THREE.Mesh(
          new THREE.BoxGeometry(length * 0.78, 0.024, 0.03),
          new THREE.MeshBasicMaterial({ color: 0xffffff })
        );
        strip.position.set(0, h * 1.04, 0.16 + roofD * 0.42);
        stand.add(strip);

        root.add(stand);
      };

      const endLen = isClassic ? 2.48 : 2.74;
      addStand(0, -1.62, 3.88, 0.82, 0, true, false);
      addStand(0, 1.62, 3.88, 0.82, Math.PI, false, false);
      addStand(-2.14, 0, endLen, 0.78, Math.PI / 2, false, true);
      addStand(2.14, 0, endLen, 0.78, -Math.PI / 2, false, true);

      if (isClassic) {
        // Iconic 4 tall classic floodlight masts in the open corners!
        addFloodlightMast(-2.32, -1.78, 2.25 * heightScale);
        addFloodlightMast(2.32, -1.78, 2.25 * heightScale);
        addFloodlightMast(-2.32, 1.78, 2.25 * heightScale);
        addFloodlightMast(2.32, 1.78, 2.25 * heightScale);
      } else {
        // Closed chamfered architectural corners + two diagonal LED scoreboards
        const cornerData = [
          { x: -1.98, z: -1.46, rot: Math.PI / 4, screen: true },
          { x: 1.98, z: -1.46, rot: -Math.PI / 4, screen: false },
          { x: -1.98, z: 1.46, rot: (3 * Math.PI) / 4, screen: false },
          { x: 1.98, z: 1.46, rot: (-3 * Math.PI) / 4, screen: true },
        ];
        const ch = (isFCM ? 1.12 : 1.0) * heightScale;
        for (const cd of cornerData) {
          const cg = new THREE.Group();
          cg.position.set(cd.x, 0, cd.z);
          cg.rotation.y = cd.rot;

          const cw = new THREE.Mesh(new THREE.BoxGeometry(0.94, ch * 0.94, 0.62), concreteMat);
          cw.position.y = ch * 0.47;
          cw.castShadow = true;
          cg.add(cw);

          const cBand = new THREE.Mesh(new THREE.BoxGeometry(0.96, ch * 0.34, 0.64), clubMat);
          cBand.position.y = ch * 0.75;
          cg.add(cBand);

          const cRoof = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.075, 0.94), roofMat);
          cRoof.position.set(0, ch * 1.13, 0.06);
          cRoof.castShadow = true;
          cg.add(cRoof);

          if (cd.screen) {
            const frame = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.045), darkConcrete);
            frame.position.set(0, ch * 0.9, 0.39);
            const screen = new THREE.Mesh(
              new THREE.PlaneGeometry(0.42, 0.18),
              new THREE.MeshBasicMaterial({ color: isFCM ? 0x0b66c3 : stadium.colors[0] })
            );
            screen.position.set(0, ch * 0.9, 0.415);
            cg.add(frame, screen);
          }
          root.add(cg);
        }
      }
    }

    // Subtle pointer drag orbit (horizontal + elevation)
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;
    let targetRotY = -0.48;
    let currentRotY = -0.48;
    let targetElev = 4.9;
    let currentElev = 4.9;

    const onDown = (e: PointerEvent) => {
      if (!interactive) return;
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!interactive || !isDragging) return;
      targetRotY += (e.clientX - lastX) * 0.011;
      targetElev = Math.max(2.4, Math.min(8.8, targetElev + (e.clientY - lastY) * 0.03));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      isDragging = false;
    };

    const el = renderer.domElement;
    if (interactive) {
      el.style.cursor = 'grab';
      el.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    }

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (autoRotate && !isDragging) targetRotY += 0.004;
      currentRotY += (targetRotY - currentRotY) * 0.08;
      currentElev += (targetElev - currentElev) * 0.08;
      root.rotation.y = currentRotY;
      camera.position.set(0, currentElev, 9.6);
      camera.lookAt(0, 0.22, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      if (interactive) {
        el.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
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
  }, [stadium.id, size, autoRotate, interactive]);

  return (
    <div
      ref={containerRef}
      className="relative w-full"
      style={{ height: size }}
      aria-label={`3D-Modell: ${stadium.name}`}
    />
  );
}
