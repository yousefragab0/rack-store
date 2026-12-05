/* Fit3D: a small WebGL "fitting room" - a 3D person you can turn around, wearing the product.
   No libraries. Textures come from tex.js (data URIs) so it also works when the site is opened from a file. */
(function () {
  "use strict";
  // ---------- tiny matrix helpers (column-major) ----------
  const M = {
    id: function () { return [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]; },
    mul: function (a, b) { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k*4+r] * b[c*4+k]; o[c*4+r] = s; } return o; },
    persp: function (f, asp, n, fa) { const t = 1 / Math.tan(f / 2); return [t/asp,0,0,0, 0,t,0,0, 0,0,(fa+n)/(n-fa),-1, 0,0,2*fa*n/(n-fa),0]; },
    tr: function (x, y, z) { const m = M.id(); m[12] = x; m[13] = y; m[14] = z; return m; },
    rx: function (a) { const c = Math.cos(a), s = Math.sin(a); return [1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]; },
    ry: function (a) { const c = Math.cos(a), s = Math.sin(a); return [c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]; },
    rz: function (a) { const c = Math.cos(a), s = Math.sin(a); return [c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]; },
    pt: function (m, x, y, z) { return [m[0]*x+m[4]*y+m[8]*z+m[12], m[1]*x+m[5]*y+m[9]*z+m[13], m[2]*x+m[6]*y+m[10]*z+m[14]]; },
    dir: function (m, x, y, z) { return [m[0]*x+m[4]*y+m[8]*z, m[1]*x+m[5]*y+m[9]*z, m[2]*x+m[6]*y+m[10]*z]; }
  };

  // ---------- geometry: a mesh is {p:[], n:[], uv:[], i:[]} ----------
  function gridMesh(P, nu, nv, uvf, closedU, flip) {      // P[v][u] = [x,y,z]; builds triangles + smooth normals
    const m = { p: [], n: [], uv: [], i: [] };
    for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) {
      const a = P[v][u];
      const ul = closedU ? (u + nu - 1) % nu : Math.max(0, u - 1), ur = closedU ? (u + 1) % nu : Math.min(nu - 1, u + 1);
      const vd = Math.max(0, v - 1), vu = Math.min(nv - 1, v + 1);
      const tu = [P[v][ur][0]-P[v][ul][0], P[v][ur][1]-P[v][ul][1], P[v][ur][2]-P[v][ul][2]];
      const tv = [P[vu][u][0]-P[vd][u][0], P[vu][u][1]-P[vd][u][1], P[vu][u][2]-P[vd][u][2]];
      let n = [tu[1]*tv[2]-tu[2]*tv[1], tu[2]*tv[0]-tu[0]*tv[2], tu[0]*tv[1]-tu[1]*tv[0]];
      let l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-9) n = [0, v < nv / 2 ? 1 : -1, 0]; else n = [n[0]/l, n[1]/l, n[2]/l];
      if (flip) n = [-n[0], -n[1], -n[2]];
      m.p.push(a[0], a[1], a[2]); m.n.push(n[0], n[1], n[2]);
      const uv = uvf ? uvf(u, v) : [0, 0]; m.uv.push(uv[0], uv[1]);
    }
    const cu = closedU ? nu : nu - 1;
    for (let v = 0; v < nv - 1; v++) for (let u = 0; u < cu; u++) {
      const a = v * nu + u, b = v * nu + (u + 1) % nu, c = (v + 1) * nu + u, d = (v + 1) * nu + (u + 1) % nu;
      m.i.push(a, c, b, b, c, d);
    }
    return m;
  }
  // loft: rings = [{y, rx, rz, cx, cz}] -> closed tube
  function loft(rings, seg) {
    seg = seg || 24;
    const P = rings.map(function (r) {
      const row = [];
      for (let j = 0; j < seg; j++) { const t = j / seg * Math.PI * 2; row.push([(r.cx || 0) + r.rx * Math.cos(t), r.y, (r.cz || 0) + r.rz * Math.sin(t)]); }
      return row;
    });
    return gridMesh(P, seg, rings.length, null, true, false);
  }
  function xform(m, mat) {
    for (let k = 0; k < m.p.length; k += 3) {
      const q = M.pt(mat, m.p[k], m.p[k+1], m.p[k+2]); m.p[k] = q[0]; m.p[k+1] = q[1]; m.p[k+2] = q[2];
      const d = M.dir(mat, m.n[k], m.n[k+1], m.n[k+2]); const l = Math.hypot(d[0], d[1], d[2]) || 1; m.n[k] = d[0]/l; m.n[k+1] = d[1]/l; m.n[k+2] = d[2]/l;
    }
    return m;
  }
  function ellipsoid(cx, cy, cz, rx, ry, rz) {
    const rings = [];
    for (let k = 14; k >= 0; k--) { const t = -Math.PI / 2 + k / 14 * Math.PI; rings.push({ y: cy + ry * Math.sin(t), rx: Math.max(1e-4, rx * Math.cos(t)), rz: Math.max(1e-4, rz * Math.cos(t)), cx: cx, cz: cz }); }
    return loft(rings, 20);
  }
  // a limb hanging down from (x,y,z), rotated about Z by ang (radians), radius r0 -> r1 over length len
  function limb(x, y, z, ang, len, r0, r1, ez) {
    ez = ez || 1;
    const rings = [{ y: r0 * 0.9, rx: 0.0001, rz: 0.0001 }, { y: r0 * 0.7, rx: r0 * 0.6, rz: r0 * 0.6 * ez }, { y: r0 * 0.3, rx: r0 * 0.93, rz: r0 * 0.93 * ez }];
    for (let k = 0; k <= 8; k++) { const t = k / 8, r = r0 + (r1 - r0) * t; rings.push({ y: -len * t, rx: r, rz: r * ez }); }
    rings.push({ y: -len - r1 * 0.35, rx: r1 * 0.85, rz: r1 * 0.85 * ez }, { y: -len - r1 * 0.8, rx: r1 * 0.45, rz: r1 * 0.45 * ez }, { y: -len - r1, rx: 0.0001, rz: 0.0001 });
    return xform(loft(rings, 18), M.mul(M.tr(x, y, z), M.rz(ang)));
  }
  // torso cross-sections (y, half width, half depth)
  const TORSO = [[1.52, .05, .05], [1.48, .09, .07], [1.45, .14, .088], [1.41, .19, .1], [1.37, .2, .105], [1.30, .185, .11], [1.20, .165, .105], [1.10, .15, .095], [1.02, .165, .10], [0.93, .175, .105], [0.86, .15, .095]];
  function torsoAt(y) {
    for (let k = 0; k < TORSO.length - 1; k++) { const a = TORSO[k], b = TORSO[k+1]; if (y <= a[0] && y >= b[0]) { const t = (a[0] - y) / (a[0] - b[0]); return [a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; } }
    return y > TORSO[0][0] ? [TORSO[0][1], TORSO[0][2]] : [TORSO[TORSO.length-1][1], TORSO[TORSO.length-1][2]];
  }
  function torsoShell(yTop, yBot, grow, add) {
    const rings = []; const n = 14;
    for (let k = 0; k <= n; k++) { const y = yTop + (yBot - yTop) * k / n; const t = torsoAt(y); rings.push({ y: y, rx: t[0] * grow + add, rz: t[1] * grow + add }); }
    return loft(rings, 28);
  }
  const ARM_X = 0.205, ARM_Y = 1.385, ARM_A = 0.12;       // shoulder joint, A-pose angle
  function armDir(side) { return [Math.sin(-ARM_A * side) * -1 * -1, -Math.cos(ARM_A)]; }
  function armPoint(side, d) { return [side * (ARM_X + Math.sin(ARM_A) * d), ARM_Y - Math.cos(ARM_A) * d]; }

  // ---------- shaders ----------
  const VS = "attribute vec3 aP;attribute vec3 aN;attribute vec2 aT;uniform mat4 uVP;uniform mat4 uM;varying vec3 vN;varying vec2 vT;varying vec3 vW;void main(){vec4 w=uM*vec4(aP,1.0);vW=w.xyz;vN=mat3(uM)*aN;vT=aT;gl_Position=uVP*w;}";
  const FS = "precision mediump float;varying vec3 vN;varying vec2 vT;varying vec3 vW;uniform vec3 uC;uniform float uTex;uniform float uShadow;uniform sampler2D uS;uniform float uBack;uniform vec3 uCam;uniform float uShine;" +
    "void main(){vec3 n=normalize(vN);if(uBack>0.5&&!gl_FrontFacing)n=-n;" +
    "vec3 L1=normalize(vec3(-0.45,0.75,0.65));vec3 L2=normalize(vec3(0.6,0.15,0.5));" +
    "float d=max(dot(n,L1),0.0)*0.62+max(dot(n,L2),0.0)*0.22;float rim=pow(1.0-max(dot(n,normalize(uCam-vW)),0.0),3.0)*0.12;" +
    "float lit=min(1.0,0.56+d*0.8+rim);" +
    "if(uShadow>0.5){float r=length(vT-vec2(0.5))*2.0;float a=smoothstep(1.0,0.0,r);gl_FragColor=vec4(0.0,0.0,0.0,a*a*0.34);return;}" +
    "if(uTex>0.5){vec4 t=texture2D(uS,vT);if(t.a<0.45)discard;gl_FragColor=vec4(t.rgb*(0.62+d*0.7+rim),1.0);return;}" +
    "if(uShine>0.5){vec3 V=normalize(uCam-vW);vec3 R=reflect(-V,n);float e=smoothstep(-0.35,0.9,R.y);vec3 col=mix(vec3(0.32,0.20,0.08),vec3(1.0,0.86,0.55),e);float sp=pow(max(dot(R,L1),0.0),40.0);col+=vec3(1.0,0.95,0.8)*sp*0.9;col*=0.75+0.35*pow(1.0-max(dot(n,V),0.0),2.0);gl_FragColor=vec4(col,1.0);return;}" +
    "gl_FragColor=vec4(uC*lit,1.0);}";

  function hexRGB(h) { return [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255]; }

  function Fit3D(container) {
    const cv = document.createElement("canvas"); cv.className = "fit3d";
    container.appendChild(cv);
    const gl = cv.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: false }) || cv.getContext("experimental-webgl");
    if (!gl) { container.removeChild(cv); throw new Error("no webgl"); }
    function sh(t, s) { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error("link");
    gl.useProgram(pr);
    const loc = { P: gl.getAttribLocation(pr, "aP"), N: gl.getAttribLocation(pr, "aN"), T: gl.getAttribLocation(pr, "aT") };
    const U = {}; ["uVP", "uM", "uC", "uTex", "uShadow", "uS", "uBack", "uCam", "uShine"].forEach(function (k) { U[k] = gl.getUniformLocation(pr, k); });
    gl.enable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    function upload(m) {
      const o = { n: m.i.length, pb: gl.createBuffer(), nb: gl.createBuffer(), tb: gl.createBuffer(), ib: gl.createBuffer() };
      gl.bindBuffer(gl.ARRAY_BUFFER, o.pb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.p), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, o.nb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.n), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, o.tb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.uv), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.i), gl.STATIC_DRAW);
      return o;
    }
    function free(o) { [o.pb, o.nb, o.tb, o.ib].forEach(function (b) { gl.deleteBuffer(b); }); }
    function draw(o, color, tex, extra) {
      gl.bindBuffer(gl.ARRAY_BUFFER, o.pb); gl.enableVertexAttribArray(loc.P); gl.vertexAttribPointer(loc.P, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, o.nb); gl.enableVertexAttribArray(loc.N); gl.vertexAttribPointer(loc.N, 3, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ARRAY_BUFFER, o.tb); gl.enableVertexAttribArray(loc.T); gl.vertexAttribPointer(loc.T, 2, gl.FLOAT, false, 0, 0);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.ib);
      gl.uniform3fv(U.uC, color || [1, 1, 1]); gl.uniform1f(U.uTex, tex ? 1 : 0); gl.uniform1f(U.uShadow, extra && extra.shadow ? 1 : 0); gl.uniform1f(U.uBack, extra && extra.back ? 1 : 0); gl.uniform1f(U.uShine, extra && extra.shine ? 1 : 0);
      if (tex) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(U.uS, 0); }
      gl.drawElements(gl.TRIANGLES, o.n, gl.UNSIGNED_SHORT, 0);
    }

    // ---------- the person ----------
    const SKIN = hexRGB("#f0c9a2"), HAIR = hexRGB("#f0c9a2"), SHOE = hexRGB("#e8bd93");
    const body = [];
    function addBody(m, c) { body.push({ o: upload(m), c: c }); }
    addBody(torsoShell(1.52, 0.86, 1, 0), SKIN);
    addBody(loft([{ y: 1.58, rx: .048, rz: .05 }, { y: 1.52, rx: .05, rz: .052 }, { y: 1.44, rx: .052, rz: .055 }], 16), SKIN);                 // neck
    addBody(ellipsoid(0, 1.665, -0.004, .08, .117, .09), SKIN);
    const FACE = hexRGB("#6b4a38"), LIP = hexRGB("#c98d7a");
    addBody(ellipsoid(0, 1.652, 0.099, .012, .021, .017), hexRGB("#e8bb92"));                    // nose
    addBody(ellipsoid(0, 1.617, 0.082, .021, .0055, .008), LIP);                                  // mouth
    addBody(ellipsoid(0, 1.607, 0.07, .028, .012, .02), SKIN);                                    // chin
    [-1, 1].forEach(function (s) {
      addBody(ellipsoid(s * .033, 1.683, 0.087, .012, .0075, .008), hexRGB("#f4f1ea"));           // eye white
      addBody(ellipsoid(s * .033, 1.683, 0.093, .0065, .0065, .005), FACE);                       // iris
      addBody(ellipsoid(s * .034, 1.704, 0.084, .019, .0036, .007), hexRGB("#8a6a52"));           // brows
      addBody(ellipsoid(s * .079, 1.662, -0.004, .008, .022, .013), SKIN);                        // ears
    });
    // glass stand
    addBody(ellipsoid(0, 0.006, 0.0, .3, .006, .21), hexRGB("#cfdce0"));                                                                                    // head
                                                                                      // hair
    [-1, 1].forEach(function (s) {
      addBody(ellipsoid(s * ARM_X, ARM_Y - 0.005, 0, .052, .05, .05), SKIN);                       // shoulder
      addBody(limb(s * ARM_X, ARM_Y, 0, s * ARM_A, 0.58, .045, .03, 1), SKIN);
      const h = armPoint(s, 0.65); addBody(ellipsoid(h[0], h[1], 0.004, .026, .055, .02), SKIN);
      addBody(ellipsoid(s * .085, 0.93, 0, .085, .07, .085), SKIN);                                  // hip
      addBody(limb(s * .09, 0.95, 0, s * .012, 0.45, .086, .056, 1), SKIN);                       // thigh
      addBody(limb(s * (.09 + .005), 0.5, 0, s * .01, 0.46, .056, .035, 1), SKIN);                // calf
      addBody(ellipsoid(s * .098, 0.034, .04, .038, .03, .1), SHOE);                              // foot
    });

    // ground shadow
    const shadow = upload((function () { const P = [[[-.55, .003, -.45], [.55, .003, -.45]], [[-.55, .003, .45], [.55, .003, .45]]]; return gridMesh(P, 2, 2, function (u, v) { return [u, v]; }, false, true); })());

    // ---------- clothes ----------
    let clothes = [];       // {o, c, tex?, back?}
    function clearClothes() { clothes.forEach(function (c) { free(c.o); }); clothes = []; }
    const texCache = {};
    function getTex(name, cb) {
      if (texCache[name]) { cb(texCache[name]); return; }
      const d = window.TEX && window.TEX[name]; if (!d) return;
      const im = new Image();
      im.onload = function () {
        const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
        const pot = (im.width & (im.width - 1)) === 0 && (im.height & (im.height - 1)) === 0;
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        if (!d.sc) {
          try {
            const c = document.createElement("canvas"), W = 64, H = 64; c.width = W; c.height = H;
            const x = c.getContext("2d"); x.drawImage(im, 0, 0, W, H); const px = x.getImageData(0, 0, W, H).data;
            const med = function (x0, x1, y0, y1) { const R = [], G = [], B = []; for (let yy = Math.floor(y0 * H); yy < Math.floor(y1 * H); yy++) for (let xx = Math.floor(x0 * W); xx < Math.floor(x1 * W); xx++) { const i = (yy * W + xx) * 4; if (px[i + 3] > 200) { R.push(px[i]); G.push(px[i + 1]); B.push(px[i + 2]); } } if (R.length < 4) return null; const m = function (a) { a.sort(function (p, q) { return p - q; }); return a[a.length >> 1] / 255; }; return [m(R), m(G), m(B)]; };
            const bx0 = d.bx0 || 0, bx1 = d.bx1 || 1, bw = bx1 - bx0;
            d.bc = med(0.4, 0.6, 0.45, 0.8) || med(bx0 + bw * 0.3, bx0 + bw * 0.7, 0.25, 0.6);
            d.sc = med(bx0, bx0 + bw * 0.12, 0.1, 0.5) || med(bx1 - bw * 0.12, bx1, 0.1, 0.5);
          } catch (e) { d.sc = d.bc = null; }
          if (!d.bc) d.bc = d.c ? hexRGB(d.c) : [0.5, 0.5, 0.5]; if (!d.sc) d.sc = d.bc;
        }
        texCache[name] = t; cb(t);
      };
      im.src = d.u;
    }
    const DEF_TOP = hexRGB("#e9e7e1"), DEF_BOT = hexRGB("#1d1d22");
    function longSleeve(p) { return p.type === "hoodie" || /long sleeve/i.test(p.name || ""); }

    function sheetTop(img, d, hood, back) {       // the photo, bent over the chest (or the back)
      const yTop = hood ? 1.55 : 1.47;
      const bx0 = hood ? 0.23 : Math.max(0, d.bx0 - 0.005), bx1 = hood ? 0.77 : Math.min(1, d.bx1 + 0.005);
      const bodyW = hood ? 0.50 : 0.46;
      const s = bodyW / ((bx1 - bx0) * d.w), H = d.h * s;
      const nx = 22, ny = 18, P = [];
      for (let v = 0; v < ny; v++) { const row = []; const y = yTop - v / (ny - 1) * H; for (let u = 0; u < nx; u++) {
        const x = (-0.5 + u / (nx - 1)) * bodyW; const t = torsoAt(y); const g = hood ? 1.16 : 1.1;
        const rx = t[0] * g + .012, rz = t[1] * g + .012; const k = Math.min(0.985, Math.abs(x) / rx);
        const z = rz * Math.sqrt(1 - k * k) + 0.008;
        row.push([back ? -x : x, y, back ? -z : z]);
      } P.push(row); }
      return gridMesh(P, nx, ny, function (u, v) { return [bx0 + (u / (nx - 1)) * (bx1 - bx0), v / (ny - 1)]; }, false, true);
    }
    // pants: the shape of the 2 legs comes from the photo's silhouette so the shell and the photo fit exactly
    function pantsGeo(d) {
      const rows = [], HIPW = 0.38, GAP = 0.012;
      if (d && d.r) {
        const R = d.r.slice(1, 15).filter(function (r) { return r[1].length; });
        const first = R[0];
        const lr = function (r) { return [Math.min.apply(null, r[1].map(function (q) { return q[0]; })), Math.max.apply(null, r[1].map(function (q) { return q[1]; }))]; };
        const f = lr(first);
        rows.push([d.y0, f[0], f[1]]);
        R.forEach(function (r) { const q = lr(r); rows.push([r[0], q[0], q[1]]); });
        const last = rows[rows.length - 1]; rows.push([d.y1, last[1], last[2]]);
        let s = HIPW / ((f[1] - f[0]) * d.w), H = (d.y1 - d.y0) * d.h * s;
        if (H > 1.0) { s *= 1.0 / H; H = 1.0; }
        const cu = (f[0] + f[1]) / 2, yTop = 1.065;
        const legs = [[], []];
        rows.forEach(function (r) {
          const y = yTop - (r[0] - d.y0) / (d.y1 - d.y0) * H, mid = (r[1] + r[2]) / 2;
          const L = [r[1], mid - GAP / (d.w * s)], Rr = [mid + GAP / (d.w * s), r[2]];
          [L, Rr].forEach(function (q, i) { const r0 = (q[1] - q[0]) / 2 * d.w * s; legs[i].push({ y: y, cx: ((q[0] + q[1]) / 2 - cu) * d.w * s, rx: r0, rz: Math.max(0.055, Math.min(0.125, r0 * 0.9)), v: r[0] }); });
        });
        return { legs: legs, s: s, cu: cu, H: H, yTop: yTop, d: d };
      }
      const legs = [[], []];
      [-1, 1].forEach(function (sg, i) { [1.0, 0.7, 0.4, 0.07].forEach(function (y) { legs[i].push({ y: y, cx: sg * 0.09, rx: 0.092, rz: 0.1, v: 0 }); }); });
      return { legs: legs, plain: true };
    }
    function pantsMeshes(g) {
      const out = [torsoShell(1.08, 0.86, 1.02, 0.004)];
      g.legs.forEach(function (rings) { out.push(loft(rings.map(function (r) { return { y: r.y, rx: Math.max(0.01, r.rx * 0.9), rz: r.rz * 0.92, cx: r.cx }; }), 22)); });
      return out;
    }
    function sheetPants(g) {
      const d = g.d, W = d.w * g.s, nx = 30, ny = g.legs[0].length * 2 - 1, P = [], rows = g.legs;
      const Y = [], V = []; for (let k = 0; k < rows[0].length; k++) { Y.push(rows[0][k].y); V.push(rows[0][k].v); }
      const rowsY = []; for (let k = 0; k < Y.length; k++) { rowsY.push(k); if (k < Y.length - 1) rowsY.push(k + 0.5); }
      rowsY.forEach(function (kk) {
        const k0 = Math.floor(kk), k1 = Math.min(Y.length - 1, Math.ceil(kk)), t = kk - k0, row = [];
        const y = Y[k0] + (Y[k1] - Y[k0]) * t, v = V[k0] + (V[k1] - V[k0]) * t;
        const lg = rows.map(function (L) { const a = L[k0], b = L[k1]; return { cx: a.cx + (b.cx - a.cx) * t, rx: a.rx + (b.rx - a.rx) * t, rz: a.rz + (b.rz - a.rz) * t }; });
        for (let u = 0; u < nx; u++) {
          const uu = u / (nx - 1), x = (uu - g.cu) * W; let z = 0.02;
          lg.forEach(function (q) { const k = (x - q.cx) / q.rx; if (Math.abs(k) < 0.985) z = Math.max(z, q.rz * Math.sqrt(1 - k * k) + 0.012); });
          row.push([x, y, z]);
        }
        row.v = v; P.push(row);
      });
      return gridMesh(P, nx, P.length, function (u, vi) { return [u / (nx - 1), P[vi].v]; }, false, true);
    }

    function setOutfit(top, bottom) {      // top/bottom = {p, name(front img), back(img or ""), colorHex} or null
      clearClothes();
      // --- top ---
      const tp = top ? top.p : null, long = tp ? longSleeve(tp) : false, hood = tp && tp.type === "hoodie";
      const tcol = top ? hexRGB((window.TEX && window.TEX[top.img] && window.TEX[top.img].c) || top.hex) : DEF_TOP;
      const yHem = hood ? 0.84 : (long ? 0.9 : 0.95);
      const grow = hood ? 1.17 : 1.1;
      const shellTop = { o: upload(torsoShell(1.47, yHem, grow - (hood ? 0.1 : 0.06), 0)), c: tcol }, sleeves = [];
      clothes.push(shellTop);
      [-1, 1].forEach(function (s) {
        const sl = long ? 0.6 : 0.17, r0 = hood ? 0.062 : 0.055, r1 = long ? (hood ? 0.05 : 0.04) : 0.055;
        const e = { o: upload(limb(s * ARM_X, ARM_Y + 0.012, 0, s * ARM_A, sl, r0, r1, 1)), c: tcol }; sleeves.push(e); clothes.push(e);
      });
      let hoodE = null;
      if (hood) { hoodE = { o: upload(ellipsoid(0, 1.53, -0.075, .105, .085, .085)), c: tcol }; clothes.push(hoodE); }
      if (top) {
        const d = window.TEX[top.img];
        getTex(top.img, function (t) {
          const lum = function (c) { return c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11; }, sc = (!hood && Math.abs(lum(d.sc) - lum(d.bc)) > 0.35) ? d.sc : d.bc;
          shellTop.c = d.bc; sleeves.forEach(function (e) { e.c = sc; }); if (hoodE) hoodE.c = d.bc;
          clothes.push({ o: upload(sheetTop(top.img, d, hood, false)), tex: t });
          [-1, 1].forEach(function (sg) {   // sleeves wear the photo too (a strip from the garment's edge)
            const sl = long ? 0.6 : 0.17, r0 = (hood ? 0.062 : 0.055) + 0.003, r1 = (long ? (hood ? 0.05 : 0.04) : 0.055) + 0.003;
            const m = limb(sg * ARM_X, ARM_Y + 0.012, 0, sg * ARM_A, sl, r0, r1, 1);
            const bw = (d.bx1 - d.bx0), uc = sg < 0 ? d.bx0 + 0.09 * bw : d.bx1 - 0.09 * bw, sw = 0.13 * bw;
            const v0 = long ? 0.15 : 0.06, v1 = long ? 0.85 : 0.3;
            for (let k = 0; k < m.p.length / 3; k++) {
              const x = m.p[3 * k], y = m.p[3 * k + 1], ax = sg * (ARM_X + Math.tan(ARM_A) * (ARM_Y + 0.012 - y));
              const tt = Math.max(0, Math.min(1, (ARM_Y + 0.012 - y) / (sl * Math.cos(ARM_A))));
              m.uv[2 * k] = uc + (x - ax) / (2 * r0) * sw; m.uv[2 * k + 1] = v0 + (v1 - v0) * tt;
            }
            clothes.push({ o: upload(m), tex: t });
          });
          want();
        });
        const bk = top.back && window.TEX[top.back];
        if (bk) getTex(top.back, function (t) { clothes.push({ o: upload(sheetTop(top.back, bk, hood, true)), tex: t, back: true }); want(); });
      }
      // --- bottom ---
      const bd = bottom && window.TEX[bottom.img];
      const geo = pantsGeo(bd);
      const bcol = bd ? hexRGB(bd.c) : DEF_BOT;
      pantsMeshes(geo).forEach(function (m) { clothes.push({ o: upload(m), c: bcol }); });
      if (bd && !geo.plain) getTex(bottom.img, function (t) { clothes.push({ o: upload(sheetPants(geo)), tex: t }); want(); });
      want();
    }

    // ---------- view ----------
    let bodyH = 175, bodyW = 70, yaw = 0, targetYaw = 0, dragging = false, lastX = 0, userTurned = false, t0 = performance.now(), needs = true;
    function want() { needs = true; }
    cv.addEventListener("pointerdown", function (e) { dragging = true; lastX = e.clientX; userTurned = true; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", function (e) { if (!dragging) return; targetYaw += (e.clientX - lastX) * 0.012; lastX = e.clientX; want(); });
    const up = function () { dragging = false; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    function resize() {
      const r = container.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(10, Math.round(r.width * dpr)), h = Math.max(10, Math.round(r.height * dpr));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; want(); }
    }
    window.addEventListener("resize", resize);
    function frame(now) {
      resize();
      if (!userTurned) targetYaw = Math.sin((now - t0) / 1800) * 0.5;
      yaw += (targetYaw - yaw) * 0.12;
      if (Math.abs(targetYaw - yaw) > 0.0005 || !userTurned || needs) {
        needs = false;
        gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        const sy = bodyH / 175, bmi = bodyW / Math.pow(bodyH / 100, 2), wf = Math.max(0.78, Math.min(1.5, 1 + (bmi - 22.5) * 0.04)) * Math.pow(sy, 0.6);
        const halfH = 1.2, halfW = 0.62 * Math.max(1.15, wf * 1.05);
        const asp = cv.width / cv.height, fov = 0.5, dist = Math.max(halfH / Math.tan(fov / 2), halfW / (Math.tan(fov / 2) * asp));
        const proj = M.persp(fov, asp, 0.5, 20);
        const eye = [0, 0.97, dist];
        const view = M.tr(-eye[0], -eye[1], -eye[2]);
        const vp = M.mul(proj, view), model = M.mul([wf,0,0,0, 0,sy,0,0, 0,0,wf,0, 0,0,0,1], M.ry(yaw));
        gl.uniformMatrix4fv(U.uVP, false, new Float32Array(vp)); gl.uniform3fv(U.uCam, eye);
        gl.uniformMatrix4fv(U.uM, false, new Float32Array(M.id())); gl.depthMask(false); draw(shadow, null, null, { shadow: true }); gl.depthMask(true);
        gl.uniformMatrix4fv(U.uM, false, new Float32Array(model));
        body.forEach(function (b) { draw(b.o, b.c, null, { shine: b.shine }); });
        clothes.forEach(function (c) { draw(c.o, c.c && c.c.map(function (v) { return Math.min(1, v * 1.28); }), c.tex, { back: !c.tex }); });
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return { setOutfit: setOutfit, canvas: cv, setBody: function (h, w) { bodyH = h; bodyW = w; want(); }, turn: function (a) { userTurned = true; targetYaw = a; want(); } };
  }
  window.Fit3D = Fit3D;
})();
