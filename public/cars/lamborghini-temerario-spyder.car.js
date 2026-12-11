// ============================================================================
// GARAGE CAR FILE — Lamborghini Temerario Spyder (built in: body, cabin, wheels + paint colours)
// Car files are plain JavaScript. The game runs  new Function('THREE', code)(THREE)  and the file must
// `return` a car description (see car-template.js for the format).
// ============================================================================

const LAMBO=(()=>{
'use strict';
    const SPECS = {
      length: 4.71,
      width: 2.00,
      widthWithMirrors: 2.25,
      height: 1.20,
      wheelbase: 2.66,
      frontAxleZ: 1.33,
      rearAxleZ: -1.33,
      frontTrackHalf: 0.855,
      rearTrackHalf: 0.845,
      frontTireRadius: 0.343, // 255/35 ZR20
      frontRimRadius: 0.254,  // 20 in
      frontTireWidth: 0.255,
      rearTireRadius: 0.364,  // 325/30 ZR21
      rearRimRadius: 0.267,   // 21 in
      rearTireWidth: 0.325
    };

    const COLORS = {
      skyBlue: 0x4EB6F0,
      glossBlack: 0x0b0d10,
      satinDark: 0x16181c,
      seatTrim: 0xD9DCE0,
      tailRed: 0xD9231E,
      frontWhite: 0xF4F8FC,
      gunmetal: 0x2b3038,
      goldEmblem: 0xc9a84c,
      hvOrange: 0xff6b1a,
      engineRed: 0xb9221c,
      frameAluminum: 0x7b8490
    };

    const PAINT_OPTIONS = [
      { id: 'blu-cepheus', name: 'Blu Cepheus', finish: 'Metallic', hex: '#58BCF2', colorInt: 0x4EB6F0, metalness: 0.30, roughness: 0.21, clearcoat: 1.0, clearcoatRoughness: 0.05 },
      { id: 'arancio-borealis', name: 'Arancio Borealis', finish: 'Pearl', hex: '#FF6B1A', colorInt: 0xF25C0C, metalness: 0.32, roughness: 0.20, clearcoat: 1.0, clearcoatRoughness: 0.05 },
      { id: 'verde-mantis', name: 'Verde Mantis', finish: 'Pearl', hex: '#63D92E', colorInt: 0x52C924, metalness: 0.30, roughness: 0.20, clearcoat: 1.0, clearcoatRoughness: 0.05 },
      { id: 'giallo-inti', name: 'Giallo Inti', finish: 'Metallic', hex: '#F5C71A', colorInt: 0xEAB910, metalness: 0.30, roughness: 0.21, clearcoat: 1.0, clearcoatRoughness: 0.06 },
      { id: 'bianco-monocerus', name: 'Bianco Monocerus', finish: 'Gloss', hex: '#EEF3F8', colorInt: 0xDCE3EB, metalness: 0.14, roughness: 0.18, clearcoat: 1.0, clearcoatRoughness: 0.05 },
      { id: 'grigio-titans', name: 'Grigio Titans', finish: 'Matte', hex: '#5B6572', colorInt: 0x4F5864, metalness: 0.36, roughness: 0.44, clearcoat: 0.20, clearcoatRoughness: 0.35 }
    ];


let materials={},carLightsRefs={},showroomState={currentDriverX:-0.36},trimTrackWingGroup=null,driverControlsGroup=null,passengerDisplayGroup=null,steeringWheelSpinGroup=null,wheelRig=[];
    function evalCatmullRom(p0, p1, p2, p3, t) {
      const t2 = t * t;
      const t3 = t2 * t;
      return [
        0.5 * ((2 * p1[0]) + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * ((2 * p1[1]) + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3),
        0.5 * ((2 * p1[2]) + (-p0[2] + p2[2]) * t + (2 * p0[2] - 5 * p1[2] + 4 * p2[2] - p3[2]) * t2 + (-p0[2] + 3 * p1[2] - 3 * p2[2] + p3[2]) * t3)
      ];
    }
    function subdivideCurve(pts, stepsPerSeg) {
      if (pts.length < 2 || stepsPerSeg <= 1) return pts.map(p => [p[0], p[1], p[2]]);
      const out = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const p0 = pts[Math.max(0, i - 1)];
        const p1 = pts[i];
        const p2 = pts[i + 1];
        const p3 = pts[Math.min(pts.length - 1, i + 2)];
        for (let s = 0; s < stepsPerSeg; s++) {
          out.push(evalCatmullRom(p0, p1, p2, p3, s / stepsPerSeg));
        }
      }
      const last = pts[pts.length - 1];
      out.push([last[0], last[1], last[2]]);
      return out;
    }
    function createSmoothSurface(ctrlGrid, uSteps, vSteps, flipWinding) {
      const rowSub = ctrlGrid.map(row => subdivideCurve(row, vSteps || 1));
      const cols = rowSub[0].length;
      const colSub = [];

      for (let c = 0; c < cols; c++) {
        const colPts = rowSub.map(r => r[c]);
        colSub.push(subdivideCurve(colPts, uSteps || 1));
      }

      const rows = colSub[0].length;
      const positions = [];
      const indices = [];

      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          const p = colSub[j][i];
          positions.push(p[0], p[1], p[2]);
        }
      }

      for (let i = 0; i < rows - 1; i++) {
        for (let j = 0; j < cols - 1; j++) {
          const a = i * cols + j;
          const b = (i + 1) * cols + j;
          const c = (i + 1) * cols + (j + 1);
          const d = i * cols + (j + 1);
          if (flipWinding) {
            indices.push(a, d, b);
            indices.push(b, d, c);
          } else {
            indices.push(a, b, d);
            indices.push(b, c, d);
          }
        }
      }

      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      return geo;
    }
    function mirrorGridX(grid) {
      return grid.map(row => row.map(p => [-p[0], p[1], p[2]]));
    }
    function addSymmetricSurface(parent, leftGrid, uSteps, vSteps, mat, flipLeft, castShadow) {
      const mL = new THREE.Mesh(createSmoothSurface(leftGrid, uSteps, vSteps, !!flipLeft), mat);
      mL.castShadow = castShadow !== false;
      mL.receiveShadow = true;
      parent.add(mL);

      const mR = new THREE.Mesh(createSmoothSurface(mirrorGridX(leftGrid), uSteps, vSteps, !flipLeft), mat);
      mR.castShadow = castShadow !== false;
      mR.receiveShadow = true;
      parent.add(mR);
      return [mL, mR];
    }
    function createHexRingMesh(outerW, outerH, thickness, depth, mat) {
      const hw = outerW * 0.5;
      const hh = outerH * 0.5;
      const tip = outerW * 0.24;

      const shape = new THREE.Shape();
      shape.moveTo(-hw + tip, hh);
      shape.lineTo(hw - tip, hh);
      shape.lineTo(hw, 0);
      shape.lineTo(hw - tip, -hh);
      shape.lineTo(-hw + tip, -hh);
      shape.lineTo(-hw, 0);
      shape.closePath();

      const iw = Math.max(0.01, hw - thickness);
      const ih = Math.max(0.01, hh - thickness);
      const itip = Math.max(0.005, tip * 0.85);
      const hole = new THREE.Path();
      hole.moveTo(-iw + itip, ih);
      hole.lineTo(iw - itip, ih);
      hole.lineTo(iw, 0);
      hole.lineTo(iw - itip, -ih);
      hole.lineTo(-iw + itip, -ih);
      hole.lineTo(-iw, 0);
      hole.closePath();
      shape.holes.push(hole);

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: depth,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.004,
        bevelSegments: 2
      });
      geo.center();
      return new THREE.Mesh(geo, mat);
    }
    function createTireGeometry(outerR, rimR, width) {
      const hw = width * 0.5;
      const sh = outerR - 0.024;
      const pts = [
        new THREE.Vector2(rimR - 0.005, -hw * 0.88),
        new THREE.Vector2(rimR + 0.015, -hw * 0.99),
        new THREE.Vector2(sh - 0.01, -hw),
        new THREE.Vector2(outerR - 0.006, -hw * 0.92),
        new THREE.Vector2(outerR, -hw * 0.78),
        new THREE.Vector2(outerR, hw * 0.78),
        new THREE.Vector2(outerR - 0.006, hw * 0.92),
        new THREE.Vector2(sh - 0.01, hw),
        new THREE.Vector2(rimR + 0.015, hw * 0.99),
        new THREE.Vector2(rimR - 0.005, hw * 0.88)
      ];
      const geo = new THREE.LatheGeometry(pts, 44);
      geo.rotateZ(Math.PI / 2); // Align axle along X axis
      geo.computeVertexNormals();
      return geo;
    }
    function createBrakeRotorTexture() {
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      const cx = size * 0.5;

      const grad = ctx.createRadialGradient(cx, cx, 32, cx, cx, cx);
      grad.addColorStop(0, '#2a2e36');
      grad.addColorStop(0.38, '#3d424b');
      grad.addColorStop(0.42, '#6f7785');
      grad.addColorStop(0.85, '#59616e');
      grad.addColorStop(1, '#3b414a');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      // Subtle concentric friction scoring
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1;
      for (let r = 56; r < 120; r += 5) {
        ctx.beginPath();
        ctx.arc(cx, cx, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Cross-drilled ventilation holes in curved arcs
      ctx.fillStyle = '#181b20';
      for (let arm = 0; arm < 16; arm++) {
        const baseA = (arm / 16) * Math.PI * 2;
        for (let k = 0; k < 4; k++) {
          const r = 64 + k * 14;
          const a = baseA + k * 0.08;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * r, cx + Math.sin(a) * r, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
    function createLicensePlateTexture() {
      const canvas = document.createElement('canvas');
      canvas.width = 512;
      canvas.height = 160;
      const ctx = canvas.getContext('2d');

      ctx.fillStyle = '#0c0e12';
      ctx.fillRect(0, 0, 512, 160);
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 6;
      ctx.strokeRect(8, 8, 496, 144);

      // Italian Tricolore slim accent stripe
      ctx.fillStyle = '#009246';
      ctx.fillRect(150, 26, 70, 7);
      ctx.fillStyle = '#f4f6f8';
      ctx.fillRect(220, 26, 72, 7);
      ctx.fillStyle = '#ce2b37';
      ctx.fillRect(292, 26, 70, 7);

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'italic 800 44px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TEMERARIO', 256, 84);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = 'italic 400 32px Georgia, serif';
      ctx.fillText('Spyder', 256, 126);

      const tex = new THREE.CanvasTexture(canvas);
      tex.encoding = THREE.sRGBEncoding;
      return tex;
    }
    function createMaterials() {
      materials.bodyPaint = new THREE.MeshPhysicalMaterial({
        color: COLORS.skyBlue,
        metalness: 0.30,
        roughness: 0.21,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        envMapIntensity: 0.95,
        side: THREE.DoubleSide
      });

      materials.glossBlack = new THREE.MeshPhysicalMaterial({
        color: COLORS.glossBlack,
        metalness: 0.22,
        roughness: 0.14,
        clearcoat: 0.95,
        clearcoatRoughness: 0.06,
        envMapIntensity: 0.68,
        side: THREE.DoubleSide
      });

      materials.satinDark = new THREE.MeshStandardMaterial({
        color: COLORS.satinDark,
        metalness: 0.14,
        roughness: 0.66,
        envMapIntensity: 0.32,
        side: THREE.DoubleSide
      });

      materials.darkLens = new THREE.MeshPhysicalMaterial({
        color: 0x06080b,
        metalness: 0.15,
        roughness: 0.05,
        transparent: true,
        opacity: 0.42,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 0.85
      });

      materials.goldEmblem = new THREE.MeshStandardMaterial({
        color: COLORS.goldEmblem,
        metalness: 0.85,
        roughness: 0.24
      });

      materials.frameMetal = new THREE.MeshStandardMaterial({
        color: COLORS.frameAluminum,
        metalness: 0.78,
        roughness: 0.32
      });

      materials.engineBlock = new THREE.MeshStandardMaterial({
        color: 0x353b45,
        metalness: 0.72,
        roughness: 0.38
      });

      materials.clusterGlow = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.15,
        roughness: 0.15
      });

      materials.tireRubber = new THREE.MeshStandardMaterial({
        color: 0x111317,
        metalness: 0.02,
        roughness: 0.86,
        envMapIntensity: 0.22
      });

      materials.wheelGloss = new THREE.MeshPhysicalMaterial({
        color: 0x0a0c10,
        metalness: 0.52,
        roughness: 0.19,
        clearcoat: 0.90,
        clearcoatRoughness: 0.08,
        envMapIntensity: 0.85
      });

      materials.caliperMat = new THREE.MeshPhysicalMaterial({
        color: 0x1e2127,
        metalness: 0.35,
        roughness: 0.28,
        clearcoat: 0.75
      });

      materials.windshield = new THREE.MeshPhysicalMaterial({
        color: 0x0c1118,
        metalness: 0.12,
        roughness: 0.05,
        transparent: true,
        opacity: 0.56,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 0.95,
        side: THREE.DoubleSide
      });

      materials.seatLeather = new THREE.MeshStandardMaterial({
        color: 0x121418,
        metalness: 0.06,
        roughness: 0.74,
        envMapIntensity: 0.28
      });

      materials.seatTrim = new THREE.MeshStandardMaterial({
        color: COLORS.seatTrim,
        metalness: 0.08,
        roughness: 0.45,
        envMapIntensity: 0.45
      });

      materials.glossBlack = new THREE.MeshPhysicalMaterial({
        color: COLORS.glossBlack,
        metalness: 0.28,
        roughness: 0.16,
        clearcoat: 0.92,
        clearcoatRoughness: 0.07,
        envMapIntensity: 1.25,
        side: THREE.DoubleSide
      });

      materials.glossBlack = new THREE.MeshPhysicalMaterial({
        color: COLORS.glossBlack,
        metalness: 0.28,
        roughness: 0.16,
        clearcoat: 0.92,
        clearcoatRoughness: 0.07,
        side: THREE.DoubleSide
      });

      materials.satinDark = new THREE.MeshStandardMaterial({
        color: COLORS.satinDark,
        metalness: 0.24,
        roughness: 0.58,
        side: THREE.DoubleSide
      });

      materials.darkLens = new THREE.MeshPhysicalMaterial({
        color: 0x0b0e13,
        metalness: 0.15,
        roughness: 0.06,
        transparent: true,
        opacity: 0.44,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04
      });

      materials.goldEmblem = new THREE.MeshStandardMaterial({
        color: COLORS.goldEmblem,
        metalness: 0.85,
        roughness: 0.24
      });

      materials.frameMetal = new THREE.MeshStandardMaterial({
        color: COLORS.frameAluminum,
        metalness: 0.80,
        roughness: 0.30
      });

      materials.engineBlock = new THREE.MeshStandardMaterial({
        color: 0x454c57,
        metalness: 0.72,
        roughness: 0.38
      });

      materials.clusterGlow = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        emissive: 0x38bdf8,
        emissiveIntensity: 1.15,
        roughness: 0.15
      });

      materials.tireRubber = new THREE.MeshStandardMaterial({
        color: 0x191b1f,
        metalness: 0.05,
        roughness: 0.84
      });

      materials.wheelGloss = new THREE.MeshPhysicalMaterial({
        color: 0x0e1014,
        metalness: 0.62,
        roughness: 0.18,
        clearcoat: 0.85,
        clearcoatRoughness: 0.10
      });

      materials.caliperMat = new THREE.MeshPhysicalMaterial({
        color: 0x26292f,
        metalness: 0.35,
        roughness: 0.28,
        clearcoat: 0.75
      });

      materials.windshield = new THREE.MeshPhysicalMaterial({
        color: 0x141b24,
        metalness: 0.1,
        roughness: 0.06,
        transparent: true,
        opacity: 0.24,
        clearcoat: 1.0,
        side: THREE.DoubleSide
      });

      materials.seatLeather = new THREE.MeshStandardMaterial({
        color: 0x1b1d22,
        metalness: 0.08,
        roughness: 0.72
      });

      materials.seatTrim = new THREE.MeshStandardMaterial({
        color: COLORS.seatTrim,
        metalness: 0.10,
        roughness: 0.45
      });

      materials.gunmetal = new THREE.MeshStandardMaterial({
        color: COLORS.gunmetal,
        metalness: 0.78,
        roughness: 0.32
      });

      materials.brakeDisc = new THREE.MeshStandardMaterial({
        map: createBrakeRotorTexture(),
        color: 0xbac2cf,
        metalness: 0.78,
        roughness: 0.30
      });

      materials.engineRed = new THREE.MeshPhysicalMaterial({
        color: COLORS.engineRed,
        metalness: 0.35,
        roughness: 0.28,
        clearcoat: 0.6
      });

      materials.hvOrange = new THREE.MeshStandardMaterial({
        color: COLORS.hvOrange,
        emissive: 0x7c2d08,
        emissiveIntensity: 0.35,
        metalness: 0.25,
        roughness: 0.38
      });

      materials.batteryCase = new THREE.MeshStandardMaterial({
        color: 0x262b33,
        metalness: 0.45,
        roughness: 0.42
      });

      materials.coilSpring = new THREE.MeshStandardMaterial({
        color: 0x38bdf8,
        metalness: 0.55,
        roughness: 0.28
      });

      materials.frontLight = new THREE.MeshStandardMaterial({
        color: COLORS.frontWhite,
        emissive: COLORS.frontWhite,
        emissiveIntensity: 2.2,
        roughness: 0.1
      });

      materials.rearLight = new THREE.MeshStandardMaterial({
        color: COLORS.tailRed,
        emissive: COLORS.tailRed,
        emissiveIntensity: 2.4,
        roughness: 0.12
      });

      materials.plateMat = new THREE.MeshStandardMaterial({
        map: createLicensePlateTexture(),
        roughness: 0.32,
        metalness: 0.15
      });

      carLightsRefs.whiteMat = materials.frontLight;
      carLightsRefs.redMat = materials.rearLight;
    }
    function buildBodyShell(group) {
      // --- 1. Sculpted Double-Curved Shark-Nose Hood & Front Fender Shoulders ---
      const hoodCtrlGrid = [
        // Row 0: Sleek sharp shark-nose front brow (overhanging slightly above recessed headlamps)
        [
          [0.74, 0.440, 2.13], [0.57, 0.452, 2.23], [0.35, 0.464, 2.305], [0.16, 0.470, 2.335],
          [0.00, 0.474, 2.345],
          [-0.16, 0.470, 2.335], [-0.35, 0.464, 2.305], [-0.57, 0.452, 2.23], [-0.74, 0.440, 2.13]
        ],
        // Row 1: Upper headlamp eyebrow crease (swept cleanly back along fender corners)
        [
          [0.91, 0.545, 1.88], [0.71, 0.580, 1.96], [0.43, 0.562, 2.02], [0.18, 0.552, 2.04],
          [0.00, 0.548, 2.05],
          [-0.18, 0.552, 2.04], [-0.43, 0.562, 2.02], [-0.71, 0.580, 1.96], [-0.91, 0.545, 1.88]
        ],
        // Row 2: Front fender peak & crisp twin hood creases directly above front axle (z = 1.33)
        [
          [0.965, 0.695, 1.44], [0.78, 0.742, 1.46], [0.46, 0.690, 1.50], [0.22, 0.668, 1.52],
          [0.00, 0.664, 1.53],
          [-0.22, 0.668, 1.52], [-0.46, 0.690, 1.50], [-0.78, 0.742, 1.46], [-0.965, 0.695, 1.44]
        ],
        // Row 3: Mid-fender crest meeting recessed black windshield wiper cowl
        [
          [0.96, 0.748, 1.12], [0.79, 0.778, 1.14], [0.51, 0.740, 1.16], [0.26, 0.722, 1.18],
          [0.00, 0.718, 1.19],
          [-0.26, 0.722, 1.18], [-0.51, 0.740, 1.16], [-0.79, 0.778, 1.14], [-0.96, 0.748, 1.12]
        ],
        // Row 4: Base of steeply raked windshield / A-pillar transition
        [
          [0.93, 0.768, 0.88], [0.75, 0.788, 0.90], [0.51, 0.760, 0.92], [0.26, 0.748, 0.94],
          [0.00, 0.745, 0.95],
          [-0.26, 0.748, 0.94], [-0.51, 0.760, 0.92], [-0.75, 0.788, 0.90], [-0.93, 0.768, 0.88]
        ]
      ];
      const hoodMesh = new THREE.Mesh(createSmoothSurface(hoodCtrlGrid, 4, 2, false), materials.bodyPaint);
      hoodMesh.castShadow = true;
      hoodMesh.receiveShadow = true;
      group.add(hoodMesh);

      // Sharp Shark-Nose Lower Return Bevel (Seals seamlessly above front dam & tucked headlights)
      const noseUnderGrid = [
        [[0.74, 0.440, 2.13], [0.46, 0.460, 2.26], [0.0, 0.474, 2.345], [-0.46, 0.460, 2.26], [-0.74, 0.440, 2.13]],
        [[0.72, 0.398, 2.09], [0.45, 0.398, 2.21], [0.0, 0.402, 2.275], [-0.45, 0.398, 2.21], [-0.72, 0.398, 2.09]]
      ];
      const noseUnderMesh = new THREE.Mesh(createSmoothSurface(noseUnderGrid, 2, 3, true), materials.bodyPaint);
      noseUnderMesh.castShadow = true;
      group.add(noseUnderMesh);

      // Prominent Trapezoidal Gloss-Black Recessed Windshield Wiper Cowl Tray (Photo 1 signature)
      const cowlGrid = [
        [[0.52, 0.750, 1.15], [0.00, 0.726, 1.18], [-0.52, 0.750, 1.15]],
        [[0.68, 0.778, 0.90], [0.00, 0.762, 0.94], [-0.68, 0.778, 0.90]]
      ];
      const cowlMesh = new THREE.Mesh(createSmoothSurface(cowlGrid, 2, 3, false), materials.glossBlack);
      group.add(cowlMesh);

      // Dual Slim Parked Gloss-Black Windshield Wipers
      [-0.24, 0.24].forEach((wx, idx) => {
        const armCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(wx - 0.16, 0.762, 0.97),
          new THREE.Vector3(wx, 0.772, 0.955),
          new THREE.Vector3(wx + 0.22, 0.774, 0.94 + idx * 0.008)
        ]);
        const wiper = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 8, 0.008, 6, false), materials.glossBlack);
        group.add(wiper);
      });

      // Centered Lamborghini Nose Shield Emblem
      const shieldBacking = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.022, 0.008, 5), materials.glossBlack);
      shieldBacking.position.set(0, 0.460, 2.318);
      shieldBacking.rotation.x = 1.24;
      group.add(shieldBacking);

      const noseShield = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.017, 0.010, 5), materials.goldEmblem);
      noseShield.position.set(0, 0.461, 2.320);
      noseShield.rotation.x = 1.24;
      group.add(noseShield);

      // --- 2. Flush Tire-Hugging Sculpted Circular Wheel Arches (Zero Floating Edges!) ---
      const buildFlushWheelArch = (cz, cy, rIn, rOut, xIn, xLip, xOuter, aStart, aEnd, steps, topYCap) => {
        const grid = [];
        for (let i = 0; i <= steps; i++) {
          const a = aStart + (aEnd - aStart) * (i / steps);
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          const yIn = cy + sa * rIn;
          const yOut = Math.min(topYCap, cy + sa * rOut);
          const zIn = cz + ca * rIn;
          const zOut = cz + ca * rOut;
          grid.push([
            [xIn, yIn, zIn],
            [xLip, cy + sa * (rIn + 0.018), cz + ca * (rIn + 0.018)],
            [xOuter, (yIn + yOut) * 0.5 + 0.006 * sa, (zIn + zOut) * 0.5],
            [xOuter - 0.032 * Math.max(0, sa), yOut, zOut]
          ]);
        }
        return grid;
      };

      // Front 20" Wheel Arch Flare (Tucked seamlessly into hood crown y <= 0.74)
      const frontArchGrid = buildFlushWheelArch(
        SPECS.frontAxleZ, SPECS.frontTireRadius,
        0.370, 0.425,
        0.925, 0.985, 0.972,
        -0.14, Math.PI + 0.14, 18, 0.742
      );
      addSymmetricSurface(group, frontArchGrid, 1, 2, materials.bodyPaint, false, true);

      // Rear 21" Wheel Arch Flare (Muscular rear haunch tucked flush into quarter panel y <= 0.87)
      const rearArchGrid = buildFlushWheelArch(
        SPECS.rearAxleZ, SPECS.rearTireRadius,
        0.394, 0.468,
        0.945, 1.015, 0.995,
        -0.14, Math.PI + 0.10, 20, 0.868
      );
      addSymmetricSurface(group, rearArchGrid, 1, 2, materials.bodyPaint, false, true);

      // --- 3. Sculpted Front Corners, Flush Bumper Cheeks & Recessed Dark Dam ---
      // Continuous sculpted front fender side bridging from front wheel arch to bumper nose
      const frontCornerGrid = [
        [[0.74, 0.440, 2.13], [0.87, 0.395, 2.11], [0.91, 0.275, 2.09], [0.89, 0.165, 2.10]],
        [[0.89, 0.538, 1.90], [0.96, 0.445, 1.90], [0.97, 0.305, 1.89], [0.95, 0.165, 1.89]],
        [[0.95, 0.625, 1.71], [0.98, 0.485, 1.72], [0.98, 0.335, 1.72], [0.955, 0.165, 1.72]]
      ];
      addSymmetricSurface(group, frontCornerGrid, 3, 2, materials.bodyPaint, true, true);

      // Iconic Inward-Angled Sky-Blue Lower Front Bumper Cheeks (Y-Wings framing the recessed Hex DRLs)
      const bumperCheekGrid = [
        // Crisp diagonal inner pillar framing center dark radiator dam
        [[0.46, 0.402, 2.21], [0.49, 0.285, 2.21], [0.55, 0.168, 2.21]],
        // Sleek horizontal chin lip sweeping underneath the hexagonal DRL intake
        [[0.66, 0.188, 2.19], [0.73, 0.172, 2.17], [0.80, 0.165, 2.15]],
        // Outer vertical cheek connecting smoothly to front fender corner
        [[0.87, 0.395, 2.11], [0.90, 0.280, 2.10], [0.91, 0.168, 2.10]]
      ];
      addSymmetricSurface(group, bumperCheekGrid, 2, 2, materials.bodyPaint, true, true);

      // Deep Matte-Black Full-Width Recessed Front Radiator Dam & Dark Outer DRL Duct Backing
      const frontDam = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.245, 0.18), materials.glossBlack);
      frontDam.position.set(0, 0.285, 2.06);
      group.add(frontDam);

      // Subtle Dark Satin Radiator Louver Bars Recessed Deep Inside Center Dam
      for (let g = 0; g < 3; g++) {
        const gBar = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.012, 0.03), materials.satinDark);
        gBar.position.set(0, 0.215 + g * 0.055, 2.155);
        group.add(gBar);
      }

      // Sleek V-Planform Full-Width Gloss-Black Front Aero Splitter
      const splitterGrid = [
        [[0.94, 0.160, 2.04], [0.64, 0.158, 2.20], [0.0, 0.156, 2.28], [-0.64, 0.158, 2.20], [-0.94, 0.160, 2.04]],
        [[0.94, 0.142, 1.82], [0.64, 0.142, 1.96], [0.0, 0.142, 2.02], [-0.64, 0.142, 1.96], [-0.94, 0.142, 1.82]]
      ];
      const splitterMesh = new THREE.Mesh(createSmoothSurface(splitterGrid, 2, 3, false), materials.glossBlack);
      splitterMesh.castShadow = true;
      group.add(splitterMesh);

      // --- 4. Deeply Scalloped Doors & Flush Triangular Side Air Intake ---
      const doorCtrlGrid = [
        // Front edge flush with rear of front wheel arch (z = 0.96)
        [[0.925, 0.768, 0.96], [0.972, 0.625, 0.96], [0.974, 0.440, 0.96], [0.956, 0.265, 0.96], [0.935, 0.160, 0.96]],
        // Mid-front door: crisp upper beltline, subtle lower sculpt
        [[0.915, 0.766, 0.48], [0.952, 0.635, 0.48], [0.932, 0.445, 0.48], [0.940, 0.260, 0.48], [0.946, 0.162, 0.48]],
        // Mid-rear door: dramatic concave channel feeding side intake
        [[0.905, 0.778, -0.02], [0.935, 0.645, -0.02], [0.865, 0.460, -0.02], [0.922, 0.258, -0.02], [0.956, 0.165, -0.02]],
        // Trailing edge plunging cleanly into recessed triangular jet-black intake pocket
        [[0.898, 0.800, -0.44], [0.875, 0.660, -0.44], [0.795, 0.470, -0.44], [0.865, 0.260, -0.44], [0.960, 0.170, -0.44]]
      ];
      addSymmetricSurface(group, doorCtrlGrid, 4, 3, materials.bodyPaint, true, true);

      // Smooth Upper Door Beltline Cap Bridging Into Dark Cockpit Tub
      const doorTopGrid = [
        [[0.925, 0.768, 0.96], [0.78, 0.762, 0.96]],
        [[0.915, 0.766, 0.34], [0.76, 0.758, 0.34]],
        [[0.898, 0.800, -0.44], [0.74, 0.798, -0.44]]
      ];
      addSymmetricSurface(group, doorTopGrid, 3, 2, materials.bodyPaint, false, true);

      // --- 5. Muscular Rear Quarter Panels, Haunches & High Exposed-Tire Cutaway ---
      const rearMidQuarterGrid = [
        [[0.902, 0.808, -0.44], [0.952, 0.655, -0.46], [0.968, 0.480, -0.52], [0.970, 0.280, -0.52], [0.960, 0.170, -0.46]],
        [[0.930, 0.848, -0.68], [0.985, 0.692, -0.69], [0.996, 0.505, -0.71], [0.988, 0.300, -0.71], [0.964, 0.176, -0.69]],
        [[0.952, 0.868, -0.94], [1.002, 0.735, -0.94], [1.012, 0.550, -0.94], [0.996, 0.340, -0.94], [0.966, 0.186, -0.94]]
      ];
      addSymmetricSurface(group, rearMidQuarterGrid, 3, 2, materials.bodyPaint, true, true);

      const rearTailSideGrid = [
        [[0.958, 0.868, -1.70], [1.000, 0.735, -1.70], [0.995, 0.555, -1.70], [0.968, 0.360, -1.70]],
        [[0.928, 0.870, -1.98], [0.962, 0.740, -1.98], [0.954, 0.585, -1.98], [0.912, 0.450, -1.98]],
        [[0.858, 0.865, -2.26], [0.876, 0.740, -2.26], [0.866, 0.610, -2.26], [0.836, 0.530, -2.26]]
      ];
      addSymmetricSurface(group, rearTailSideGrid, 3, 2, materials.bodyPaint, true, true);

      const rearDeckShoulderGrid = [
        [[0.902, 0.808, -0.44], [0.76, 0.858, -0.48], [0.59, 0.888, -0.52]],
        [[0.952, 0.868, -0.96], [0.79, 0.892, -0.98], [0.58, 0.898, -1.00]],
        [[0.958, 0.868, -1.64], [0.79, 0.885, -1.66], [0.56, 0.880, -1.68]],
        [[0.858, 0.865, -2.26], [0.70, 0.870, -2.26], [0.52, 0.870, -2.26]]
      ];
      addSymmetricSurface(group, rearDeckShoulderGrid, 4, 2, materials.bodyPaint, false, true);

      // Iconic Tall Angled Sky-Blue Rear Bumper "Fangs" Framing Diffuser & Exposing 325mm Rear Tires
      const rearFangGrid = [
        [[0.860, 0.630, -2.25], [0.720, 0.625, -2.26], [0.560, 0.615, -2.25]],
        [[0.805, 0.480, -2.22], [0.695, 0.475, -2.24], [0.580, 0.470, -2.22]],
        [[0.715, 0.250, -2.18], [0.655, 0.245, -2.20], [0.595, 0.250, -2.18]]
      ];
      addSymmetricSurface(group, rearFangGrid, 2, 2, materials.bodyPaint, true, true);

      // --- 6. Twin Flying Buttresses (Solid Gloss-Black Nacelle -> Seamless 4-Vent Blue Cowl) ---
      // Sealed Gloss-Black Nacelles Anchored Cleanly Down Into Rear Deck (Zero hollow underside gaps!)
      const blackNacelleGrid = [
        [[0.25, 0.840, -0.44], [0.27, 0.965, -0.44], [0.38, 1.050, -0.44], [0.53, 1.035, -0.44], [0.66, 0.870, -0.46]],
        [[0.25, 0.860, -0.64], [0.27, 0.990, -0.64], [0.38, 1.068, -0.64], [0.53, 1.052, -0.64], [0.68, 0.878, -0.64]],
        [[0.25, 0.865, -0.84], [0.27, 0.980, -0.84], [0.39, 1.040, -0.84], [0.53, 1.022, -0.84], [0.68, 0.885, -0.86]]
      ];
      addSymmetricSurface(group, blackNacelleGrid, 3, 3, materials.glossBlack, true, true);

      // Seamless Sky-Blue Painted Flying Buttress Cowls Tapering Cleanly to Tail
      const blueButtressGrid = [
        [[0.26, 0.978, -0.82], [0.39, 1.038, -0.82], [0.53, 1.020, -0.82], [0.68, 0.884, -0.84]],
        [[0.28, 0.950, -1.24], [0.40, 0.995, -1.24], [0.54, 0.978, -1.24], [0.68, 0.882, -1.24]],
        [[0.31, 0.912, -1.72], [0.42, 0.936, -1.72], [0.55, 0.926, -1.72], [0.67, 0.878, -1.72]],
        [[0.34, 0.878, -2.18], [0.44, 0.885, -2.18], [0.55, 0.882, -2.18], [0.66, 0.872, -2.18]]
      ];
      addSymmetricSurface(group, blueButtressGrid, 4, 3, materials.bodyPaint, true, true);

      // Integrated Sculpted Full-Width Rear Ducktail Lip Spoiler
      const ducktailGrid = [
        [[0.858, 0.865, -2.14], [0.46, 0.878, -2.16], [0.0, 0.882, -2.17], [-0.46, 0.878, -2.16], [-0.858, 0.865, -2.14]],
        [[0.842, 0.874, -2.29], [0.45, 0.890, -2.315], [0.0, 0.894, -2.325], [-0.45, 0.890, -2.315], [-0.842, 0.874, -2.29]]
      ];
      const ducktailMesh = new THREE.Mesh(createSmoothSurface(ducktailGrid, 2, 3, false), materials.bodyPaint);
      ducktailMesh.castShadow = true;
      group.add(ducktailMesh);

      // Sealed Matte-Black Cabin-to-Engine Firewall Bulkhead (Hides red engine in Showcase, auto-hides in X-Ray)
      const bulkhead = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.62, 0.24), materials.satinDark);
      bulkhead.position.set(0, 0.56, -0.56);
      bulkhead.userData.xrayCategory = 'xrayHidden';
      group.add(bulkhead);

      // --- 7. Symmetric Flush Details: Open-Ended Wheel Wells, Tucked Headlights, Hex DRLs & Intakes ---
      [-1, 1].forEach(side => {
        // Properly Oriented OPEN-ENDED Dark Wheel-Well Arch Liners (NEVER slice across the wheel face!)
        const fWellArch = new THREE.Mesh(
          new THREE.CylinderGeometry(0.368, 0.368, 0.32, 26, 1, true, 0, Math.PI),
          materials.satinDark
        );
        fWellArch.rotation.z = Math.PI / 2;
        fWellArch.position.set(side * 0.78, SPECS.frontTireRadius, SPECS.frontAxleZ);
        fWellArch.userData.xrayCategory = 'xrayHidden';
        group.add(fWellArch);

        const fWellInnerWall = new THREE.Mesh(new THREE.CircleGeometry(0.368, 22), materials.satinDark);
        fWellInnerWall.rotation.y = side * Math.PI / 2;
        fWellInnerWall.position.set(side * 0.62, SPECS.frontTireRadius, SPECS.frontAxleZ);
        fWellInnerWall.userData.xrayCategory = 'xrayHidden';
        group.add(fWellInnerWall);

        const rWellArch = new THREE.Mesh(
          new THREE.CylinderGeometry(0.390, 0.390, 0.40, 26, 1, true, 0, Math.PI),
          materials.satinDark
        );
        rWellArch.rotation.z = Math.PI / 2;
        rWellArch.position.set(side * 0.76, SPECS.rearTireRadius, SPECS.rearAxleZ);
        rWellArch.userData.xrayCategory = 'xrayHidden';
        group.add(rWellArch);

        const rWellInnerWall = new THREE.Mesh(new THREE.CircleGeometry(0.390, 22), materials.satinDark);
        rWellInnerWall.rotation.y = side * Math.PI / 2;
        rWellInnerWall.position.set(side * 0.56, SPECS.rearTireRadius, SPECS.rearAxleZ);
        rWellInnerWall.userData.xrayCategory = 'xrayHidden';
        group.add(rWellInnerWall);

        // Subtle Upturned Front Splitter Outer Aero Winglet (Tucked cleanly at bumper corner)
        const fWinglet = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.058, 0.17), materials.glossBlack);
        fWinglet.position.set(side * 0.938, 0.172, 1.98);
        fWinglet.rotation.z = side * -0.14;
        group.add(fWinglet);

        // FLUSH Ultra-Slim Swept-Back Wedge Headlight Slot Tucked Directly Beneath Fender Brow
        const hlGroup = new THREE.Group();
        hlGroup.position.set(side * 0.65, 0.488, 2.09);
        hlGroup.rotation.y = side * -0.44;
        hlGroup.rotation.z = side * 0.16;

        // Flush jet-black slim wedge housing tucked inside the body curve
        const hlHousing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.042, 0.065), materials.glossBlack);
        hlGroup.add(hlHousing);

        // 3 Crisp Stepped LED Projector Modules + Thin Lower Accent Line
        for (let p = 0; p < 3; p++) {
          const led = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.018, 0.016), materials.frontLight);
          led.position.set(side * (-0.095 + p * 0.092), 0.002 + p * 0.004, 0.032);
          hlGroup.add(led);
        }
        const hlStrip = new THREE.Mesh(new THREE.BoxGeometry(0.31, 0.007, 0.012), materials.frontLight);
        hlStrip.position.set(0, -0.013, 0.034);
        hlGroup.add(hlStrip);

        const hlLens = new THREE.Mesh(new THREE.BoxGeometry(0.39, 0.045, 0.008), materials.darkLens);
        hlLens.position.set(0, 0, 0.038);
        hlGroup.add(hlLens);
        group.add(hlGroup);

        // Signature Glowing White Hollow Hexagonal DRL Seated Cleanly Inside the Recessed Outer Intake
        const drlHex = createHexRingMesh(0.205, 0.112, 0.014, 0.018, materials.frontLight);
        drlHex.position.set(side * 0.705, 0.292, 2.162);
        drlHex.rotation.y = side * -0.26;
        group.add(drlHex);

        // Thin Horizontal Front Fender Side-Marker Light Ahead of Front Wheel Arch
        const fMarker = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.015, 0.092), materials.frontLight);
        fMarker.position.set(side * 0.972, 0.355, 1.84);
        group.add(fMarker);

        // Gloss-Black Full-Length Lower Rocker Aero Blade + Small Rear Sill Badge
        const rockerBlade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.032, 1.70), materials.glossBlack);
        rockerBlade.position.set(side * 0.912, 0.148, 0.04);
        group.add(rockerBlade);

        const sillBadge = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.022, 0.105), materials.glossBlack);
        sillBadge.position.set(side * 0.972, 0.220, -0.76);
        group.add(sillBadge);

        // FLUSH Recessed Jet-Black Triangular Side Air Intake Cavity (Tucked cleanly inside door scoop!)
        const intakeCavity = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.26), materials.glossBlack);
        intakeCavity.position.set(side * 0.855, 0.445, -0.47);
        intakeCavity.rotation.x = 0.24;
        intakeCavity.rotation.y = side * 0.16;
        group.add(intakeCavity);

        // Crisp Leading Intake Divider Fin Flush With Door Trailing Edge
        const intakeLip = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.42, 0.065), materials.glossBlack);
        intakeLip.position.set(side * 0.945, 0.445, -0.49);
        intakeLip.rotation.x = 0.24;
        group.add(intakeLip);

        // Signature Razor-Sharp Horizontal Black Accent Blade Running Tight Along Rear Quarter to Arch
        const aeroBlade = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.017, 0.52), materials.glossBlack);
        aeroBlade.position.set(side * 0.992, 0.568, -0.71);
        aeroBlade.rotation.y = side * -0.04;
        group.add(aeroBlade);

        // Flush Integrated Dark Upper Turbo Intake Slot Behind Buttress Transition (No sticking-out brick!)
        const upperScoop = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.028, 0.28), materials.glossBlack);
        upperScoop.position.set(side * 0.72, 0.875, -0.68);
        upperScoop.rotation.y = side * 0.22;
        upperScoop.rotation.z = side * -0.20;
        group.add(upperScoop);

        // 4 Crisp Angled Dark Cooling Vents Stepped Along Each Blue Flying Buttress Spine (Photo 2)
        for (let v = 0; v < 4; v++) {
          const ventFrame = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.020, 0.068), materials.glossBlack);
          ventFrame.position.set(side * (0.44 + v * 0.012), 1.012 - v * 0.028, -0.96 - v * 0.185);
          ventFrame.rotation.x = -0.16;
          ventFrame.rotation.y = side * -0.24;
          group.add(ventFrame);
        }

        // High-Corner Hollow Glowing Crimson Hexagonal Taillights + Recessed Dark Housing
        const tailBox = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.120, 0.065), materials.glossBlack);
        tailBox.position.set(side * 0.675, 0.758, -2.255);
        tailBox.rotation.y = side * 0.15;
        group.add(tailBox);

        const tailHex = createHexRingMesh(0.325, 0.108, 0.016, 0.024, materials.rearLight);
        tailHex.position.set(side * 0.675, 0.758, -2.290);
        tailHex.rotation.y = side * 0.15;
        group.add(tailHex);

        // 6 Angled Dark Heat-Extraction Slats Flanking the High Central Hex Exhaust
        for (let s = 0; s < 6; s++) {
          const slat = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.112, 0.040), materials.satinDark);
          slat.position.set(side * (0.245 + s * 0.044), 0.712, -2.282);
          slat.rotation.z = side * 0.24;
          group.add(slat);
        }

        // Exposed Rear Tire Wake Vertical Aero Fin Tucked Behind Outer Rear Wheel Arch Edge
        const wakeFin = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.25, 0.11), materials.glossBlack);
        wakeFin.position.set(side * 0.74, 0.335, -2.06);
        group.add(wakeFin);

        // Slim Vertical Rear Side-Marker Strip Along Trailing Edge of Rear Wheel Arch
        const rMarker = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.115, 0.020), materials.seatTrim);
        rMarker.position.set(side * 0.996, 0.55, -1.68);
        rMarker.rotation.x = 0.26;
        group.add(rMarker);
      });

      // Flush Driver-Side (+X) Fuel Filler Door Seam Above Rear Wheel Arch (Photo 2)
      const fuelSeam = new THREE.Mesh(new THREE.RingGeometry(0.064, 0.071, 28), materials.glossBlack);
      fuelSeam.position.set(0.978, 0.818, -0.96);
      fuelSeam.rotation.y = Math.PI / 2;
      fuelSeam.rotation.x = -0.18;
      group.add(fuelSeam);

      // --- 8. Central Exposed V8 Engine Bay Surround, Louvered Spine & Rear Fascia Hardware ---
      const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.22, 0.022), materials.windshield);
      rearGlass.position.set(0, 0.90, -0.60);
      rearGlass.rotation.x = -0.15;
      group.add(rearGlass);

      const deckRailL = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.042, 1.24), materials.satinDark);
      deckRailL.position.set(0.28, 0.925, -1.44);
      deckRailL.rotation.x = -0.105;
      deckRailL.rotation.y = -0.05;
      group.add(deckRailL);
      const deckRailR = deckRailL.clone();
      deckRailR.position.x = -0.28;
      deckRailR.rotation.y = 0.05;
      group.add(deckRailR);

      const deckGlass = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 1.12), materials.darkLens);
      deckGlass.rotation.x = -Math.PI / 2 - 0.105;
      deckGlass.position.set(0, 0.918, -1.44);
      group.add(deckGlass);

      for (let i = 0; i < 7; i++) {
        const louver = new THREE.Mesh(new THREE.BoxGeometry(0.48 - i * 0.018, 0.016, 0.076), materials.satinDark);
        louver.position.set(0, 0.968 - i * 0.019, -0.94 - i * 0.155);
        louver.rotation.x = -0.24;
        group.add(louver);
      }

      const rearUpperPanel = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.22, 0.12), materials.glossBlack);
      rearUpperPanel.position.set(0, 0.735, -2.225);
      group.add(rearUpperPanel);

      const plateBay = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.28, 0.14), materials.glossBlack);
      plateBay.position.set(0, 0.510, -2.18);
      group.add(plateBay);

      const exhaustRim = createHexRingMesh(0.40, 0.142, 0.028, 0.13, materials.gunmetal);
      exhaustRim.position.set(0, 0.762, -2.295);
      group.add(exhaustRim);

      const exhaustBox = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.10, 0.10), materials.glossBlack);
      exhaustBox.position.set(0, 0.762, -2.245);
      group.add(exhaustBox);

      [-0.075, 0.075].forEach(ex => {
        const innerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.08, 16, 1, true), materials.frameMetal);
        innerPipe.rotation.x = Math.PI / 2;
        innerPipe.position.set(ex, 0.762, -2.265);
        group.add(innerPipe);
      });

      const chmsl = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.015, 0.020), materials.rearLight);
      chmsl.position.set(0, 0.870, -2.312);
      group.add(chmsl);

      const plateMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.142, 0.016), materials.plateMat);
      plateMesh.position.set(0, 0.520, -2.258);
      plateMesh.rotation.x = -0.10;
      group.add(plateMesh);

      // Optional Alleggerita Lightweight Carbon Track Wing (Toggled by Trim Level)
      trimTrackWingGroup = new THREE.Group();
      trimTrackWingGroup.visible = false;

      const wingBlade = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.032, 0.24), materials.glossBlack);
      wingBlade.position.set(0, 1.060, -2.23);
      wingBlade.rotation.x = 0.09;
      wingBlade.castShadow = true;
      trimTrackWingGroup.add(wingBlade);

      [-0.87, 0.87].forEach(ex => {
        const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.15, 0.30), materials.bodyPaint);
        endplate.position.set(ex, 1.055, -2.23);
        endplate.castShadow = true;
        trimTrackWingGroup.add(endplate);
      });

      [-0.42, 0.42].forEach(px => {
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.21, 0.15), materials.glossBlack);
        pylon.position.set(px, 0.950, -2.16);
        pylon.rotation.x = -0.22;
        pylon.castShadow = true;
        trimTrackWingGroup.add(pylon);
      });
      group.add(trimTrackWingGroup);
    }
    function buildCab(group) {
      // Steeply Raked Double-Curved Panoramic Wrap-Around Windshield Glass
      const wsCtrlGrid = [
        [[0.72, 0.775, 0.92], [0.43, 0.766, 1.01], [0.00, 0.762, 1.04], [-0.43, 0.766, 1.01], [-0.72, 0.775, 0.92]],
        [[0.66, 0.965, 0.47], [0.39, 0.978, 0.55], [0.00, 0.982, 0.58], [-0.39, 0.978, 0.55], [-0.66, 0.965, 0.47]],
        [[0.58, 1.138, 0.04], [0.34, 1.156, 0.10], [0.00, 1.162, 0.12], [-0.34, 1.156, 0.10], [-0.58, 1.138, 0.04]]
      ];
      const wsMesh = new THREE.Mesh(createSmoothSurface(wsCtrlGrid, 4, 3, false), materials.windshield);
      group.add(wsMesh);

      // Slim Sculpted Jet-Black Windshield Header Rail
      const headerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.585, 1.138, 0.038),
        new THREE.Vector3(0.32, 1.158, 0.098),
        new THREE.Vector3(0.00, 1.164, 0.118),
        new THREE.Vector3(-0.32, 1.158, 0.098),
        new THREE.Vector3(-0.585, 1.138, 0.038)
      ]);
      const headerMesh = new THREE.Mesh(new THREE.TubeGeometry(headerCurve, 20, 0.025, 10, false), materials.glossBlack);
      headerMesh.castShadow = true;
      group.add(headerMesh);

      // Compact Interior Center Rearview Mirror
      const intMirrorStem = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.065, 8), materials.glossBlack);
      intMirrorStem.position.set(0, 1.125, 0.13);
      group.add(intMirrorStem);

      const intMirror = new THREE.Mesh(new THREE.BoxGeometry(0.165, 0.040, 0.022), materials.glossBlack);
      intMirror.position.set(0, 1.088, 0.13);
      group.add(intMirror);

      // Sleek Tapered Jet-Black A-Pillars & Angular Two-Tone Lamborghini Wedge Wing Mirrors
      [-1, 1].forEach(side => {
        const pillarCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.73, 0.774, 0.91),
          new THREE.Vector3(side * 0.665, 0.965, 0.465),
          new THREE.Vector3(side * 0.585, 1.138, 0.038)
        ]);
        const pillar = new THREE.Mesh(new THREE.TubeGeometry(pillarCurve, 18, 0.027, 10, false), materials.glossBlack);
        pillar.scale.set(0.85, 1.0, 1.25);
        pillar.castShadow = true;
        group.add(pillar);

        // Angular Aerodynamic Two-Tone Lamborghini Wing Mirror (Blue upper cap, jet-black lower base & stalk)
        const mirrorGroup = new THREE.Group();
        mirrorGroup.position.set(side * 0.91, 0.755, 0.60);

        // Swept-back sculpted black door stalk
        const stalkShape = new THREE.Shape();
        stalkShape.moveTo(0, 0);
        stalkShape.lineTo(0.06, 0.01);
        stalkShape.lineTo(0.125, 0.072);
        stalkShape.lineTo(0.085, 0.078);
        stalkShape.closePath();
        const stalkGeo = new THREE.ExtrudeGeometry(stalkShape, { depth: 0.032, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 });
        stalkGeo.center();
        const stalk = new THREE.Mesh(stalkGeo, materials.glossBlack);
        stalk.scale.x = side;
        stalk.position.set(side * 0.055, 0.022, -0.01);
        stalk.castShadow = true;
        mirrorGroup.add(stalk);

        // Sharp Angular Hex-Wedge Mirror Housing (Upper Painted Cap + Lower Jet-Black Shell)
        const mShape = new THREE.Shape();
        mShape.moveTo(-0.115, 0.00);
        mShape.lineTo(-0.075, 0.044);
        mShape.lineTo(0.085, 0.040);
        mShape.lineTo(0.120, -0.002);
        mShape.lineTo(0.080, -0.032);
        mShape.lineTo(-0.085, -0.030);
        mShape.closePath();

        const upperCapGeo = new THREE.ExtrudeGeometry(mShape, { depth: 0.078, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
        upperCapGeo.center();
        const capUpper = new THREE.Mesh(upperCapGeo, materials.bodyPaint);
        capUpper.position.set(side * 0.145, 0.068, -0.02);
        capUpper.rotation.y = side * -0.16;
        capUpper.scale.y = 0.72;
        capUpper.castShadow = true;
        mirrorGroup.add(capUpper);

        const capLower = new THREE.Mesh(new THREE.BoxGeometry(0.215, 0.028, 0.082), materials.glossBlack);
        capLower.position.set(side * 0.142, 0.044, -0.022);
        capLower.rotation.y = side * -0.16;
        mirrorGroup.add(capLower);

        group.add(mirrorGroup);
      });

      // Low-Profile Dark Alcantara Cockpit Dashboard & Center Tunnel Console
      const dashUpper = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 0.44), materials.seatLeather);
      dashUpper.position.set(0, 0.730, 0.59);
      group.add(dashUpper);

      const centerConsole = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 1.12), materials.seatLeather);
      centerConsole.position.set(0, 0.45, 0.02);
      group.add(centerConsole);

      // Slanted Center Touchscreen
      const centerScreen = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.19, 0.022), materials.glossBlack);
      centerScreen.position.set(0, 0.65, 0.39);
      centerScreen.rotation.x = -0.35;
      group.add(centerScreen);

      const centerScreenUi = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 0.155), materials.clusterGlow);
      centerScreenUi.position.set(0, 0.65, 0.378);
      centerScreenUi.rotation.y = Math.PI;
      centerScreenUi.rotation.x = 0.35;
      group.add(centerScreenUi);

      // Movable Driver Cockpit Assembly (Glides Smoothly Between Left +0.36 and Right -0.36)
      driverControlsGroup = new THREE.Group();
      driverControlsGroup.position.set(showroomState.currentDriverX, 0, 0);

      // Low Sculpted Digital Gauge Binnacle + Illuminated Instrument Display
      const binnacle = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.085, 0.16), materials.glossBlack);
      binnacle.position.set(0, 0.798, 0.50);
      driverControlsGroup.add(binnacle);

      const gaugeScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.056), materials.clusterGlow);
      gaugeScreen.position.set(0, 0.795, 0.418);
      gaugeScreen.rotation.y = Math.PI;
      driverControlsGroup.add(gaugeScreen);

      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 0.21, 12), materials.satinDark);
      col.rotation.x = Math.PI / 2 - 0.28;
      col.position.set(0, 0.735, 0.39);
      driverControlsGroup.add(col);

      // Flat-Bottom Sport Steering Wheel with Paddle Shifters & Crest
      steeringWheelSpinGroup = new THREE.Group();
      steeringWheelSpinGroup.position.set(0, 0.758, 0.29);
      steeringWheelSpinGroup.rotation.x = -0.28;

      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.017, 10, 28), materials.seatLeather);
      steeringWheelSpinGroup.add(rim);

      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.028, 16), materials.glossBlack);
      hub.rotation.x = Math.PI / 2;
      steeringWheelSpinGroup.add(hub);

      const hubCrest = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.011, 0.012, 5), materials.goldEmblem);
      hubCrest.rotation.x = Math.PI / 2;
      hubCrest.position.set(0, 0, -0.014);
      steeringWheelSpinGroup.add(hubCrest);

      const spokeH = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.022, 0.015), materials.gunmetal);
      steeringWheelSpinGroup.add(spokeH);

      const spokeV = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.12, 0.015), materials.gunmetal);
      spokeV.position.set(0, -0.068, 0);
      steeringWheelSpinGroup.add(spokeV);

      [-0.090, 0.090].forEach(px => {
        const paddle = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.082, 0.009), materials.frameMetal);
        paddle.position.set(px, 0.022, 0.022);
        steeringWheelSpinGroup.add(paddle);
      });

      const topMarker = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.034, 0.034), materials.rearLight);
      topMarker.position.set(0, 0.145, 0);
      steeringWheelSpinGroup.add(topMarker);

      driverControlsGroup.add(steeringWheelSpinGroup);

      // Brushed Aluminum Accelerator & Brake Pedals
      [-0.065, 0.055].forEach((px, idx) => {
        const pedal = new THREE.Mesh(
          new THREE.BoxGeometry(idx === 0 ? 0.040 : 0.062, 0.095, 0.014),
          materials.frameMetal
        );
        pedal.position.set(px, 0.33, 0.68);
        pedal.rotation.x = -0.38;
        driverControlsGroup.add(pedal);
      });

      group.add(driverControlsGroup);

      // Slim Passenger Telemetry Display (Automatically Glides to Opposite Side)
      passengerDisplayGroup = new THREE.Group();
      passengerDisplayGroup.position.set(-showroomState.currentDriverX, 0, 0);

      const passFrame = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.058, 0.026), materials.glossBlack);
      passFrame.position.set(0, 0.748, 0.42);
      passengerDisplayGroup.add(passFrame);

      const passScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.038), materials.clusterGlow);
      passScreen.position.set(0, 0.748, 0.406);
      passScreen.rotation.y = Math.PI;
      passengerDisplayGroup.add(passScreen);

      group.add(passengerDisplayGroup);

      // Twin Low-Slung Dark Sport Bucket Seats with Signature Crisp White Bolster Contour (Photo 1)
      [-0.36, 0.36].forEach(sx => {
        const seatGroup = new THREE.Group();
        seatGroup.position.set(sx, 0.32, -0.18);

        const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.43, 0.10, 0.46), materials.seatLeather);
        cushion.position.set(0, 0.05, 0.12);
        seatGroup.add(cushion);

        // Tapered Sculpted Seat Back & Narrow Racing Headrest
        const backShape = new THREE.Shape();
        backShape.moveTo(-0.21, 0.00);
        backShape.lineTo(0.21, 0.00);
        backShape.lineTo(0.18, 0.42);
        backShape.lineTo(0.115, 0.68);
        backShape.lineTo(-0.115, 0.68);
        backShape.lineTo(-0.18, 0.42);
        backShape.closePath();

        const backGeo = new THREE.ExtrudeGeometry(backShape, { depth: 0.085, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2 });
        backGeo.center();
        const backMesh = new THREE.Mesh(backGeo, materials.seatLeather);
        backMesh.position.set(0, 0.39, -0.14);
        backMesh.rotation.x = -0.30;
        backMesh.castShadow = true;
        seatGroup.add(backMesh);

        // Signature Silver/Ice-White Tapered Shoulder Bolster Strips Visible Through Windshield
        [-0.128, 0.128].forEach(bx => {
          const trimSide = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.40, 0.095), materials.seatTrim);
          trimSide.position.set(bx, 0.46, -0.155);
          trimSide.rotation.x = -0.30;
          trimSide.rotation.z = bx > 0 ? 0.16 : -0.16;
          seatGroup.add(trimSide);
        });

        const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.015, 0.010, 5), materials.seatTrim);
        emblem.position.set(0, 0.59, -0.155);
        emblem.rotation.x = Math.PI / 2 - 0.30;
        seatGroup.add(emblem);

        group.add(seatGroup);
      });
    
      const addPanel = (w, h, d, y, z) => {
        const p = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), materials.satinDark);
        p.position.set(0, y, z);
        group.add(p);
      };
      addPanel(1.86, 0.03, 1.66, 0.17, 0.15);  // cabin floor
      addPanel(1.84, 0.60, 0.03, 0.47, 0.96);  // footwell wall
      addPanel(1.18, 0.02, 4.0, 0.16, -0.05);  // underbody
    }
    function buildWheels(group) {
      wheelRig = [];
      const wheelConfigs = [
        { name: 'FL', side: 1, isFront: true, x: SPECS.frontTrackHalf, y: SPECS.frontTireRadius, z: SPECS.frontAxleZ, tireR: SPECS.frontTireRadius, rimR: SPECS.frontRimRadius, width: SPECS.frontTireWidth },
        { name: 'FR', side: -1, isFront: true, x: -SPECS.frontTrackHalf, y: SPECS.frontTireRadius, z: SPECS.frontAxleZ, tireR: SPECS.frontTireRadius, rimR: SPECS.frontRimRadius, width: SPECS.frontTireWidth },
        { name: 'RL', side: 1, isFront: false, x: SPECS.rearTrackHalf, y: SPECS.rearTireRadius, z: SPECS.rearAxleZ, tireR: SPECS.rearTireRadius, rimR: SPECS.rearRimRadius, width: SPECS.rearTireWidth },
        { name: 'RR', side: -1, isFront: false, x: -SPECS.rearTrackHalf, y: SPECS.rearTireRadius, z: SPECS.rearAxleZ, tireR: SPECS.rearTireRadius, rimR: SPECS.rearRimRadius, width: SPECS.rearTireWidth }
      ];

      wheelConfigs.forEach(cfg => {
        const holder = new THREE.Group();
        holder.position.set(cfg.x, cfg.y, cfg.z);

        const steerPivot = new THREE.Group();
        holder.add(steerPivot);

        // Sculpted Curved Multi-Piston Monoblock Brake Caliper (Fixed to upright, does not spin)
        const caliperArc = new THREE.TorusGeometry(cfg.rimR * 0.69, 0.036, 8, 12, 0.92);
        const caliper = new THREE.Mesh(caliperArc, materials.caliperMat);
        caliper.rotation.y = Math.PI / 2;
        caliper.rotation.x = cfg.isFront ? -0.42 : Math.PI - 0.50;
        caliper.position.x = cfg.side * 0.028;
        steerPivot.add(caliper);

        // Rotating Wheel & Tire Assembly
        const spinGroup = new THREE.Group();
        steerPivot.add(spinGroup);

        // Sculpted Ultra-Low-Profile Tire
        const tire = new THREE.Mesh(createTireGeometry(cfg.tireR, cfg.rimR, cfg.width), materials.tireRubber);
        tire.castShadow = true;
        tire.receiveShadow = true;
        spinGroup.add(tire);

        // Deep Concave Stepped Rim Barrel & Rolled Outer Lip
        const barrel = new THREE.Mesh(
          new THREE.CylinderGeometry(cfg.rimR, cfg.rimR, cfg.width * 0.88, 36, 1, true),
          materials.wheelGloss
        );
        barrel.rotation.z = Math.PI / 2;
        spinGroup.add(barrel);

        const outerLip = new THREE.Mesh(new THREE.TorusGeometry(cfg.rimR - 0.007, 0.012, 10, 40), materials.wheelGloss);
        outerLip.rotation.y = Math.PI / 2;
        outerLip.position.x = cfg.side * (cfg.width * 0.43);
        spinGroup.add(outerLip);

        const innerRing = new THREE.Mesh(new THREE.TorusGeometry(cfg.rimR - 0.020, 0.009, 8, 36), materials.wheelGloss);
        innerRing.rotation.y = Math.PI / 2;
        innerRing.position.x = cfg.side * (cfg.width * 0.36);
        spinGroup.add(innerRing);

        // Cross-Drilled Carbon-Ceramic Brake Disc Rotor (Procedural Texture)
        const disc = new THREE.Mesh(
          new THREE.CylinderGeometry(cfg.rimR * 0.80, cfg.rimR * 0.80, 0.022, 32),
          materials.brakeDisc
        );
        disc.rotation.z = Math.PI / 2;
        disc.position.x = cfg.side * 0.012;
        spinGroup.add(disc);

        // 5 Intricate Deep-Concave Forged Split-Y Spokes (Stem -> Twin Tapered Y-Forks)
        const hubX = cfg.side * (cfg.width * (cfg.isFront ? 0.19 : 0.14));
        const midX = cfg.side * (cfg.width * 0.31);
        const rimX = cfg.side * (cfg.width * 0.41);
        const splitR = cfg.rimR * 0.42;
        const rimR = cfg.rimR - 0.012;

        const addSpokeSegment = (p1, p2, radius) => {
          const dir = new THREE.Vector3().subVectors(p2, p1);
          const len = dir.length();
          const seg = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.82, radius, len, 6), materials.wheelGloss);
          seg.position.copy(p1).add(p2).multiplyScalar(0.5);
          seg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
          spinGroup.add(seg);
        };

        for (let i = 0; i < 5; i++) {
          const baseA = (i / 5) * Math.PI * 2;
          const pHub = new THREE.Vector3(hubX, Math.cos(baseA) * 0.048, Math.sin(baseA) * 0.048);
          const pSplit = new THREE.Vector3(midX, Math.cos(baseA) * splitR, Math.sin(baseA) * splitR);
          addSpokeSegment(pHub, pSplit, 0.018);

          // Main Y-forks sweeping outward to rim barrel
          [-0.255, 0.255].forEach(dA => {
            const forkA = baseA + dA;
            const pTip = new THREE.Vector3(rimX, Math.cos(forkA) * rimR, Math.sin(forkA) * rimR);
            addSpokeSegment(pSplit, pTip, 0.0135);

            // Fine secondary mesh sub-spoke connecting adjacent Y-forks (intricate forged spider web)
            const subA = baseA + dA * 0.56;
            const pSubMid = new THREE.Vector3((midX + rimX) * 0.5, Math.cos(subA) * (cfg.rimR * 0.72), Math.sin(subA) * (cfg.rimR * 0.72));
            addSpokeSegment(pSplit, pSubMid, 0.0095);
          });

          // 5 Metallic Lug Bolts Around Center Hub
          const lugA = baseA + Math.PI / 5;
          const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0085, 0.024, 6), materials.frameMetal);
          lug.rotation.z = Math.PI / 2;
          lug.position.set(hubX + cfg.side * 0.016, Math.cos(lugA) * 0.046, Math.sin(lugA) * 0.046);
          spinGroup.add(lug);
        }

        // Recessed Center Hub & Gold Lamborghini Center Cap
        const hubMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.068, 0.052, 20), materials.wheelGloss);
        hubMesh.rotation.z = Math.PI / 2;
        hubMesh.position.x = hubX;
        spinGroup.add(hubMesh);

        const capMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.029, 0.029, 0.016, 18), materials.goldEmblem);
        capMesh.rotation.z = Math.PI / 2;
        capMesh.position.x = hubX + cfg.side * 0.026;
        spinGroup.add(capMesh);

        group.add(holder);

        wheelRig.push({
          name: cfg.name,
          side: cfg.side,
          isFront: cfg.isFront,
          nominalX: cfg.x,
          nominalY: cfg.y,
          nominalZ: cfg.z,
          tireR: cfg.tireR,
          holder: holder,
          steerPivot: steerPivot,
          spinGroup: spinGroup,
          spinAngle: 0,
          suspY: 0,
          suspVel: 0
        });
      });
    }
// merge static meshes that share a material into one mesh each (hundreds of draw calls -> a few dozen)
function mergeStatic(root,skip){
 root.updateMatrixWorld(true);const buckets=new Map(),dead=[],inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),rel=new THREE.Matrix4();
 const hidden=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return true;return false},skipped=o=>{for(let p=o;p;p=p.parent)if(skip.has(p))return true;return false};
 root.traverse(o=>{if(!o.isMesh||Array.isArray(o.material)||hidden(o)||skipped(o))return;const g=o.geometry,a=g&&g.attributes;if(!a||!a.position||a.color)return;
  const key=o.material.uuid+'|'+(a.uv?1:0)+(a.normal?1:0)+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+'|'+o.renderOrder;let b=buckets.get(key);if(!b)buckets.set(key,b={m:o.material,l:[],cs:o.castShadow,rs:o.receiveShadow,ro:o.renderOrder,uv:!!a.uv,nr:!!a.normal});b.l.push(o);dead.push(o)});
 const nm=new THREE.Matrix3(),v=new THREE.Vector3();
 buckets.forEach(b=>{const P=[],N=[],U=[];b.l.forEach(o=>{const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry,pa=g.attributes.position,na=g.attributes.normal,ua=g.attributes.uv;rel.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(rel);
   for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i).applyMatrix4(rel);P.push(v.x,v.y,v.z);if(b.nr){v.fromBufferAttribute(na,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z)}if(b.uv)U.push(ua.getX(i),ua.getY(i))}});
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));if(b.nr)geo.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));else geo.computeVertexNormals();if(b.uv)geo.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));
  const m=new THREE.Mesh(geo,b.m);m.castShadow=b.cs;m.receiveShadow=b.rs;m.renderOrder=b.ro;root.add(m)});
 dead.forEach(o=>{o.parent&&o.parent.remove(o);o.geometry.dispose&&0})}
// reflections for the paint: a small procedural studio, rendered once with the game's renderer
let envTex=null;
function makeEnv(renderer){if(envTex)return envTex;const pm=new THREE.PMREMGenerator(renderer);pm.compileEquirectangularShader();const es=new THREE.Scene();es.background=new THREE.Color(0x2a3140);
 const mk=c=>new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}),add=(w,h,x,y,z,c,la)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mk(c));p.position.set(x,y,z);if(la)p.lookAt(0,.6,0);else p.rotation.x=Math.PI/2;es.add(p)};
 add(15,7.5,0,7.8,.5,0xf4f8ff,false);add(11,3.2,-7.5,3.2,5.2,0xc8e4ff,true);add(10,2.4,8,3.4,2,0xdde8f8,true);add(12,2.4,0,2.8,-9,0xf4f8ff,true);
 const fl=new THREE.Mesh(new THREE.PlaneGeometry(34,34),mk(0x3a4352));fl.position.y=-4;fl.rotation.x=-Math.PI/2;es.add(fl);envTex=pm.fromScene(es,.04).texture;pm.dispose();return envTex}
// build one complete car. hex = body colour (number) or null for Blu Cepheus; renderer = game renderer (for reflections)
function make(hex,renderer){
 materials={};carLightsRefs={whiteMat:null,redMat:null,rearGlow:null};showroomState={currentDriverX:-0.36}; // right-hand drive, like the game's cockpit
 trimTrackWingGroup=null;driverControlsGroup=null;passengerDisplayGroup=null;steeringWheelSpinGroup=null;wheelRig=[];
 createMaterials();const M=materials,L=carLightsRefs;
 const root=new THREE.Group(),bodyG=new THREE.Group(),cabG=new THREE.Group(),whG=new THREE.Group();
 buildBodyShell(bodyG);buildCab(cabG);buildWheels(whG);root.add(bodyG,cabG,whG);
 if(trimTrackWingGroup)trimTrackWingGroup.visible=false;
 M.wheelGloss.color.setHex(0x0e1014);M.wheelGloss.metalness=.62;M.wheelGloss.roughness=.18;M.caliperMat.color.setHex(0x26292f);
 const wr=wheelRig.slice(),sw=steeringWheelSpinGroup,keep=new Set(wr.map(w=>w.holder));if(sw)keep.add(sw);
 mergeStatic(root,keep);wr.forEach(w=>mergeStatic(w.spinGroup,new Set()));if(sw)mergeStatic(sw,new Set());
 if(renderer){const e=makeEnv(renderer);Object.keys(M).forEach(k=>{const m=M[k];if(m&&m.isMeshStandardMaterial){m.envMap=e;m.needsUpdate=true}})}
 const inst={group:root,wheels:wr,wheel:sw,paintMat:M.bodyPaint,lamps:L,
  setColor(h,finish){const o=finish||PAINT_OPTIONS[0];M.bodyPaint.color.setHex(h);M.bodyPaint.metalness=o.metalness;M.bodyPaint.roughness=o.roughness;M.bodyPaint.clearcoat=o.clearcoat;M.bodyPaint.clearcoatRoughness=o.clearcoatRoughness},
  animate(steer,spin,steerWheelZ){wr.forEach(w=>{if(w.isFront)w.steerPivot.rotation.y=steer;w.spinGroup.rotation.x=spin});if(sw)sw.rotation.z=steerWheelZ},
  headlights(on){if(L.whiteMat){L.whiteMat.emissiveIntensity=on?1.6:.12}}};
 inst.setColor(hex==null?PAINT_OPTIONS[0].colorInt:hex,hex==null?PAINT_OPTIONS[0]:null);
 return inst}
return{make,PAINT_OPTIONS,SPECS}})();
return{
 name:'Lamborghini Temerario Spyder',
 paints:LAMBO.PAINT_OPTIONS.map(p=>({name:p.name,finish:p.finish,hex:p.hex,color:p.colorInt,metalness:p.metalness,roughness:p.roughness,clearcoat:p.clearcoat,clearcoatRoughness:p.clearcoatRoughness})),
 seat:[-.30,1.08,-.2],                       // driver's eye position (right-hand drive, like the game's cockpit)
 wheel:{pos:[-.36,.758,.29],rx:-.28},       // steering wheel position + tilt (the driver's hands follow it)
 make(o){const i=LAMBO.make(o.color==null?null:o.color,o.renderer),sc=i.setColor,P0=LAMBO.PAINT_OPTIONS[0];
  i.setColor=(h,f)=>h==null?sc(P0.colorInt,P0):sc(h,f);return i}};



