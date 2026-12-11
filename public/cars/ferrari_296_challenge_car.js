// ============================================================================
// GARAGE CAR FILE — Ferrari 296 Challenge #32 (built in: body, cabin, wheels + paint colours)
// Car files are plain JavaScript. The game runs  new Function('THREE', code)(THREE)  and the file must
// `return` a car description (see car-template.js for the format).
// Converted from the standalone showroom HTML: showroom UI, snow, drive mode, X-ray / exploded views removed.
// Cockpit is right-hand drive (driver at x = -0.30) to match the game's cockpit.
// ============================================================================

const FERRARI=(()=>{
'use strict';
      const SPEC = {
        lengthAero: 4.851,
        lengthBody: 4.602,
        widthBody: 1.958,
        widthMirrors: 2.12,
        heightWing: 1.231,
        heightRoof: 1.159,
        wheelbase: 2.60,
        frontAxleZ: 1.30,
        rearAxleZ: -1.30,
        frontTireR: 0.34,
        frontTireW: 0.28,
        rearTireR: 0.36,
        rearTireW: 0.30,
        rimRadius: 0.2413,
        colors: {
          rosso: 0xB81414,
          rossoHex: '#B81414',
          white: 0xECECEC,
          whiteHex: '#ECECEC',
          carbon: 0x1C1D20,
          carbonHex: '#1C1D20',
          wheel: 0x32353B,
          wheelHex: '#32353B',
          yellow: 0xE5B822,
          yellowHex: '#E5B822',
          glass: 0x0B0C0E,
          glassHex: '#0B0C0E'
        }
      };

      const PAINT_OPTIONS = [
        { id: 'rosso-corsa', name: 'Rosso Corsa', finish: 'Solid', hex: '#B81414', colorInt: 0xB81414, metalness: 0.24, roughness: 0.16, clearcoat: 0.85, clearcoatRoughness: 0.10 },
        { id: 'giallo-modena', name: 'Giallo Modena', finish: 'Solid', hex: '#E5B822', colorInt: 0xE5B822, metalness: 0.22, roughness: 0.16, clearcoat: 0.85, clearcoatRoughness: 0.10 },
        { id: 'blu-tour-de-france', name: 'Blu Tour de France', finish: 'Metallic', hex: '#163FA8', colorInt: 0x163FA8, metalness: 0.28, roughness: 0.15, clearcoat: 0.85, clearcoatRoughness: 0.10 },
        { id: 'bianco-avus', name: 'Bianco Avus', finish: 'Gloss', hex: '#F3F5F9', colorInt: 0xF3F5F9, metalness: 0.16, roughness: 0.14, clearcoat: 0.85, clearcoatRoughness: 0.10 },
        { id: 'grigio-silverstone', name: 'Grigio Silverstone', finish: 'Metallic', hex: '#6B727E', colorInt: 0x6B727E, metalness: 0.45, roughness: 0.20, clearcoat: 0.85, clearcoatRoughness: 0.10 },
        { id: 'nero-daytona', name: 'Nero Daytona', finish: 'Metallic', hex: '#191B20', colorInt: 0x191B20, metalness: 0.28, roughness: 0.20, clearcoat: 0.85, clearcoatRoughness: 0.10 }
      ];

      const TRIM_CORSA = { name: 'Corsa Standard', wheelColor: 0x2C2F35, wheelMetal: 0.72, wheelRough: 0.34, caliperColor: 0xB81414 };

      // per-build state (reset in make())
      let activePaint = PAINT_OPTIONS[0];
      let activeTrim = TRIM_CORSA;
      let chassisGroup = null, cockpitRig = null, carMats = null, caliperMatRef = null, wingBottomMatRef = null;
      let rainLightMat = null, steeringWheelSpinGroup = null;
      let paintableShellMats = [], wheelRig = [];

      function sampleSpline(x, pts) {
        const n = pts.length;
        if (x <= pts[0][0]) return pts[0][1];
        if (x >= pts[n - 1][0]) return pts[n - 1][1];

        let i = 0;
        while (i < n - 2 && x > pts[i + 1][0]) i++;

        const x0 = pts[i][0], y0 = pts[i][1];
        const x1 = pts[i + 1][0], y1 = pts[i + 1][1];
        const h = x1 - x0;
        const t = (x - x0) / h;

        const d = [];
        for (let k = 0; k < n - 1; k++) {
          d.push((pts[k + 1][1] - pts[k][1]) / (pts[k + 1][0] - pts[k][0]));
        }

        const m = new Array(n).fill(0);
        m[0] = d[0];
        m[n - 1] = d[n - 2];
        for (let k = 1; k < n - 1; k++) {
          if (d[k - 1] * d[k] <= 0) {
            m[k] = 0;
          } else {
            m[k] = 0.5 * (d[k - 1] + d[k]);
          }
        }

        const t2 = t * t;
        const t3 = t2 * t;
        const h00 = 2 * t3 - 3 * t2 + 1;
        const h10 = t3 - 2 * t2 + t;
        const h01 = -2 * t3 + 3 * t2;
        const h11 = t3 - t2;

        return h00 * y0 + h10 * h * m[i] + h01 * y1 + h11 * h * m[i + 1];
      }

      function smoothstep(edge0, edge1, x) {
        const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
        return t * t * (3 - 2 * t);
      }


      /**
       * Safe rounded rectangle helper compatible with all browsers.
       */
      function traceRoundRect(ctx, x, y, w, h, r) {
        const radius = Math.min(r, w / 2, h / 2);
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + w - radius, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
        ctx.lineTo(x + w, y + h - radius);
        ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
        ctx.lineTo(x + radius, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
      }

      function isLightPaintHex(hex) {
        const clean = (hex || '').replace('#', '');
        if (clean.length !== 6) return false;
        const r = parseInt(clean.slice(0, 2), 16);
        const g = parseInt(clean.slice(2, 4), 16);
        const b = parseInt(clean.slice(4, 6), 16);
        return (0.299 * r + 0.587 * g + 0.114 * b) > 195;
      }

      // ========================================================================
      // 2. PROCEDURAL CANVAS TEXTURES (100% CODE-GENERATED, ZERO IMAGE FILES)
      // ========================================================================

      function createCarbonTexture() {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const ctx = c.getContext('2d');

        ctx.fillStyle = '#18191c';
        ctx.fillRect(0, 0, 128, 128);

        for (let y = 0; y < 128; y += 8) {
          for (let x = 0; x < 128; x += 8) {
            const alt = ((x + y) / 8) % 2 === 0;
            ctx.fillStyle = alt ? '#23252a' : '#151619';
            ctx.fillRect(x, y, 4, 8);
            ctx.fillStyle = alt ? '#1d1f24' : '#282b31';
            ctx.fillRect(x + 4, y, 4, 8);
          }
        }

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(14, 14);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function createMeshTexture() {
        const c = document.createElement('canvas');
        c.width = 128;
        c.height = 128;
        const ctx = c.getContext('2d');

        ctx.fillStyle = '#08090b';
        ctx.fillRect(0, 0, 128, 128);

        ctx.strokeStyle = '#2a2d33';
        ctx.lineWidth = 3;
        const step = 16;
        for (let i = -128; i < 256; i += step) {
          ctx.beginPath();
          ctx.moveTo(i, 0);
          ctx.lineTo(i + 128, 128);
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(i + 128, 0);
          ctx.lineTo(i, 128);
          ctx.stroke();
        }

        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(10, 4);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function drawFerrariShield(ctx, cx, cy, w, h) {
        ctx.save();
        ctx.translate(cx, cy);

        ctx.beginPath();
        ctx.moveTo(-w * 0.5, -h * 0.48);
        ctx.lineTo(w * 0.5, -h * 0.48);
        ctx.lineTo(w * 0.48, h * 0.05);
        ctx.quadraticCurveTo(w * 0.42, h * 0.35, 0, h * 0.52);
        ctx.quadraticCurveTo(-w * 0.42, h * 0.35, -w * 0.48, h * 0.05);
        ctx.closePath();

        ctx.fillStyle = SPEC.colors.yellowHex;
        ctx.fill();
        ctx.lineWidth = Math.max(1.5, w * 0.06);
        ctx.strokeStyle = '#111214';
        ctx.stroke();

        ctx.fillStyle = '#009246';
        ctx.fillRect(-w * 0.43, -h * 0.44, w * 0.285, h * 0.11);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-w * 0.145, -h * 0.44, w * 0.29, h * 0.11);
        ctx.fillStyle = '#ce2b37';
        ctx.fillRect(w * 0.145, -h * 0.44, w * 0.285, h * 0.11);

        ctx.fillStyle = '#111214';
        ctx.beginPath();
        ctx.moveTo(-w * 0.18, h * 0.34);
        ctx.lineTo(-w * 0.05, h * 0.08);
        ctx.lineTo(-w * 0.24, -h * 0.08);
        ctx.lineTo(-w * 0.10, -h * 0.22);
        ctx.lineTo(w * 0.08, -h * 0.26);
        ctx.lineTo(w * 0.14, -h * 0.12);
        ctx.lineTo(w * 0.24, -h * 0.02);
        ctx.lineTo(w * 0.12, h * 0.12);
        ctx.lineTo(w * 0.20, h * 0.34);
        ctx.lineTo(w * 0.05, h * 0.22);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }

      function createSideLiveryTexture(isLeftSide, paintHex = SPEC.colors.rossoHex) {
        const W = 2048;
        const H = 512;
        const c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        const ctx = c.getContext('2d');

        const zToX = (z) => ((z + 2.28) / 4.56) * W;
        const yToY = (y) => (1 - (y - 0.08) / 0.84) * H;
        const isLightPaint = isLightPaintHex(paintHex);
        const stripeColor = isLightPaint ? '#181A20' : SPEC.colors.whiteHex;
        const stripeAccent = isLightPaint ? SPEC.colors.rossoHex : stripeColor;
        const numberFill = isLightPaint ? SPEC.colors.rossoHex : paintHex;
        const numberStroke = isLightPaint ? '#181A20' : SPEC.colors.whiteHex;

        ctx.fillStyle = paintHex;
        ctx.fillRect(0, 0, W, H);

        // Lower flank aero contrast band
        ctx.fillStyle = isLightPaint ? '#20232B' : SPEC.colors.whiteHex;
        ctx.beginPath();
        ctx.moveTo(zToX(0.68), yToY(0.11));
        ctx.lineTo(zToX(-2.26), yToY(0.11));
        ctx.lineTo(zToX(-2.26), yToY(0.58));
        ctx.lineTo(zToX(-1.68), yToY(0.55));
        ctx.lineTo(zToX(-0.92), yToY(0.36));
        ctx.lineTo(zToX(0.56), yToY(0.22));
        ctx.closePath();
        ctx.fill();

        // Crisp Rosso Corsa pinstripe separating white bodywork from dark lower flank
        if (isLightPaint) {
          ctx.strokeStyle = SPEC.colors.rossoHex;
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(zToX(-2.26), yToY(0.58));
          ctx.lineTo(zToX(-1.68), yToY(0.55));
          ctx.lineTo(zToX(-0.92), yToY(0.36));
          ctx.lineTo(zToX(0.56), yToY(0.22));
          ctx.stroke();
        }

        ctx.fillStyle = '#141519';
        ctx.fillRect(0, yToY(0.165), W, H);

        const stripeYs = [0.275, 0.308, 0.342, 0.376, 0.410, 0.446];
        stripeYs.forEach((sy, idx) => {
          ctx.fillStyle = idx === 5 ? stripeAccent : stripeColor;
          const thickness = idx === 5 ? 9 : (idx === 0 ? 7 : 5.5);
          const yStart = yToY(sy);
          ctx.beginPath();
          ctx.moveTo(zToX(0.76), yStart + 20);
          ctx.lineTo(zToX(-2.26), yStart - 24);
          ctx.lineTo(zToX(-2.26), yStart - 24 + thickness);
          ctx.lineTo(zToX(0.76), yStart + 20 + thickness);
          ctx.closePath();
          ctx.fill();
        });

        ctx.save();
        ctx.fillStyle = paintHex;
        const numCenterX = zToX(-0.28);
        const numCenterY = yToY(0.385);
        ctx.translate(numCenterX, numCenterY);
        ctx.rotate(-0.024);
        ctx.fillRect(-132, -56, 264, 110);

        ctx.save();
        if (isLeftSide) {
          ctx.scale(-1, 1);
        }
        ctx.font = 'italic 900 120px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 11;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = numberStroke;
        ctx.strokeText('32', 0, 5);
        ctx.fillStyle = numberFill;
        ctx.fillText('32', 0, 5);
        ctx.restore();
        ctx.restore();

        for (let k = 0; k < 5; k++) {
          const yy = yToY(0.39 + k * 0.032);
          ctx.fillStyle = isLightPaint ? '#181A20' : paintHex;
          ctx.fillRect(zToX(-2.26), yy, zToX(-1.66) - zToX(-2.26), 6);
        }

        ctx.save();
        ctx.translate(zToX(-1.95), yToY(0.555));
        if (isLeftSide) ctx.scale(-1, 1);
        ctx.fillStyle = isLightPaint ? '#F3F5F9' : '#181a1f';
        ctx.font = 'italic 800 19px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('CHALLENGE', 0, 0);
        ctx.restore();

        ctx.save();
        ctx.translate(zToX(-0.74), yToY(0.79));
        if (isLeftSide) ctx.scale(-1, 1);
        ctx.fillStyle = SPEC.colors.yellowHex;
        ctx.font = '800 14px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('FUEL ▸', 0, 0);
        ctx.restore();

        drawFerrariShield(ctx, zToX(0.74), yToY(0.58), 34, 42);

        ctx.save();
        ctx.fillStyle = '#d4d8df';
        ctx.font = '700 13px Inter, sans-serif';
        ctx.textAlign = 'center';
        const sponsors = ['PIRELLI', 'SHELL', 'BREMBO', 'OMP', 'SADEV', 'SPRINT'];
        sponsors.forEach((txt, i) => {
          const sx = zToX(0.54 - i * 0.22);
          const sy = yToY(0.145);
          ctx.save();
          ctx.translate(sx, sy);
          if (isLeftSide) ctx.scale(-1, 1);
          ctx.fillText(txt, 0, 0);
          ctx.restore();
        });
        ctx.restore();

        ctx.strokeStyle = 'rgba(20, 8, 8, 0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(zToX(0.68), yToY(0.18));
        ctx.lineTo(zToX(0.70), yToY(0.68));
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(zToX(-0.46), yToY(0.18));
        ctx.quadraticCurveTo(zToX(-0.56), yToY(0.45), zToX(-0.42), yToY(0.75));
        ctx.stroke();

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = 8;
        return tex;
      }

      function createTopLiveryTexture(paintHex = SPEC.colors.rossoHex) {
        const W = 1024;
        const H = 2048;
        const c = document.createElement('canvas');
        c.width = W;
        c.height = H;
        const ctx = c.getContext('2d');

        const xToPx = (x) => ((x + 1.0) / 2.0) * W;
        const zToPy = (z) => (1 - (z + 2.28) / 4.56) * H;
        const isLightPaint = isLightPaintHex(paintHex);
        const stripeColor = isLightPaint ? '#181A20' : SPEC.colors.whiteHex;
        const stripeAccent = isLightPaint ? SPEC.colors.rossoHex : stripeColor;
        const numberFill = isLightPaint ? SPEC.colors.rossoHex : paintHex;
        const numberStroke = isLightPaint ? '#181A20' : SPEC.colors.whiteHex;

        ctx.fillStyle = paintHex;
        ctx.fillRect(0, 0, W, H);

        ctx.fillStyle = stripeColor;
        ctx.fillRect(xToPx(-0.225), zToPy(2.28), xToPx(-0.185) - xToPx(-0.225), zToPy(0.84) - zToPy(2.28));
        ctx.fillStyle = stripeAccent;
        ctx.fillRect(xToPx(-0.165), zToPy(2.28), xToPx(-0.085) - xToPx(-0.165), zToPy(0.84) - zToPy(2.28));

        const hoodStripes = [
          { x0: -0.062, x1: -0.044 },
          { x0: -0.028, x1:  0.008 },
          { x0:  0.026, x1:  0.056 },
          { x0:  0.072, x1:  0.092 },
          { x0:  0.112, x1:  0.146 },
          { x0:  0.164, x1:  0.194 },
          { x0:  0.212, x1:  0.232 }
        ];
        hoodStripes.forEach((st, idx) => {
          ctx.fillStyle = (isLightPaint && idx === 3) ? stripeAccent : stripeColor;
          ctx.fillRect(xToPx(st.x0), zToPy(1.86), xToPx(st.x1) - xToPx(st.x0), zToPy(0.86) - zToPy(1.86));
        });

        const slatZs = [1.74, 1.63, 1.52, 1.40, 1.28, 1.15];
        slatZs.forEach((sz, idx) => {
          ctx.fillStyle = idx < 3 ? 'rgba(14, 15, 19, 0.85)' : paintHex;
          const bw = 0.24 + idx * 0.015;
          ctx.fillRect(xToPx(-bw), zToPy(sz), xToPx(bw) - xToPx(-bw), 18);
        });

        ctx.save();
        ctx.translate(xToPx(0.085), zToPy(1.94));
        ctx.scale(1, -1);
        ctx.font = 'italic 900 78px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 8;
        ctx.lineJoin = 'round';
        ctx.strokeStyle = numberStroke;
        ctx.strokeText('32', 0, 0);
        ctx.fillStyle = numberFill;
        ctx.fillText('32', 0, 0);
        ctx.restore();

        const bx = xToPx(-0.022);
        const bw = xToPx(0.022) - bx;
        const by = zToPy(2.14);
        ctx.fillStyle = SPEC.colors.yellowHex;
        ctx.fillRect(bx, by, bw, 32);
        ctx.strokeStyle = '#111214';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, by, bw, 32);
        ctx.fillStyle = '#111214';
        ctx.fillRect(xToPx(-0.008), by + 10, xToPx(0.008) - xToPx(-0.008), 14);

        const rearDeckStripes = [
          { x0: -0.225, x1: -0.185 },
          { x0: -0.165, x1: -0.085 },
          { x0: -0.055, x1: -0.035 },
          { x0: -0.015, x1:  0.015 },
          { x0:  0.040, x1:  0.068 },
          { x0:  0.095, x1:  0.125 },
          { x0:  0.155, x1:  0.180 },
          { x0:  0.205, x1:  0.225 }
        ];
        rearDeckStripes.forEach((st, idx) => {
          ctx.fillStyle = (isLightPaint && idx === 1) ? stripeAccent : stripeColor;
          ctx.fillRect(xToPx(st.x0), zToPy(-1.90), xToPx(st.x1) - xToPx(st.x0), zToPy(-2.28) - zToPy(-1.90));
        });

        ctx.strokeStyle = 'rgba(20, 6, 6, 0.45)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(xToPx(-0.48), zToPy(0.86));
        ctx.quadraticCurveTo(xToPx(-0.56), zToPy(1.45), xToPx(-0.42), zToPy(2.02));
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(xToPx(0.48), zToPy(0.86));
        ctx.quadraticCurveTo(xToPx(0.56), zToPy(1.45), xToPx(0.42), zToPy(2.02));
        ctx.stroke();

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = 8;
        return tex;
      }

      function createRoofTexture(paintHex = SPEC.colors.rossoHex) {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 512;
        const ctx = c.getContext('2d');
        const isLightPaint = isLightPaintHex(paintHex);

        ctx.fillStyle = paintHex;
        ctx.fillRect(0, 0, 512, 512);

        const stripes = [
          { cx: 186, w: 12 },
          { cx: 214, w: 28 },
          { cx: 242, w: 8 },
          { cx: 258, w: 12 },
          { cx: 278, w: 10 },
          { cx: 296, w: 8 },
          { cx: 314, w: 10 },
          { cx: 332, w: 7 }
        ];
        stripes.forEach((s, idx) => {
          ctx.fillStyle = isLightPaint
            ? (idx === 1 ? SPEC.colors.rossoHex : '#181A20')
            : SPEC.colors.whiteHex;
          ctx.fillRect(s.cx - s.w / 2, 0, s.w, 512);
        });

        ctx.strokeStyle = 'rgba(20, 10, 10, 0.42)';
        ctx.lineWidth = 3;
        ctx.strokeRect(136, 150, 240, 200);

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function createTireSidewallTexture() {
        const S = 512;
        const c = document.createElement('canvas');
        c.width = S;
        c.height = S;
        const ctx = c.getContext('2d');
        const cx = S / 2;
        const cy = S / 2;

        ctx.fillStyle = '#151619';
        ctx.fillRect(0, 0, S, S);

        ctx.strokeStyle = '#1f2126';
        ctx.lineWidth = 2;
        [196, 212, 232].forEach((r) => {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        });

        function drawCurvedText(text, radius, startAngle, stepAngle, color) {
          ctx.save();
          ctx.fillStyle = color;
          ctx.font = '800 22px Inter, Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          for (let i = 0; i < text.length; i++) {
            const ang = startAngle + i * stepAngle;
            ctx.save();
            ctx.translate(cx + Math.cos(ang) * radius, cy + Math.sin(ang) * radius);
            ctx.rotate(ang + Math.PI / 2);
            ctx.fillText(text[i], 0, 0);
            ctx.restore();
          }
          ctx.restore();
        }

        drawCurvedText('PIRELLI', 214, -Math.PI * 0.68, 0.11, SPEC.colors.yellowHex);
        drawCurvedText('P ZERO', 214, Math.PI * 0.34, 0.11, SPEC.colors.yellowHex);

        ctx.strokeStyle = SPEC.colors.yellowHex;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.arc(cx, cy, 214, -0.18, 0.18);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, 214, Math.PI - 0.18, Math.PI + 0.18);
        ctx.stroke();

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = 8;
        return tex;
      }

      function createWingTopTexture() {
        const c = document.createElement('canvas');
        c.width = 1024;
        c.height = 256;
        const ctx = c.getContext('2d');

        ctx.fillStyle = SPEC.colors.carbonHex;
        ctx.fillRect(0, 0, 1024, 256);

        ctx.fillStyle = SPEC.colors.whiteHex;
        const barWidths = [16, 8, 24, 12, 18, 8, 28, 10, 22, 14, 18, 8, 26, 12, 20, 10, 24, 14, 16, 8, 22, 12, 18];
        let xCursor = 56;
        barWidths.forEach((bw, idx) => {
          if (xCursor + bw > 968) return;
          const yTop = idx % 3 === 0 ? 18 : 34;
          const h = idx % 2 === 0 ? 210 : 178;
          ctx.fillRect(xCursor, yTop, bw, h);
          xCursor += bw + (idx % 2 === 0 ? 16 : 22);
        });

        ctx.fillStyle = SPEC.colors.carbonHex;
        ctx.fillRect(0, 86, 1024, 14);
        ctx.fillRect(0, 152, 1024, 12);

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        tex.anisotropy = 8;
        return tex;
      }

      function createWingBottomTexture(paintHex = SPEC.colors.rossoHex) {
        const c = document.createElement('canvas');
        c.width = 1024;
        c.height = 256;
        const ctx = c.getContext('2d');
        const isLightPaint = isLightPaintHex(paintHex);

        ctx.fillStyle = SPEC.colors.carbonHex;
        ctx.fillRect(0, 0, 1024, 256);

        ctx.fillStyle = paintHex;
        ctx.beginPath();
        ctx.moveTo(96, 18);
        ctx.lineTo(928, 18);
        ctx.lineTo(968, 238);
        ctx.lineTo(56, 238);
        ctx.closePath();
        ctx.fill();

        [436, 464, 492, 514, 540, 566].forEach((sx, idx) => {
          ctx.fillStyle = isLightPaint
            ? (idx === 1 ? SPEC.colors.rossoHex : '#181A20')
            : SPEC.colors.whiteHex;
          ctx.fillRect(sx, 22, idx === 1 ? 20 : 10, 212);
        });

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function createRearPlateTexture() {
        const c = document.createElement('canvas');
        c.width = 512;
        c.height = 128;
        const ctx = c.getContext('2d');

        ctx.fillStyle = SPEC.colors.whiteHex;
        ctx.fillRect(0, 0, 512, 128);

        ctx.fillStyle = '#15171b';
        ctx.font = 'italic 900 48px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('296', 256, 46);

        ctx.font = 'italic 800 32px Inter, Arial, sans-serif';
        ctx.fillText('CHALLENGE', 256, 92);

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }

      function createSunstripTexture() {
        const c = document.createElement('canvas');
        c.width = 1024;
        c.height = 160;
        const ctx = c.getContext('2d');

        ctx.fillStyle = '#0c0d10';
        ctx.fillRect(0, 0, 1024, 160);

        ctx.save();
        ctx.translate(512, 80);
        ctx.scale(1, -1);

        ctx.fillStyle = SPEC.colors.whiteHex;
        ctx.font = 'italic 900 58px Inter, Arial, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('296', 0, -22);

        ctx.fillStyle = SPEC.colors.yellowHex;
        ctx.font = 'italic 800 34px Inter, Arial, sans-serif';
        ctx.fillText('CHALLENGE', 0, 32);
        ctx.restore();

        const tex = new THREE.CanvasTexture(c);
        tex.encoding = THREE.sRGBEncoding;
        return tex;
      }




      // ========================================================================
      // 3. MODULAR 3D VEHICLE BUILDER + INTERNAL ENGINE, BATTERY, AXLES & CABLES
      // ========================================================================

      function buildFerrari296Challenge() {
        const group = new THREE.Group();
        chassisGroup = new THREE.Group();
        group.add(chassisGroup);

        const carbonTex = createCarbonTexture();
        const meshTex = createMeshTexture();

        const caliperMat = new THREE.MeshStandardMaterial({
          color: activeTrim.caliperColor,
          metalness: 0.45,
          roughness: 0.25
        });
        caliperMatRef = caliperMat;

        const mats = {
          rosso: new THREE.MeshPhysicalMaterial({
            color: activePaint.color,
            metalness: activePaint.metalness,
            roughness: activePaint.roughness,
            clearcoat: 0.85,
            clearcoatRoughness: 0.10
          }),
          leftFlank: new THREE.MeshPhysicalMaterial({
            map: createSideLiveryTexture(true, activePaint.hex),
            metalness: 0.20,
            roughness: 0.20,
            clearcoat: 0.85,
            clearcoatRoughness: 0.10
          }),
          rightFlank: new THREE.MeshPhysicalMaterial({
            map: createSideLiveryTexture(false, activePaint.hex),
            metalness: 0.20,
            roughness: 0.20,
            clearcoat: 0.85,
            clearcoatRoughness: 0.10
          }),
          topLivery: new THREE.MeshPhysicalMaterial({
            map: createTopLiveryTexture(activePaint.hex),
            metalness: 0.20,
            roughness: 0.20,
            clearcoat: 0.85,
            clearcoatRoughness: 0.10
          }),
          roofLivery: new THREE.MeshPhysicalMaterial({
            map: createRoofTexture(activePaint.hex),
            metalness: 0.20,
            roughness: 0.20,
            clearcoat: 0.85,
            clearcoatRoughness: 0.10
          }),
          white: new THREE.MeshPhysicalMaterial({
            color: SPEC.colors.white,
            metalness: 0.08,
            roughness: 0.24,
            clearcoat: 0.70,
            clearcoatRoughness: 0.12
          }),
          carbon: new THREE.MeshStandardMaterial({
            color: 0xd8dce3,
            map: carbonTex,
            metalness: 0.22,
            roughness: 0.45
          }),
          carbonMatte: new THREE.MeshStandardMaterial({
            color: SPEC.colors.carbon,
            metalness: 0.16,
            roughness: 0.58
          }),
          mesh: new THREE.MeshStandardMaterial({
            color: 0xb8bec8,
            map: meshTex,
            metalness: 0.30,
            roughness: 0.62
          }),
          glass: new THREE.MeshPhysicalMaterial({
            color: 0x060709,
            metalness: 0.18,
            roughness: 0.07,
            clearcoat: 1.0,
            clearcoatRoughness: 0.05,
            transparent: true,
            opacity: 0.90
          }),
          darkInterior: new THREE.MeshStandardMaterial({
            color: 0x0b0c0f,
            metalness: 0.12,
            roughness: 0.82
          }),
          wheel: new THREE.MeshStandardMaterial({
            color: activeTrim.wheelColor,
            metalness: activeTrim.wheelMetal,
            roughness: activeTrim.wheelRough
          }),
          chrome: new THREE.MeshStandardMaterial({
            color: 0xe2e6ec,
            metalness: 0.94,
            roughness: 0.14
          }),
          yellow: new THREE.MeshStandardMaterial({
            color: SPEC.colors.yellow,
            metalness: 0.15,
            roughness: 0.32
          }),
          tireTread: new THREE.MeshStandardMaterial({
            color: 0x16171a,
            metalness: 0.04,
            roughness: 0.78
          }),
          tireSidewall: new THREE.MeshStandardMaterial({
            map: createTireSidewallTexture(),
            metalness: 0.05,
            roughness: 0.72
          }),
          headlightLED: new THREE.MeshStandardMaterial({
            color: 0xffffff,
            emissive: 0xf4f9ff,
            emissiveIntensity: 1.8,
            roughness: 0.1
          }),
          taillightLED: new THREE.MeshStandardMaterial({
            color: 0xff2222,
            emissive: 0xff1111,
            emissiveIntensity: 1.9,
            roughness: 0.15
          }),
          brakeDisc: new THREE.MeshStandardMaterial({
            color: 0x5c6068,
            metalness: 0.65,
            roughness: 0.45
          }),
          caliper: caliperMat
        };

        carMats = mats;
        paintableShellMats = [mats.rosso, mats.leftFlank, mats.rightFlank, mats.topLivery, mats.roofLivery];

        rainLightMat = new THREE.MeshStandardMaterial({
          color: 0xff1a1a,
          emissive: 0xff0000,
          emissiveIntensity: 2.2,
          roughness: 0.2
        });

        // Dedicated sub-assemblies for Exploded View & X-Ray highlighting
        const bodyGroup = new THREE.Group();
        const cabGroup = new THREE.Group();
        const frameGroup = new THREE.Group();
        const axlesGroup = new THREE.Group();
        const suspensionGroup = new THREE.Group();
        const engineGroup = new THREE.Group();

        chassisGroup.add(bodyGroup);
        chassisGroup.add(cabGroup);
        chassisGroup.add(frameGroup);
        chassisGroup.add(axlesGroup);
        chassisGroup.add(suspensionGroup);
        chassisGroup.add(engineGroup);

        const bodyCurves = {
          halfWidth: [
            [-2.28, 0.86],
            [-2.05, 0.94],
            [-1.60, 0.972],
            [-1.30, 0.979],
            [-0.85, 0.962],
            [-0.45, 0.935],
            [0.05,  0.922],
            [0.65,  0.932],
            [1.05,  0.962],
            [1.30,  0.974],
            [1.72,  0.950],
            [2.05,  0.865],
            [2.22,  0.710],
            [2.28,  0.540]
          ],
          yShoulder: [
            [-2.28, 0.770],
            [-1.95, 0.835],
            [-1.30, 0.895],
            [-0.70, 0.815],
            [-0.20, 0.735],
            [0.35,  0.715],
            [0.82,  0.710],
            [1.30,  0.752],
            [1.72,  0.665],
            [2.05,  0.500],
            [2.22,  0.370],
            [2.28,  0.295]
          ],
          yCenter: [
            [-2.28, 0.755],
            [-1.85, 0.810],
            [-1.25, 0.845],
            [-0.65, 0.805],
            [0.00,  0.755],
            [0.82,  0.705],
            [1.22,  0.640],
            [1.56,  0.555],
            [1.92,  0.470],
            [2.16,  0.370],
            [2.28,  0.295]
          ]
        };

        function getFlankBottomY(z) {
          let y = 0.115;

          if (z > 1.88) {
            y = 0.115 + smoothstep(1.88, 2.28, z) * 0.115;
          }
          if (z < -1.82) {
            y = 0.115 + smoothstep(-1.82, -2.28, z) * 0.145;
          }

          const df = z - SPEC.frontAxleZ;
          const rf = 0.378;
          if (Math.abs(df) < rf) {
            const archY = SPEC.frontTireR + Math.sqrt(rf * rf - df * df);
            if (archY > y) y = archY;
          }

          const dr = z - SPEC.rearAxleZ;
          const rr = 0.398;
          if (Math.abs(dr) < rr) {
            const archY = SPEC.rearTireR + Math.sqrt(rr * rr - dr * dr);
            if (archY > y) y = archY;
          }

          return y;
        }

        // Build exterior body, cab, frame, internal powertrain/battery/axles/suspension & cables
        buildFloorAndSkirts(bodyGroup, mats);
        buildSculptedBody(bodyGroup, mats, bodyCurves, getFlankBottomY);
        buildFrontAero(bodyGroup, mats);
        buildHeadlights(bodyGroup, mats);
        buildSideDetails(bodyGroup, mats);
        buildRearSection(bodyGroup, mats, engineGroup);
        buildRearWing(bodyGroup, mats);

        buildCabinAndInterior(cabGroup, mats);
        buildChassisFrame(frameGroup, mats);
        buildAxlesAssembly(axlesGroup, mats);
        buildSuspensionAssembly(suspensionGroup, mats);
        buildPowertrainEngine(engineGroup, mats);

        buildWheelsAndBrakes(group, mats);

        return group;
      }

      function buildFloorAndSkirts(parent, mats) {
        const g = new THREE.Group();

        const floorGeo = new THREE.BoxGeometry(1.52, 0.04, 4.30);
        const floorMesh = new THREE.Mesh(floorGeo, mats.carbonMatte);
        floorMesh.position.set(0, 0.09, 0.02);
        floorMesh.castShadow = true;
        floorMesh.receiveShadow = true;
        g.add(floorMesh);

        const wellPositions = [
          { x: 0.72, y: 0.36, z: SPEC.frontAxleZ, r: 0.37 },
          { x: -0.72, y: 0.36, z: SPEC.frontAxleZ, r: 0.37 },
          { x: 0.72, y: 0.38, z: SPEC.rearAxleZ, r: 0.39 },
          { x: -0.72, y: 0.38, z: SPEC.rearAxleZ, r: 0.39 }
        ];
        wellPositions.forEach((wp) => {
          const wellGeo = new THREE.CylinderGeometry(wp.r, wp.r, 0.42, 24, 1, false, 0, Math.PI);
          wellGeo.rotateZ(Math.PI / 2);
          const well = new THREE.Mesh(wellGeo, mats.darkInterior);
          well.position.set(wp.x, wp.y, wp.z);
          g.add(well);

          const backGeo = new THREE.CircleGeometry(wp.r, 24);
          const back = new THREE.Mesh(backGeo, mats.darkInterior);
          back.rotation.y = wp.x > 0 ? Math.PI / 2 : -Math.PI / 2;
          back.position.set(wp.x > 0 ? 0.54 : -0.54, wp.y, wp.z);
          g.add(back);
        });

        [-1, 1].forEach((side) => {
          const bladeGeo = new THREE.BoxGeometry(0.14, 0.028, 1.82);
          const blade = new THREE.Mesh(bladeGeo, mats.carbon);
          blade.position.set(side * 0.91, 0.08, 0.0);
          blade.castShadow = true;
          blade.receiveShadow = true;
          g.add(blade);

          const vaneShape = new THREE.Shape();
          vaneShape.moveTo(0, 0);
          vaneShape.lineTo(0.42, 0);
          vaneShape.lineTo(0.36, 0.14);
          vaneShape.quadraticCurveTo(0.16, 0.11, 0, 0.03);
          vaneShape.closePath();

          const vaneGeo = new THREE.ExtrudeGeometry(vaneShape, { depth: 0.016, bevelEnabled: false });
          vaneGeo.rotateY(-Math.PI / 2);
          const vane = new THREE.Mesh(vaneGeo, mats.carbon);
          vane.position.set(side * 0.972, 0.075, -0.46);
          vane.castShadow = true;
          g.add(vane);

          const rearFin = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.14, 0.24), mats.carbon);
          rearFin.position.set(side * 0.95, 0.16, -1.96);
          rearFin.rotation.y = side * -0.14;
          rearFin.castShadow = true;
          g.add(rearFin);
        });

        parent.add(g);
      }

      function buildSculptedBody(parent, mats, curves, getFlankBottomY) {
        const zSet = new Set();
        for (let i = 0; i <= 76; i++) {
          zSet.add(-2.28 + (i / 76) * 4.56);
        }
        for (let a = 0; a <= 24; a++) {
          const ang = (a / 24) * Math.PI;
          zSet.add(SPEC.frontAxleZ + Math.cos(ang) * 0.378);
          zSet.add(SPEC.rearAxleZ + Math.cos(ang) * 0.398);
        }
        const zStations = Array.from(zSet).sort((a, b) => a - b);
        const N = zStations.length;

        function createSideFlankGeometry(side) {
          const segsY = 10;
          const positions = [];
          const uvs = [];
          const indices = [];

          for (let i = 0; i < N; i++) {
            const z = zStations[i];
            const wMax = sampleSpline(z, curves.halfWidth);
            const yTop = sampleSpline(z, curves.yShoulder);
            const yBot = Math.min(getFlankBottomY(z), yTop - 0.045);

            const doorFactor = Math.exp(-Math.pow((z - 0.05) / 0.55, 2));

            for (let j = 0; j <= segsY; j++) {
              const t = j / segsY;
              const y = yBot + t * (yTop - yBot);

              const bulge = Math.sin(t * Math.PI * 0.78 + 0.28);
              const topRoll = smoothstep(0.75, 1.0, t) * 0.075;
              const botTuck = (1 - smoothstep(0.0, 0.25, t)) * 0.035;
              const doorSculpt = doorFactor * Math.sin(t * Math.PI) * 0.035;

              const xMag = wMax * (0.955 + 0.045 * bulge) - topRoll - botTuck - doorSculpt;
              const x = side * xMag;

              positions.push(x, y, z);
              uvs.push((z + 2.28) / 4.56, (y - 0.08) / 0.84);
            }
          }

          const stride = segsY + 1;
          for (let i = 0; i < N - 1; i++) {
            for (let j = 0; j < segsY; j++) {
              const a = i * stride + j;
              const b = a + 1;
              const c = (i + 1) * stride + j;
              const d = c + 1;

              if (side > 0) {
                indices.push(a, b, d);
                indices.push(a, d, c);
              } else {
                indices.push(a, d, b);
                indices.push(a, c, d);
              }
            }
          }

          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
          geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
          geo.setIndex(indices);
          geo.computeVertexNormals();
          return geo;
        }

        function createTopDeckGeometry() {
          const segsX = 20;
          const positions = [];
          const uvs = [];
          const indices = [];

          for (let i = 0; i < N; i++) {
            const z = zStations[i];
            const wMax = sampleSpline(z, curves.halfWidth);
            const ySh = sampleSpline(z, curves.yShoulder);
            const yCtr = sampleSpline(z, curves.yCenter);

            const bulgeTop = Math.sin(Math.PI * 0.78 + 0.28);
            const xEdge = wMax * (0.955 + 0.045 * bulgeTop) - 0.075;
            const sDuctMask = Math.exp(-Math.pow((z - 1.56) / 0.28, 2));

            for (let j = 0; j <= segsX; j++) {
              const s = (j / segsX) * 2 - 1;
              const absS = Math.abs(s);
              const x = s * xEdge;

              const crown = Math.pow(absS, 1.85);
              let y = yCtr + (ySh - yCtr) * crown;

              const frontWheelMask = Math.exp(-Math.pow((z - 1.32) / 0.45, 2));
              const rearWheelMask = Math.exp(-Math.pow((z + 1.30) / 0.52, 2));
              const fenderRidge = Math.sin(absS * Math.PI) * Math.pow(absS, 0.7);
              y += (frontWheelMask * 0.032 + rearWheelMask * 0.035) * fenderRidge;

              if (absS < 0.42) {
                const channel = Math.cos((absS / 0.42) * Math.PI * 0.5);
                y -= sDuctMask * 0.042 * channel;
              }

              positions.push(x, y, z);
              uvs.push((x + 1.0) / 2.0, (z + 2.28) / 4.56);
            }
          }

          const stride = segsX + 1;
          for (let i = 0; i < N - 1; i++) {
            for (let j = 0; j < segsX; j++) {
              const a = i * stride + j;
              const b = a + 1;
              const c = (i + 1) * stride + j;
              const d = c + 1;
              const zMid = (zStations[i] + zStations[i + 1]) / 2;
              const sMid = ((j + 0.5) / segsX) * 2 - 1;
              if (zMid > -0.85 && zMid < 0.8 && Math.abs(sMid) < 0.75) continue;
              indices.push(a, c, d);
              indices.push(a, d, b);
            }
          }

          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
          geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
          geo.setIndex(indices);
          geo.computeVertexNormals();
          return geo;
        }

        const leftFlank = new THREE.Mesh(createSideFlankGeometry(1), mats.leftFlank);
        leftFlank.castShadow = true;
        leftFlank.receiveShadow = true;
        parent.add(leftFlank);

        const rightFlank = new THREE.Mesh(createSideFlankGeometry(-1), mats.rightFlank);
        rightFlank.castShadow = true;
        rightFlank.receiveShadow = true;
        parent.add(rightFlank);
                // Dark inner lining for both doors/sides
        const innerSideMat = new THREE.MeshBasicMaterial({ color: 0x0b0c0f, side: THREE.BackSide });
        parent.add(new THREE.Mesh(leftFlank.geometry, innerSideMat));
        parent.add(new THREE.Mesh(rightFlank.geometry, innerSideMat));

        const topDeck = new THREE.Mesh(createTopDeckGeometry(), mats.topLivery);
        topDeck.castShadow = true;
        topDeck.receiveShadow = true;
        parent.add(topDeck);

        const noseCapGeo = new THREE.CylinderGeometry(0.044, 0.044, 1.02, 16);
        noseCapGeo.rotateZ(Math.PI / 2);
        noseCapGeo.scale(1, 0.82, 0.75);
        const noseCap = new THREE.Mesh(noseCapGeo, mats.rosso);
        noseCap.position.set(0, 0.268, 2.268);
        noseCap.castShadow = true;
        parent.add(noseCap);

        [
          { x: -0.205, w: 0.036 },
          { x: -0.125, w: 0.078 }
        ].forEach((st) => {
          const noseStripe = new THREE.Mesh(new THREE.BoxGeometry(st.w, 0.076, 0.055), mats.white);
          noseStripe.position.set(st.x, 0.268, 2.272);
          parent.add(noseStripe);
        });
      }

      function buildFrontAero(parent, mats) {
        const g = new THREE.Group();

        const splitterShape = new THREE.Shape();
        splitterShape.moveTo(-0.93, 1.78);
        splitterShape.lineTo(-0.95, 2.08);
        splitterShape.quadraticCurveTo(-0.87, 2.38, -0.45, 2.44);
        splitterShape.quadraticCurveTo(0, 2.46, 0.45, 2.44);
        splitterShape.quadraticCurveTo(0.87, 2.38, 0.95, 2.08);
        splitterShape.lineTo(0.93, 1.78);
        splitterShape.closePath();

        const splitterGeo = new THREE.ExtrudeGeometry(splitterShape, {
          depth: 0.024,
          bevelEnabled: true,
          bevelThickness: 0.005,
          bevelSize: 0.005,
          bevelSegments: 2
        });
        splitterGeo.rotateX(Math.PI / 2);

        const sPos = splitterGeo.attributes.position;
        for (let i = 0; i < sPos.count; i++) {
          const vx = sPos.getX(i);
          const vy = sPos.getY(i);
          const vz = sPos.getZ(i);
          if (vz > 2.05) {
            const centerBell = Math.exp(-Math.pow(vx / 0.44, 2));
            sPos.setY(i, vy + centerBell * 0.020 * smoothstep(2.05, 2.45, vz));
          }
        }
        splitterGeo.computeVertexNormals();

        const splitter = new THREE.Mesh(splitterGeo, mats.rosso);
        splitter.position.set(0, 0.095, 0);
        splitter.castShadow = true;
        splitter.receiveShadow = true;
        g.add(splitter);

        [
          { x: -0.205, w: 0.036 },
          { x: -0.125, w: 0.078 }
        ].forEach((st) => {
          const lipStripe = new THREE.Mesh(new THREE.BoxGeometry(st.w, 0.036, 0.22), mats.white);
          lipStripe.position.set(st.x, 0.094, 2.34);
          g.add(lipStripe);
        });

        [-1, 1].forEach((side) => {
          const noStep = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.008, 0.02), mats.yellow);
          noStep.position.set(side * 0.68, 0.096, 2.38);
          g.add(noStep);
        });

        const grilleCenter = new THREE.Mesh(new THREE.BoxGeometry(0.90, 0.165, 0.10), mats.mesh);
        grilleCenter.position.set(0, 0.182, 2.21);
        grilleCenter.rotation.x = 0.12;
        g.add(grilleCenter);

        const grilleFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.19, 0.05), mats.carbonMatte);
        grilleFrame.position.set(0, 0.184, 2.185);
        g.add(grilleFrame);

        [-1, 1].forEach((side) => {
          const intakeShroud = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.165, 0.10), mats.carbonMatte);
          intakeShroud.position.set(side * 0.61, 0.178, 2.11);
          intakeShroud.rotation.y = side * -0.32;
          g.add(intakeShroud);

          const intake = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.135, 0.11), mats.mesh);
          intake.position.set(side * 0.61, 0.178, 2.125);
          intake.rotation.y = side * -0.32;
          g.add(intake);

          const endplateShape = new THREE.Shape();
          endplateShape.moveTo(0, 0);
          endplateShape.lineTo(0.46, 0);
          endplateShape.quadraticCurveTo(0.43, 0.115, 0.26, 0.145);
          endplateShape.lineTo(0.02, 0.078);
          endplateShape.closePath();

          const epGeo = new THREE.ExtrudeGeometry(endplateShape, { depth: 0.014, bevelEnabled: false });
          epGeo.rotateY(-Math.PI / 2);
          const ep = new THREE.Mesh(epGeo, mats.carbon);
          ep.position.set(side * 0.945, 0.068, 1.76);
          ep.castShadow = true;
          g.add(ep);

          const canardShape = new THREE.Shape();
          canardShape.moveTo(0, 0);
          canardShape.quadraticCurveTo(0.15, 0.014, 0.31, 0.115);
          canardShape.lineTo(0.28, 0.142);
          canardShape.quadraticCurveTo(0.13, 0.048, 0, 0.022);
          canardShape.closePath();

          const canardGeo = new THREE.ExtrudeGeometry(canardShape, { depth: 0.055, bevelEnabled: false });
          canardGeo.rotateY(side > 0 ? Math.PI / 2 : -Math.PI / 2);
          const canard = new THREE.Mesh(canardGeo, mats.carbon);
          canard.position.set(side * 0.875, 0.155, 2.18);
          canard.rotation.y = side * -0.22;
          canard.castShadow = true;
          g.add(canard);

          const trimGeo = new THREE.ExtrudeGeometry(canardShape, { depth: 0.012, bevelEnabled: false });
          trimGeo.rotateY(side > 0 ? Math.PI / 2 : -Math.PI / 2);
          const canardTrim = new THREE.Mesh(trimGeo, mats.white);
          canardTrim.position.set(side * 0.922, 0.157, 2.18);
          canardTrim.rotation.y = side * -0.22;
          g.add(canardTrim);

          const rodGeo = new THREE.CylinderGeometry(0.0045, 0.0045, 0.185, 10);
          const rod = new THREE.Mesh(rodGeo, mats.chrome);
          rod.position.set(side * 0.355, 0.190, 2.285);
          rod.rotation.x = -0.24;
          rod.rotation.z = side * 0.06;
          g.add(rod);

          const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.006, 16), mats.chrome);
          pin.position.set(side * 0.38, 0.502, 1.88);
          pin.rotation.x = 0.28;
          g.add(pin);
        });

        for (let i = 0; i < 4; i++) {
          const louver = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.010, 0.038), mats.carbonMatte);
          louver.position.set(0, 0.520 + i * 0.010, 1.66 - i * 0.055);
          louver.rotation.x = 0.35;
          g.add(louver);
        }

        const towStrap = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 8, 16), mats.rosso);
        towStrap.position.set(-0.54, 0.220, 2.18);
        towStrap.rotation.x = Math.PI / 2;
        g.add(towStrap);

        parent.add(g);
      }

      function buildHeadlights(parent, mats) {
        const g = new THREE.Group();

        [-1, 1].forEach((side) => {
          const hlGroup = new THREE.Group();

          const housingGeo = new THREE.BoxGeometry(0.26, 0.052, 0.30);
          const housing = new THREE.Mesh(housingGeo, mats.glass);
          housing.position.set(side * 0.695, 0.492, 1.935);
          housing.rotation.y = side * -0.26;
          housing.rotation.x = 0.31;
          housing.rotation.z = side * -0.14;
          hlGroup.add(housing);

          const drlShape = new THREE.Shape();
          drlShape.moveTo(0, 0);
          drlShape.lineTo(0.24, 0.018);
          drlShape.lineTo(0.24, 0.030);
          drlShape.lineTo(0, 0.022);
          drlShape.closePath();

          const drlGeo = new THREE.ExtrudeGeometry(drlShape, { depth: 0.032, bevelEnabled: false });
          if (side < 0) drlGeo.scale(-1, 1, 1);
          const drl = new THREE.Mesh(drlGeo, mats.headlightLED);
          drl.position.set(side * 0.565, 0.498, 2.025);
          drl.rotation.y = side * -0.34;
          drl.rotation.x = 0.22;
          drl.rotation.z = side * -0.06;
          hlGroup.add(drl);

          const proj = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.016, 14), mats.chrome);
          proj.rotation.x = Math.PI / 2;
          proj.position.set(side * 0.755, 0.490, 2.04);
          hlGroup.add(proj);

          const duct = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.036, 0.11), mats.darkInterior);
          duct.position.set(side * 0.835, 0.452, 1.96);
          duct.rotation.y = side * -0.22;
          hlGroup.add(duct);

          g.add(hlGroup);
        });

        parent.add(g);
      }

      function buildCabinAndInterior(parent, mats) {
        const g = new THREE.Group();

        const canopyZ = [
          [-0.95, 0.85, 0.51],
          [-0.70, 1.05, 0.59],
          [-0.38, 1.148, 0.62],
          [-0.08, 1.159, 0.635],
          [0.24,  1.132, 0.655],
          [0.54,  1.015, 0.69],
          [0.78,  0.865, 0.725],
          [0.98,  0.715, 0.72]
        ];

        function createCanopyShell(startZ, endZ, mat, widthScale = 1.0, heightOffset = 0.0, topOnly = false) {
          const zPts = [];
          const steps = 24;
          for (let i = 0; i <= steps; i++) {
            zPts.push(startZ + (i / steps) * (endZ - startZ));
          }

          const ySpline = canopyZ.map((p) => [p[0], p[1]]);
          const wSpline = canopyZ.map((p) => [p[0], p[2]]);

          const segsU = 18;
          const positions = [];
          const uvs = [];
          const indices = [];

          for (let i = 0; i < zPts.length; i++) {
            const z = zPts[i];
            const yPeak = sampleSpline(z, ySpline) + heightOffset;
            const halfW = sampleSpline(z, wSpline) * widthScale;
            const yBase = 0.70 + smoothstep(0.6, -0.9, z) * 0.12;

            for (let j = 0; j <= segsU; j++) {
              const frac = j / segsU;
              const ang = topOnly
                ? (-0.44 + frac * 0.88) * Math.PI * 0.5
                : (-1 + frac * 2) * Math.PI * 0.5;

              const x = Math.sin(ang) * halfW;
              const cosA = Math.max(0, Math.cos(ang));
              const y = yBase + Math.pow(cosA, 0.68) * (yPeak - yBase);

              positions.push(x, y, z);
              uvs.push(frac, i / steps);
            }
          }

          const stride = segsU + 1;
          for (let i = 0; i < zPts.length - 1; i++) {
            for (let j = 0; j < segsU; j++) {
              const a = i * stride + j;
              const b = a + 1;
              const c = (i + 1) * stride + j;
              const d = c + 1;
              indices.push(a, c, d);
              indices.push(a, d, b);
            }
          }

          const geo = new THREE.BufferGeometry();
          geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
          geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
          geo.setIndex(indices);
          geo.computeVertexNormals();
          const mesh = new THREE.Mesh(geo, mat);
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          return mesh;
        }

        const windshieldMat = mats.glass.clone();
        windshieldMat.opacity = 0.04;
        windshieldMat.side = THREE.DoubleSide;
        windshieldMat.depthWrite = false;
        const glassDome = createCanopyShell(-0.88, 0.97, windshieldMat, 1.0, 0.0, false);
        glassDome.castShadow = false;
        g.add(glassDome);

        const roofPanel = createCanopyShell(-0.74, 0.24, mats.roofLivery, 1.006, 0.004, true);
        g.add(roofPanel);

        const archGeo = new THREE.TorusGeometry(0.43, 0.044, 12, 24, Math.PI);
        archGeo.scale(1.04, 0.36, 1.25);
        const rearArch = new THREE.Mesh(archGeo, mats.rosso);
        rearArch.position.set(0, 0.945, -0.78);
        rearArch.castShadow = true;
        g.add(rearArch);

        const sunstripMat = new THREE.MeshStandardMaterial({
          map: createSunstripTexture(),
          roughness: 0.2,
          metalness: 0.1
        });
        const sunstrip = createCanopyShell(0.22, 0.42, sunstripMat, 1.008, 0.005, true);
        g.add(sunstrip);

        [-1, 1].forEach((side) => {
          const aCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.69, 0.72, 0.86),
            new THREE.Vector3(side * 0.60, 0.94, 0.56),
            new THREE.Vector3(side * 0.48, 1.11, 0.22)
          ]);
          const aPillar = new THREE.Mesh(new THREE.TubeGeometry(aCurve, 14, 0.024, 8, false), mats.carbonMatte);
          g.add(aPillar);

          const bCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.45, 1.11, -0.40),
            new THREE.Vector3(side * 0.55, 1.02, -0.82),
            new THREE.Vector3(side * 0.64, 0.90, -1.36),
            new THREE.Vector3(side * 0.66, 0.83, -1.84)
          ]);
          const buttressGeo = new THREE.TubeGeometry(bCurve, 22, 0.088, 12, false);
          buttressGeo.scale(1.32, 0.68, 1.0);
          const buttress = new THREE.Mesh(buttressGeo, mats.rosso);
          buttress.castShadow = true;
          buttress.receiveShadow = true;
          g.add(buttress);

          const winBar = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.014, 0.46), mats.carbonMatte);
          winBar.position.set(side * 0.635, 0.87, 0.04);
          winBar.rotation.z = side * 0.36;
          g.add(winBar);

          const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.12, 0.26), mats.carbonMatte);
          winFrame.position.set(side * 0.64, 0.82, 0.02);
          winFrame.rotation.z = side * 0.36;
          g.add(winFrame);
        });

        const wiper = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.014, 0.022), mats.carbonMatte);
        wiper.position.set(0.06, 0.77, 0.89);
        wiper.rotation.y = 0.22;
        wiper.rotation.z = 0.08;
        g.add(wiper);

        // Race Cockpit (shifts cleanly between LHD +0.30 and RHD -0.30)
        const interior = new THREE.Group();

        const dash = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.18, 0.36), mats.darkInterior);
        dash.position.set(0, 0.70, 0.56);
        interior.add(dash);

        const dashScreenMat = new THREE.MeshStandardMaterial({
          color: 0x112233,
          emissive: 0x1d4ed8,
          emissiveIntensity: 0.7
        });
        const dashScreen = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.085, 0.015), dashScreenMat);
        dashScreen.position.set(-0.30, 0.79, 0.42);
        dashScreen.rotation.x = -0.2;
        interior.add(dashScreen);

        const column = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.30, 10), mats.carbonMatte);
        column.rotation.x = Math.PI / 2 - 0.25;
        column.position.set(-0.30, 0.76, 0.36);
        interior.add(column);

        // Steering yoke = the spinning wheel group the game rotates (local Z axis), tilted like the real column
        const yoke = new THREE.Group();
        yoke.position.set(-0.30, 0.74, 0.22);
        yoke.rotation.x = -0.22;
        const yokeBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.13, 0.024), mats.carbon);
        yoke.add(yokeBody);
        [-1, 1].forEach((gx) => {
          const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.15, 10), mats.carbonMatte);
          grip.position.set(gx * 0.125, 0, 0);
          yoke.add(grip);
        });
        const yokeHub = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.030, 16), mats.carbonMatte);
        yokeHub.rotation.x = Math.PI / 2;
        yoke.add(yokeHub);
        const yokeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.012, 14), mats.yellow);
        yokeCap.rotation.x = Math.PI / 2;
        yokeCap.position.z = -0.018;
        yoke.add(yokeCap);
        const shiftBar = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.012, 0.008), mats.taillightLED);
        shiftBar.position.set(0, 0.058, -0.014);
        yoke.add(shiftBar);
        steeringWheelSpinGroup = yoke;
        interior.add(yoke);

        const seatGroup = new THREE.Group();
        seatGroup.position.set(-0.30, 0, 0);

        const seatBack = new THREE.Mesh(new THREE.BoxGeometry(0.40, 0.56, 0.08), mats.darkInterior);
        seatBack.position.set(0, 0.74, -0.32);
        seatBack.rotation.x = -0.26;
        seatGroup.add(seatBack);

        [-0.16, 0.16].forEach((hx) => {
          const bolster = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 0.16), mats.darkInterior);
          bolster.position.set(hx, 0.94, -0.30);
          seatGroup.add(bolster);
        });

        [-0.08, 0.08].forEach((sx) => {
          const strap = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.36, 0.02), mats.rosso);
          strap.position.set(sx, 0.76, -0.27);
          strap.rotation.x = -0.26;
          seatGroup.add(strap);
        });

        interior.add(seatGroup);
        cockpitRig = { dashScreen, column, yoke, seatGroup };

        const intMirror = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.045, 0.03), mats.carbonMatte);
        intMirror.position.set(0, 1.05, 0.36);
        interior.add(intMirror);

        const cageMat = new THREE.MeshStandardMaterial({ color: 0x3b404a, metalness: 0.65, roughness: 0.35 });
        const mainHoopCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.54, 0.48, -0.46),
          new THREE.Vector3(-0.50, 0.98, -0.44),
          new THREE.Vector3(-0.34, 1.09, -0.42),
          new THREE.Vector3(0.34, 1.09, -0.42),
          new THREE.Vector3(0.50, 0.98, -0.44),
          new THREE.Vector3(0.54, 0.48, -0.46)
        ]);
        interior.add(new THREE.Mesh(new THREE.TubeGeometry(mainHoopCurve, 24, 0.02, 8, false), cageMat));

        [-1, 1].forEach((side) => {
          const sideBar = new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.40, 1.07, -0.42),
            new THREE.Vector3(side * 0.42, 1.08, 0.16),
            new THREE.Vector3(side * 0.54, 0.88, 0.56),
            new THREE.Vector3(side * 0.56, 0.55, 0.68)
          ]);
          interior.add(new THREE.Mesh(new THREE.TubeGeometry(sideBar, 16, 0.018, 8, false), cageMat));
        });

        const diagCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.36, 1.07, -0.42),
          new THREE.Vector3(-0.44, 0.56, -0.46)
        ]);
        interior.add(new THREE.Mesh(new THREE.TubeGeometry(diagCurve, 8, 0.016, 8, false), cageMat));

        const cabinFloor = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.03, 2.0), mats.darkInterior);
        cabinFloor.position.set(0, 0.13, 0);
        interior.add(cabinFloor);

        const footWall = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.55, 0.03), mats.darkInterior);
        footWall.position.set(0, 0.42, 0.95);
        interior.add(footWall);
        const sealMat = new THREE.MeshBasicMaterial({ color: 0x0b0c0f, side: THREE.DoubleSide });
        const seal = new THREE.Mesh(new THREE.PlaneGeometry(1.84, 3.2), sealMat);
        seal.rotation.x = -Math.PI / 2;
        seal.position.set(0, 0.36, 0);
        interior.add(seal);
        g.add(interior);

        const gpsPuck = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.042, 0.014, 16), mats.carbonMatte);
        gpsPuck.position.set(0, 1.125, -0.48);
        g.add(gpsPuck);

        parent.add(g);
      }

      function buildSideDetails(parent, mats) {
        const g = new THREE.Group();

        [-1, 1].forEach((side) => {
          const intakeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.18, 0.30), mats.carbonMatte);
          intakeTrim.position.set(side * 0.885, 0.645, -0.68);
          intakeTrim.rotation.y = side * 0.18;
          intakeTrim.rotation.z = side * -0.14;
          g.add(intakeTrim);

          const intakeVoid = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.145, 0.24), mats.darkInterior);
          intakeVoid.position.set(side * 0.892, 0.645, -0.66);
          intakeVoid.rotation.y = side * 0.18;
          intakeVoid.rotation.z = side * -0.14;
          g.add(intakeVoid);

          const divider = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.012, 0.26), mats.rosso);
          divider.position.set(side * 0.896, 0.645, -0.68);
          divider.rotation.y = side * 0.18;
          g.add(divider);

          const mirrorGroup = new THREE.Group();

          const stalkCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.87, 0.67, 0.42),
            new THREE.Vector3(side * 0.95, 0.73, 0.38),
            new THREE.Vector3(side * 0.98, 0.79, 0.34)
          ]);
          const stalk = new THREE.Mesh(new THREE.TubeGeometry(stalkCurve, 10, 0.015, 8, false), mats.carbonMatte);
          stalk.castShadow = true;
          mirrorGroup.add(stalk);

          const capGeo = new THREE.SphereGeometry(0.072, 16, 12);
          capGeo.scale(1.42, 0.56, 1.05);
          const cap = new THREE.Mesh(capGeo, mats.rosso);
          cap.position.set(side * 0.98, 0.815, 0.34);
          cap.castShadow = true;
          mirrorGroup.add(cap);

          const lowerCapGeo = new THREE.SphereGeometry(0.065, 14, 10);
          lowerCapGeo.scale(1.36, 0.42, 0.98);
          const lowerCap = new THREE.Mesh(lowerCapGeo, mats.carbonMatte);
          lowerCap.position.set(side * 0.98, 0.798, 0.34);
          mirrorGroup.add(lowerCap);

          const glassFace = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 0.056), mats.chrome);
          glassFace.position.set(side * 0.98, 0.808, 0.268);
          glassFace.rotation.y = Math.PI;
          mirrorGroup.add(glassFace);

          g.add(mirrorGroup);

          const fuelRing = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.058, 0.018, 22), mats.chrome);
          fuelRing.rotation.z = side * (Math.PI / 2 - 0.52);
          fuelRing.position.set(side * 0.76, 0.875, -0.92);
          g.add(fuelRing);

          const fuelCore = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.022, 18), mats.carbonMatte);
          fuelCore.rotation.z = side * (Math.PI / 2 - 0.52);
          fuelCore.position.set(side * 0.762, 0.877, -0.92);
          g.add(fuelCore);
        });

        parent.add(g);
      }

      function buildRearSection(parent, mats, engineGroup) {
        const g = new THREE.Group();

        const engWindow = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.022, 0.98), mats.glass);
        engWindow.position.set(0, 0.845, -1.42);
        engWindow.rotation.x = -0.075;
        g.add(engWindow);

        const bayBox = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.14, 0.90), mats.darkInterior);
        bayBox.position.set(0, 0.715, -1.42);
        g.add(bayBox);

        const redPlenum = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.085, 0.34), mats.rosso);
        redPlenum.position.set(0, 0.79, -1.18);
        redPlenum.rotation.x = -0.08;
        engineGroup.add(redPlenum);

        [-0.22, 0.22].forEach((vx) => {
          const turboPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.48, 12), mats.wheel);
          turboPipe.rotation.x = Math.PI / 2;
          turboPipe.position.set(vx, 0.785, -1.52);
          engineGroup.add(turboPipe);

          const intakeBox = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.40), mats.carbon);
          intakeBox.position.set(vx * 0.75, 0.77, -1.56);
          engineGroup.add(intakeBox);
        });

        const rearMeshShape = new THREE.Shape();
        rearMeshShape.moveTo(-0.74, 0.69);
        rearMeshShape.lineTo(0.74, 0.69);
        rearMeshShape.quadraticCurveTo(0.84, 0.68, 0.84, 0.56);
        rearMeshShape.quadraticCurveTo(0.83, 0.44, 0.64, 0.42);
        rearMeshShape.lineTo(0.24, 0.41);
        rearMeshShape.quadraticCurveTo(0, 0.435, -0.24, 0.41);
        rearMeshShape.lineTo(-0.64, 0.42);
        rearMeshShape.quadraticCurveTo(-0.83, 0.44, -0.84, 0.56);
        rearMeshShape.quadraticCurveTo(-0.84, 0.68, -0.74, 0.69);

        const rearMeshGeo = new THREE.ExtrudeGeometry(rearMeshShape, { depth: 0.05, bevelEnabled: false });
        const mUv = rearMeshGeo.attributes.uv;
        for (let i = 0; i < mUv.count; i++) {
          mUv.setXY(i, mUv.getX(i) * 1.1, mUv.getY(i) * 2.2);
        }
        const rearMesh = new THREE.Mesh(rearMeshGeo, mats.mesh);
        rearMesh.position.set(0, 0, -2.285);
        g.add(rearMesh);

        const rearValance = new THREE.Mesh(new THREE.BoxGeometry(1.70, 0.44, 0.08), mats.rosso);
        rearValance.position.set(0, 0.52, -2.225);
        g.add(rearValance);

        const whiteLoopPts = [
          new THREE.Vector3(-0.78, 0.645, -2.285),
          new THREE.Vector3(-0.845, 0.555, -2.28),
          new THREE.Vector3(-0.79, 0.455, -2.285),
          new THREE.Vector3(-0.56, 0.418, -2.29),
          new THREE.Vector3(-0.24, 0.408, -2.292),
          new THREE.Vector3(0.00, 0.422, -2.294),
          new THREE.Vector3(0.24, 0.408, -2.292),
          new THREE.Vector3(0.56, 0.418, -2.29),
          new THREE.Vector3(0.79, 0.455, -2.285),
          new THREE.Vector3(0.845, 0.555, -2.28),
          new THREE.Vector3(0.78, 0.645, -2.285)
        ];
        const whiteBezel = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3(whiteLoopPts), 48, 0.015, 8, false),
          mats.white
        );
        g.add(whiteBezel);

        const rearPlateMat = new THREE.MeshStandardMaterial({
          map: createRearPlateTexture(),
          roughness: 0.25,
          metalness: 0.08
        });
        const rearPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.072), rearPlateMat);
        rearPlate.position.set(0, 0.435, -2.295);
        rearPlate.rotation.y = Math.PI;
        g.add(rearPlate);

        [-1, 1].forEach((side) => {
          const lampHousing = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.032, 0.045), mats.carbonMatte);
          lampHousing.position.set(side * 0.635, 0.665, -2.278);
          lampHousing.rotation.z = side * -0.045;
          g.add(lampHousing);

          const lampBlade = new THREE.Mesh(new THREE.BoxGeometry(0.275, 0.014, 0.022), mats.taillightLED);
          lampBlade.position.set(side * 0.635, 0.665, -2.296);
          lampBlade.rotation.z = side * -0.045;
          g.add(lampBlade);
        });

        [-0.255, 0.255].forEach((ex) => {
          const bezelRing = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.088, 0.05, 24), mats.carbonMatte);
          bezelRing.rotation.x = Math.PI / 2;
          bezelRing.position.set(ex, 0.545, -2.282);
          g.add(bezelRing);

          const pipeOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.066, 0.09, 24), mats.chrome);
          pipeOuter.rotation.x = Math.PI / 2;
          pipeOuter.position.set(ex, 0.545, -2.292);
          g.add(pipeOuter);

          const pipeInner = new THREE.Mesh(new THREE.CylinderGeometry(0.049, 0.049, 0.096, 18), mats.darkInterior);
          pipeInner.rotation.x = Math.PI / 2;
          pipeInner.position.set(ex, 0.545, -2.296);
          g.add(pipeInner);
        });

        const horseBadge = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.064, 0.012), mats.chrome);
        horseBadge.position.set(0, 0.555, -2.292);
        g.add(horseBadge);

        const rainHousing = new THREE.Mesh(new THREE.BoxGeometry(0.084, 0.104, 0.04), mats.carbonMatte);
        rainHousing.position.set(0, 0.345, -2.288);
        g.add(rainHousing);

        for (let r = 0; r < 4; r++) {
          for (let col = 0; col < 3; col++) {
            const pip = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.014, 0.016), rainLightMat);
            pip.position.set((col - 1) * 0.021, 0.318 + r * 0.019, -2.306);
            g.add(pip);
          }
        }

        const arrowStem = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.042, 0.008), mats.yellow);
        arrowStem.position.set(0.28, 0.375, -2.296);
        g.add(arrowStem);
        const arrowHead = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.024, 3), mats.yellow);
        arrowHead.rotation.z = Math.PI;
        arrowHead.position.set(0.28, 0.346, -2.296);
        g.add(arrowHead);

        const rearTow = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.014, 0.03), mats.rosso);
        rearTow.position.set(0.28, 0.255, -2.292);
        g.add(rearTow);

        const diffBase = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.04, 0.56), mats.carbon);
        diffBase.position.set(0, 0.155, -2.06);
        diffBase.rotation.x = -0.24;
        diffBase.castShadow = true;
        g.add(diffBase);

        [-1, 1].forEach((side) => {
          const tunnelArch = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.045, 0.16), mats.carbon);
          tunnelArch.position.set(side * 0.52, 0.315, -2.23);
          g.add(tunnelArch);

          const redTrimCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(side * 0.80, 0.24, -2.295),
            new THREE.Vector3(side * 0.74, 0.33, -2.295),
            new THREE.Vector3(side * 0.42, 0.33, -2.295),
            new THREE.Vector3(side * 0.32, 0.27, -2.295),
            new THREE.Vector3(side * 0.21, 0.10, -2.285)
          ]);
          const redTrim = new THREE.Mesh(new THREE.TubeGeometry(redTrimCurve, 24, 0.007, 6, false), mats.rosso);
          g.add(redTrim);

          const cornerCurtain = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.38, 0.20), mats.carbon);
          cornerCurtain.position.set(side * 0.895, 0.38, -2.18);
          cornerCurtain.rotation.y = side * -0.08;
          g.add(cornerCurtain);
        });

        const finConfigs = [
          { x: -0.76, h: 0.23 },
          { x: -0.50, h: 0.25 },
          { x: -0.23, h: 0.24 },
          { x:  0.23, h: 0.24 },
          { x:  0.50, h: 0.25 },
          { x:  0.76, h: 0.23 }
        ];
        finConfigs.forEach((fc) => {
          const strakeShape = new THREE.Shape();
          strakeShape.moveTo(0, 0);
          strakeShape.lineTo(0.46, 0.015);
          strakeShape.lineTo(0.46, fc.h);
          strakeShape.lineTo(0.06, 0.12);
          strakeShape.closePath();

          const strakeGeo = new THREE.ExtrudeGeometry(strakeShape, { depth: 0.018, bevelEnabled: false });
          strakeGeo.rotateY(Math.PI / 2);
          const strake = new THREE.Mesh(strakeGeo, mats.carbon);
          strake.position.set(fc.x - 0.009, 0.072, -1.85);
          strake.castShadow = true;
          g.add(strake);

          const finRedEdge = new THREE.Mesh(new THREE.BoxGeometry(0.012, fc.h - 0.02, 0.012), mats.rosso);
          finRedEdge.position.set(fc.x, 0.072 + fc.h * 0.5, -2.312);
          g.add(finRedEdge);
        });

        parent.add(g);
      }

      function buildRearWing(parent, mats) {
        const g = new THREE.Group();

        const chord = 0.34;
        const airfoilShape = new THREE.Shape();
        airfoilShape.moveTo(0, 0.012);
        airfoilShape.quadraticCurveTo(chord * 0.35, -0.024, chord, 0.026);
        airfoilShape.lineTo(chord, 0.046);
        airfoilShape.quadraticCurveTo(chord * 0.42, 0.056, 0, 0.030);
        airfoilShape.quadraticCurveTo(-0.022, 0.020, 0, 0.012);

        const wingSpan = 1.90;
        const wingGeo = new THREE.ExtrudeGeometry(airfoilShape, {
          depth: wingSpan,
          bevelEnabled: true,
          bevelThickness: 0.004,
          bevelSize: 0.004,
          bevelSegments: 2
        });
        wingGeo.rotateY(Math.PI / 2);
        wingGeo.translate(-wingSpan / 2, 0, 0);

        const mainWing = new THREE.Mesh(wingGeo, mats.carbon);
        mainWing.position.set(0, 1.184, -2.06);
        mainWing.castShadow = true;
        mainWing.receiveShadow = true;
        g.add(mainWing);

        const wingTopMat = new THREE.MeshStandardMaterial({
          map: createWingTopTexture(),
          metalness: 0.22,
          roughness: 0.35
        });
        const topPlane = new THREE.Mesh(new THREE.PlaneGeometry(wingSpan - 0.04, 0.31), wingTopMat);
        topPlane.position.set(0, 1.232, -2.23);
        topPlane.rotation.x = -Math.PI / 2 - 0.055;
        g.add(topPlane);

        const wingBottomMat = new THREE.MeshPhysicalMaterial({
          map: createWingBottomTexture(activePaint.hex),
          metalness: 0.18,
          roughness: 0.22,
          clearcoat: 0.9
        });
        wingBottomMatRef = wingBottomMat;
        const bottomPlane = new THREE.Mesh(new THREE.PlaneGeometry(wingSpan - 0.04, 0.30), wingBottomMat);
        bottomPlane.position.set(0, 1.178, -2.23);
        bottomPlane.rotation.x = Math.PI / 2 + 0.055;
        g.add(bottomPlane);

        const triSegW = wingSpan / 3;
        const triColors = [
          { x:  triSegW, color: 0x009246 },
          { x:  0,       color: 0xECECEC },
          { x: -triSegW, color: 0xCE2B37 }
        ];
        triColors.forEach((tc) => {
          const triMat = new THREE.MeshStandardMaterial({ color: tc.color, roughness: 0.28, metalness: 0.1 });
          const strip = new THREE.Mesh(new THREE.BoxGeometry(triSegW, 0.022, 0.016), triMat);
          strip.position.set(tc.x, 1.224, -2.404);
          g.add(strip);
        });

        [-0.36, 0.36].forEach((ux) => {
          const swanShape = new THREE.Shape();
          swanShape.moveTo(0.00, 0.00);
          swanShape.lineTo(0.13, 0.00);
          swanShape.quadraticCurveTo(0.24, 0.27, 0.35, 0.45);
          swanShape.lineTo(0.24, 0.47);
          swanShape.quadraticCurveTo(0.16, 0.46, 0.13, 0.40);
          swanShape.lineTo(0.21, 0.38);
          swanShape.quadraticCurveTo(0.12, 0.24, 0.00, 0.00);

          const swanGeo = new THREE.ExtrudeGeometry(swanShape, {
            depth: 0.020,
            bevelEnabled: true,
            bevelThickness: 0.003,
            bevelSize: 0.003,
            bevelSegments: 2
          });
          swanGeo.rotateY(Math.PI / 2);
          const swan = new THREE.Mesh(swanGeo, mats.carbon);
          swan.position.set(ux - 0.010, 0.785, -1.90);
          swan.castShadow = true;
          g.add(swan);

          const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.024, 0.15), mats.carbonMatte);
          clamp.position.set(ux, 1.232, -2.18);
          g.add(clamp);
        });

        [-1, 1].forEach((side) => {
          const epShape = new THREE.Shape();
          epShape.moveTo(0.00, 0.24);
          epShape.lineTo(0.42, 0.26);
          epShape.lineTo(0.46, 0.14);
          epShape.lineTo(0.26, 0.02);
          epShape.lineTo(0.10, -0.05);
          epShape.lineTo(-0.02, 0.04);
          epShape.closePath();

          const epGeo = new THREE.ExtrudeGeometry(epShape, {
            depth: 0.016,
            bevelEnabled: true,
            bevelThickness: 0.003,
            bevelSize: 0.003,
            bevelSegments: 2
          });
          epGeo.rotateY(Math.PI / 2);
          const endplate = new THREE.Mesh(epGeo, mats.carbon);
          endplate.position.set(side * (wingSpan / 2) - 0.008, 0.99, -2.01);
          endplate.rotation.z = side * -0.10;
          endplate.castShadow = true;
          g.add(endplate);
        });

        parent.add(g);
      }

      function buildChassisFrame(parent, mats) {
        const g = new THREE.Group();
        const railMat = new THREE.MeshStandardMaterial({ color: 0x262930, metalness: 0.65, roughness: 0.35 });

        const tub = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.22, 2.35), mats.carbon);
        tub.position.set(0, 0.24, 0.02);
        g.add(tub);

        [-0.52, 0.52].forEach((rx) => {
          const frontRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.96), railMat);
          frontRail.position.set(rx, 0.34, 1.56);
          g.add(frontRail);

          const rearRail = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.065, 0.95), railMat);
          rearRail.position.set(rx, 0.36, -1.52);
          g.add(rearRail);
        });

        [SPEC.frontAxleZ, SPEC.rearAxleZ].forEach((az) => {
          const cross = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.055, 0.07), railMat);
          cross.position.set(0, 0.33, az);
          g.add(cross);
        });

        parent.add(g);
      }

      function buildAxlesAssembly(parent, mats) {
        const g = new THREE.Group();
        const shaftMat = new THREE.MeshStandardMaterial({ color: 0x9aa3b2, metalness: 0.88, roughness: 0.22 });

        const rack = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.18, 12), shaftMat);
        rack.rotation.z = Math.PI / 2;
        rack.position.set(0, 0.32, SPEC.frontAxleZ + 0.08);
        g.add(rack);

        [-1, 1].forEach((side) => {
          const tieRod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.32, 10), mats.chrome);
          tieRod.rotation.z = Math.PI / 2;
          tieRod.position.set(side * 0.66, 0.32, SPEC.frontAxleZ + 0.08);
          g.add(tieRod);
        });

        const diff = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.28), mats.carbonMatte);
        diff.position.set(0, 0.32, SPEC.rearAxleZ);
        g.add(diff);

        [-1, 1].forEach((side) => {
          const halfShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.68, 14), shaftMat);
          halfShaft.rotation.z = Math.PI / 2;
          halfShaft.position.set(side * 0.45, 0.32, SPEC.rearAxleZ);
          g.add(halfShaft);
        });

        parent.add(g);
      }

      function buildSuspensionAssembly(parent, mats) {
        const g = new THREE.Group();
        const armMat = new THREE.MeshStandardMaterial({ color: 0x383d46, metalness: 0.72, roughness: 0.3 });

        const corners = [
          { x: 0.68, y: 0.34, z: SPEC.frontAxleZ, side: 1 },
          { x: -0.68, y: 0.34, z: SPEC.frontAxleZ, side: -1 },
          { x: 0.68, y: 0.36, z: SPEC.rearAxleZ, side: 1 },
          { x: -0.68, y: 0.36, z: SPEC.rearAxleZ, side: -1 }
        ];

        corners.forEach((c) => {
          const lowerArm = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.018, 0.14), armMat);
          lowerArm.position.set(c.side * 0.56, c.y - 0.06, c.z);
          g.add(lowerArm);

          const upperArm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.016, 0.11), armMat);
          upperArm.position.set(c.side * 0.57, c.y + 0.07, c.z);
          g.add(upperArm);

          const damper = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.24, 12), mats.chrome);
          damper.position.set(c.side * 0.54, c.y + 0.12, c.z + 0.04);
          damper.rotation.z = c.side * -0.35;
          g.add(damper);

          const spring = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.14, 12), mats.yellow);
          spring.position.set(c.side * 0.54, c.y + 0.14, c.z + 0.04);
          spring.rotation.z = c.side * -0.35;
          g.add(spring);
        });

        parent.add(g);
      }

      function buildPowertrainEngine(parent, mats) {
        const g = new THREE.Group();
        const blockMat = new THREE.MeshStandardMaterial({ color: 0x454b56, metalness: 0.78, roughness: 0.28 });

        const block = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.56), blockMat);
        block.position.set(0, 0.56, -1.32);
        g.add(block);

        [-0.22, 0.22].forEach((vx) => {
          const head = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.52), mats.carbonMatte);
          head.position.set(vx, 0.68, -1.32);
          head.rotation.z = vx > 0 ? -0.42 : 0.42;
          g.add(head);

          const turbo = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.11, 16), mats.chrome);
          turbo.rotation.z = Math.PI / 2;
          turbo.position.set(vx * 1.35, 0.62, -1.48);
          g.add(turbo);
        });

        const transaxle = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.22, 0.36), blockMat);
        transaxle.position.set(0, 0.48, -1.78);
        g.add(transaxle);

        parent.add(g);
      }



      function buildWheelsAndBrakes(parent, mats) {
        const g = new THREE.Group();
        wheelRig = [];

        const wheelConfigs = [
          { id: 'FL', x:  0.835, y: SPEC.frontTireR, z: SPEC.frontAxleZ, r: SPEC.frontTireR, w: SPEC.frontTireW, side:  1, isFront: true },
          { id: 'FR', x: -0.835, y: SPEC.frontTireR, z: SPEC.frontAxleZ, r: SPEC.frontTireR, w: SPEC.frontTireW, side: -1, isFront: true },
          { id: 'RL', x:  0.828, y: SPEC.rearTireR,  z: SPEC.rearAxleZ,  r: SPEC.rearTireR,  w: SPEC.rearTireW,  side:  1, isFront: false },
          { id: 'RR', x: -0.828, y: SPEC.rearTireR,  z: SPEC.rearAxleZ,  r: SPEC.rearTireR,  w: SPEC.rearTireW,  side: -1, isFront: false }
        ];

        wheelConfigs.forEach((cfg) => {
          const wGroup = new THREE.Group();
          wGroup.position.set(cfg.x, cfg.y, cfg.z);

          const steerPivot = new THREE.Group();
          wGroup.add(steerPivot);

          const spinGroup = new THREE.Group();
          steerPivot.add(spinGroup);

          const R = cfg.r;
          const rimR = SPEC.rimRadius;
          const halfW = cfg.w / 2;

          const profilePts = [
            new THREE.Vector2(rimR - 0.005, -halfW * 0.90),
            new THREE.Vector2(R - 0.025, -halfW),
            new THREE.Vector2(R - 0.004, -halfW * 0.84),
            new THREE.Vector2(R, -halfW * 0.55),
            new THREE.Vector2(R,  halfW * 0.55),
            new THREE.Vector2(R - 0.004,  halfW * 0.84),
            new THREE.Vector2(R - 0.025,  halfW),
            new THREE.Vector2(rimR - 0.005,  halfW * 0.90)
          ];
          const tireGeo = new THREE.LatheGeometry(profilePts, 40);
          tireGeo.rotateZ(Math.PI / 2);
          const tire = new THREE.Mesh(tireGeo, mats.tireTread);
          tire.castShadow = true;
          tire.receiveShadow = true;
          spinGroup.add(tire);

          const sidewallGeo = new THREE.RingGeometry(rimR + 0.004, R - 0.015, 40);
          const posAttr = sidewallGeo.attributes.position;
          const uvAttr = sidewallGeo.attributes.uv;
          for (let i = 0; i < posAttr.count; i++) {
            const px = posAttr.getX(i);
            const py = posAttr.getY(i);
            uvAttr.setXY(i, 0.5 + px / (R * 2), 0.5 + py / (R * 2));
          }
          const sidewall = new THREE.Mesh(sidewallGeo, mats.tireSidewall);
          sidewall.rotation.y = cfg.side > 0 ? Math.PI / 2 : -Math.PI / 2;
          sidewall.position.x = cfg.side * (halfW - 0.001);
          spinGroup.add(sidewall);

          const barrelGeo = new THREE.CylinderGeometry(rimR, rimR, cfg.w * 0.82, 36, 1, true);
          barrelGeo.rotateZ(Math.PI / 2);
          const barrel = new THREE.Mesh(barrelGeo, mats.wheel);
          spinGroup.add(barrel);

          const lipGeo = new THREE.TorusGeometry(rimR - 0.004, 0.0065, 10, 36);
          lipGeo.rotateY(Math.PI / 2);
          const lip = new THREE.Mesh(lipGeo, mats.chrome);
          lip.position.x = cfg.side * (halfW * 0.80);
          spinGroup.add(lip);

          const hubGroup = new THREE.Group();
          const outerFaceX = cfg.side * (halfW * 0.72);
          const innerHubX = cfg.side * (halfW * 0.38);

          for (let s = 0; s < 5; s++) {
            const baseAng = (s / 5) * Math.PI * 2;
            [-1, 1].forEach((branch) => {
              const innerAng = baseAng + branch * 0.06;
              const outerAng = baseAng + branch * 0.24;
              const rIn = 0.058;
              const rOut = rimR - 0.006;

              const pIn = new THREE.Vector3(innerHubX, Math.cos(innerAng) * rIn, Math.sin(innerAng) * rIn);
              const pOut = new THREE.Vector3(outerFaceX, Math.cos(outerAng) * rOut, Math.sin(outerAng) * rOut);

              const dir = new THREE.Vector3().subVectors(pOut, pIn);
              const len = dir.length();
              const spokeGeo = new THREE.BoxGeometry(0.016, len, 0.013);
              const spoke = new THREE.Mesh(spokeGeo, mats.wheel);
              spoke.position.copy(pIn).lerp(pOut, 0.5);
              spoke.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
              hubGroup.add(spoke);
            });
          }

          const hubBell = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.072, 0.05, 24), mats.wheel);
          hubBell.rotation.z = Math.PI / 2;
          hubBell.position.x = innerHubX;
          hubGroup.add(hubBell);

          const centerNut = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.034, 0.036, 6), mats.chrome);
          centerNut.rotation.z = Math.PI / 2;
          centerNut.position.x = innerHubX + cfg.side * 0.024;
          hubGroup.add(centerNut);

          const yellowCap = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.020, 0.012, 16), mats.yellow);
          yellowCap.rotation.z = Math.PI / 2;
          yellowCap.position.x = innerHubX + cfg.side * 0.040;
          hubGroup.add(yellowCap);

          spinGroup.add(hubGroup);

          const discR = cfg.isFront ? 0.195 : 0.185;
          const disc = new THREE.Mesh(new THREE.CylinderGeometry(discR, discR, 0.028, 32), mats.brakeDisc);
          disc.rotation.z = Math.PI / 2;
          disc.position.x = cfg.side * (halfW * 0.14);
          spinGroup.add(disc);

          const caliper = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.15, 0.08), mats.caliper);
          caliper.position.set(cfg.side * (halfW * 0.18), 0.04, cfg.isFront ? -discR * 0.72 : discR * 0.72);
          steerPivot.add(caliper);

          g.add(wGroup);

          wheelRig.push({
            id: cfg.id,
            root: wGroup,
            holder: wGroup,
            name: cfg.id,
            steerPivot,
            spinGroup,
            restX: cfg.x,
            restY: cfg.y,
            restZ: cfg.z,
            radius: cfg.r,
            width: cfg.w,
            side: cfg.side,
            isFront: cfg.isFront,
            worldY: cfg.y,
            velY: 0,
            spinAngle: 0
          });
        });

        parent.add(g);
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
const hexStr=n=>'#'+('000000'+(n>>>0).toString(16)).slice(-6).toUpperCase();
// build one complete car. hex = body colour (number) or null for Rosso Corsa; renderer = game renderer (for reflections)
function make(hex,renderer){
 const P0=PAINT_OPTIONS[0],h0=hex==null?P0.colorInt:hex;
 activePaint={name:P0.name,hex:hexStr(h0),color:h0,metalness:P0.metalness,roughness:P0.roughness};activeTrim=TRIM_CORSA;
 chassisGroup=null;cockpitRig=null;carMats=null;caliperMatRef=null;wingBottomMatRef=null;rainLightMat=null;steeringWheelSpinGroup=null;paintableShellMats=[];wheelRig=[];
 const root=buildFerrari296Challenge();
 const M=carMats,shells=paintableShellMats.slice(),wingM=wingBottomMatRef,rain=rainLightMat;
 const wr=wheelRig.slice(),sw=steeringWheelSpinGroup,keep=new Set(wr.map(w=>w.holder));if(sw)keep.add(sw);
 mergeStatic(root,keep);wr.forEach(w=>mergeStatic(w.spinGroup,new Set()));if(sw)mergeStatic(sw,new Set());
 if(renderer){const e=makeEnv(renderer),seen=new Set();root.traverse(o=>{const m=o.isMesh&&o.material;if(m&&!Array.isArray(m)&&m.isMeshStandardMaterial&&!seen.has(m)){seen.add(m);m.envMap=e;m.needsUpdate=true}})}
 const L={whiteMat:M.headlightLED,redMat:M.taillightLED,rearGlow:null};let curHex=activePaint.hex;
 const inst={group:root,wheels:wr,wheel:sw,paintMat:M.rosso,lamps:L,
  setColor(h,finish){const o=finish||PAINT_OPTIONS[0],hs=hexStr(h),cc=o.clearcoat==null?.85:o.clearcoat,cr=o.clearcoatRoughness==null?.1:o.clearcoatRoughness;
   M.rosso.color.setHex(h);
   shells.forEach(m=>{m.metalness=o.metalness;m.roughness=o.roughness;m.clearcoat=cc;m.clearcoatRoughness=cr});
   const light=isLightPaintHex(hs);M.white.color.setHex(light?0x181A20:SPEC.colors.white);M.white.metalness=light?.24:.08;M.white.roughness=light?.22:.24;M.white.needsUpdate=true;
   if(hs!==curHex){curHex=hs;
    const sw2=(m,t)=>{if(m.map)m.map.dispose();m.map=t;m.needsUpdate=true};
    sw2(M.leftFlank,createSideLiveryTexture(true,hs));sw2(M.rightFlank,createSideLiveryTexture(false,hs));sw2(M.topLivery,createTopLiveryTexture(hs));sw2(M.roofLivery,createRoofTexture(hs));
    if(wingM)sw2(wingM,createWingBottomTexture(hs))}},
  animate(steer,spin,steerWheelZ){wr.forEach(w=>{if(w.isFront)w.steerPivot.rotation.y=steer;w.spinGroup.rotation.x=spin});if(sw)sw.rotation.z=steerWheelZ},
  headlights(on){if(L.whiteMat){L.whiteMat.emissiveIntensity=on?1.6:.12}}};
 inst.setColor(h0,hex==null?P0:null);
 return inst}
return{make,PAINT_OPTIONS,SPECS:SPEC}})();
return{
 name:'Ferrari 296 Challenge',
 paints:FERRARI.PAINT_OPTIONS.map(p=>({name:p.name,finish:p.finish,hex:p.hex,color:p.colorInt,metalness:p.metalness,roughness:p.roughness,clearcoat:p.clearcoat,clearcoatRoughness:p.clearcoatRoughness})),
 seat:[-.25,.90,-.10],                    // driver's eye position (right-hand drive, like the game's cockpit)
 wheel:{pos:[-.30,.74,.22],rx:-.22},        // steering wheel position + tilt (the driver's hands follow it)
 make(o){const i=FERRARI.make(o.color==null?null:o.color,o.renderer),sc=i.setColor,P0=FERRARI.PAINT_OPTIONS[0];
  i.setColor=(h,f)=>h==null?sc(P0.colorInt,P0):sc(h,f);return i}};

