"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import styles from "./World3D.module.css";

/* =====================================================
   MAUCODE : LA SCULPTURE
   Un seul objet 3D fait de particules (WebGL), fixe à l'écran.
   Il se transforme en douceur d'une forme à l'autre pendant qu'on défile :
   chaque section de page qui porte  data-shape  lui donne sa forme.

   Attributs lus sur les sections (aucun JavaScript à écrire dans les pages) :
     data-shape="0..4"   0 sphère · 1 nœud · 2 cube · 3 hélice · 4 anneau
     data-side="-1..1"   où se pose l'objet (-1 gauche, 0 centre, 1 droite)
     data-size="0.5..1.4" échelle (1 par défaut)
     data-theme="ink"    section sombre (les particules s'éclairent)
   Les pages sans data-shape n'ont pas de sculpture (elles restent propres).
   Le même composant gère le curseur orange sur ordinateur.
===================================================== */

const N_DESKTOP = 15000;
const N_MOBILE = 6000;

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* 5 formes, chacune = N points (x,y,z) */
function buildShapes(N) {
  const r = rng(20261213);
  const shapes = [0, 1, 2, 3, 4].map(() => new Float32Array(N * 3));
  const G = Math.PI * (3 - Math.sqrt(5));

  for (let i = 0; i < N; i++) {
    const k = i * 3;

    /* 0 : sphère (spirale de Fibonacci) */
    {
      const y = 1 - (2 * (i + 0.5)) / N;
      const rad = Math.sqrt(1 - y * y);
      const th = i * G;
      const R = 1.55;
      shapes[0][k] = Math.cos(th) * rad * R;
      shapes[0][k + 1] = y * R;
      shapes[0][k + 2] = Math.sin(th) * rad * R;
    }

    /* 1 : nœud torique (2,3) avec épaisseur */
    {
      const t = r() * Math.PI * 2;
      const rr = Math.cos(3 * t) + 2.1;
      let x = rr * Math.cos(2 * t) * 0.52;
      let y = rr * Math.sin(2 * t) * 0.52;
      let z = -Math.sin(3 * t) * 0.78;
      const u = r() * Math.PI * 2;
      const v = Math.sqrt(r()) * 0.2;
      x += Math.cos(u) * v;
      y += Math.sin(u) * v;
      z += (r() - 0.5) * v;
      shapes[1][k] = x;
      shapes[1][k + 1] = y;
      shapes[1][k + 2] = z;
    }

    /* 2 : cube (surface) */
    {
      const h = 1.15;
      const axis = Math.floor(r() * 3);
      const sgn = r() < 0.5 ? -1 : 1;
      const p = [(r() * 2 - 1) * h, (r() * 2 - 1) * h, (r() * 2 - 1) * h];
      p[axis] = sgn * h;
      shapes[2][k] = p[0];
      shapes[2][k + 1] = p[1];
      shapes[2][k + 2] = p[2];
    }

    /* 3 : hélice double (niveaux) + barreaux */
    {
      const t = r();
      const turns = 3.4;
      const ang = t * Math.PI * 2 * turns;
      const y = (t - 0.5) * 3.4;
      const R = 0.95;
      const type = r();
      if (type < 0.72) {
        const off = type < 0.36 ? 0 : Math.PI;
        shapes[3][k] = Math.cos(ang + off) * R + (r() - 0.5) * 0.06;
        shapes[3][k + 1] = y;
        shapes[3][k + 2] = Math.sin(ang + off) * R + (r() - 0.5) * 0.06;
      } else {
        const q = Math.round(t * 22) / 22;
        const a2 = q * Math.PI * 2 * turns;
        const s = r() * 2 - 1;
        shapes[3][k] = Math.cos(a2) * R * s;
        shapes[3][k + 1] = (q - 0.5) * 3.4;
        shapes[3][k + 2] = Math.sin(a2) * R * s;
      }
    }

    /* 4 : planète à anneau */
    {
      if (r() < 0.62) {
        const u = r() * Math.PI * 2;
        const v = r() * Math.PI * 2;
        const R = 1.05;
        const tube = 0.5;
        shapes[4][k] = (R + tube * Math.cos(v)) * Math.cos(u);
        shapes[4][k + 1] = tube * Math.sin(v);
        shapes[4][k + 2] = (R + tube * Math.cos(v)) * Math.sin(u);
      } else {
        const u = r() * Math.PI * 2;
        const rad = 1.75 + r() * 0.7;
        shapes[4][k] = Math.cos(u) * rad;
        shapes[4][k + 1] = (r() - 0.5) * 0.05;
        shapes[4][k + 2] = Math.sin(u) * rad;
      }
    }
  }
  return shapes;
}

const VERT = /* glsl */ `
attribute vec3 aP0;
attribute vec3 aP1;
attribute vec3 aP2;
attribute vec3 aP3;
attribute vec3 aP4;
attribute float aR;
uniform float uTime;
uniform float uMorph;
uniform float uPx;
uniform float uSize;
uniform vec2 uPtr;
uniform float uHit;
varying float vR;
varying float vY;

vec3 pick(float i) {
  if (i < 0.5) return aP0;
  if (i < 1.5) return aP1;
  if (i < 2.5) return aP2;
  if (i < 3.5) return aP3;
  return aP4;
}

void main() {
  float f = floor(uMorph);
  float t = uMorph - f;
  float e = t * t * (3.0 - 2.0 * t);
  vec3 p = mix(pick(f), pick(min(f + 1.0, 4.0)), e);

  vec3 dir = normalize(vec3(sin(aR * 91.7), cos(aR * 57.3), sin(aR * 33.1)) + 0.0001);
  p += dir * sin(3.14159 * e) * (0.5 + aR * 1.5);

  p += dir * uHit * (0.35 + aR * 0.9);

  p += 0.035 * vec3(sin(uTime * 0.9 + aR * 40.0), cos(uTime * 0.8 + aR * 23.0), sin(uTime * 0.7 + aR * 61.0));

  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec2 d = mv.xy - uPtr;
  float dist = length(d);
  float rep = smoothstep(1.2, 0.0, dist);
  mv.xy += normalize(d + 0.0001) * rep * 0.6;

  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPx * (0.55 + aR * 0.9) / (-mv.z);
  vR = aR;
  vY = p.y;
}
`;

const FRAG = /* glsl */ `
precision highp float;
uniform vec3 uColA;
uniform vec3 uColB;
uniform float uOpacity;
varying float vR;
varying float vY;

void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float a = smoothstep(0.5, 0.12, d);
  vec3 col = vR > 0.86 ? uColB : uColA;
  col += (vY * 0.05);
  gl_FragColor = vec4(col, a * uOpacity);
}
`;

function damp(S, key, target, smooth, dt) {
  const omega = 2 / Math.max(smooth, 0.0001);
  const x = omega * dt;
  const e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x);
  const change = S[key] - target;
  const temp = (S["v_" + key] + omega * change) * dt;
  S["v_" + key] = (S["v_" + key] - omega * temp) * e;
  S[key] = target + (change + temp) * e;
}

export default function World3D() {
  const pathname = usePathname();
  const holder = useRef(null);
  const dotRef = useRef(null);
  const apiRef = useRef(null);

  /* Quand la page change : on relit les sections après leur affichage */
  useEffect(() => {
    apiRef.current?.refresh?.();
    const t1 = setTimeout(() => apiRef.current?.refresh?.(), 350);
    const t2 = setTimeout(() => apiRef.current?.refresh?.(), 1200);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [pathname]);

  /* Curseur orange (souris seulement) */
  useEffect(() => {
    const dot = dotRef.current;
    if (!dot) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let x = -100;
    let y = -100;
    let cx = -100;
    let cy = -100;
    let raf = 0;
    const loop = () => {
      cx += (x - cx) * 0.22;
      cy += (y - cy) * 0.22;
      dot.style.transform = `translate3d(${cx}px, ${cy}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    const move = (e) => {
      x = e.clientX;
      y = e.clientY;
      dot.dataset.on = "1";
      const hot = e.target?.closest?.("a, button, [role='button'], input, textarea, select, summary");
      dot.dataset.hot = hot ? "1" : "0";
    };
    const leave = () => {
      dot.dataset.on = "0";
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    document.documentElement.classList.add("has-dot");
    raf = requestAnimationFrame(loop);
    return () => {
      document.documentElement.classList.remove("has-dot");
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  /* Scène WebGL */
  useEffect(() => {
    const host = holder.current;
    if (!host) return;

    let gl = false;
    try {
      const c = document.createElement("canvas");
      gl = !!(c.getContext("webgl2") || c.getContext("webgl"));
    } catch {
      gl = false;
    }
    const mem = navigator.deviceMemory ?? 8;
    if (!gl || mem < 2) return; // pas de WebGL : le site reste propre, sans sculpture

    let cancelled = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import("three");
      if (cancelled) return;

      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const small = window.innerWidth < 900;
      const N = small ? N_MOBILE : N_DESKTOP;

      const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
      const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
      renderer.setPixelRatio(dpr);
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setClearColor(0x000000, 0);
      host.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 50);
      camera.position.z = 7;

      const shapes = buildShapes(N);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(N * 3), 3));
      shapes.forEach((arr, i) => geo.setAttribute("aP" + i, new THREE.BufferAttribute(arr, 3)));
      const rr = rng(77);
      const aR = new Float32Array(N);
      for (let i = 0; i < N; i++) aR[i] = rr();
      geo.setAttribute("aR", new THREE.BufferAttribute(aR, 1));

      const PAPER = { a: new THREE.Color("#3839af"), b: new THREE.Color("#ff6a13") };
      const INK = { a: new THREE.Color("#b9bdff"), b: new THREE.Color("#ff8a3d") };

      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uMorph: { value: 0 },
          uPx: { value: dpr * (window.innerHeight / 2) / Math.tan((40 * Math.PI) / 360) / 28 },
          uSize: { value: 1.0 },
          uPtr: { value: new THREE.Vector2(99, 99) },
          uColA: { value: PAPER.a.clone() },
          uColB: { value: PAPER.b.clone() },
          uOpacity: { value: 0 },
          uHit: { value: 0 },
        },
      });
      const points = new THREE.Points(geo, mat);
      points.frustumCulled = false;
      const group = new THREE.Group();
      group.add(points);
      scene.add(group);

      /* ----- état ----- */
      const S = {
        morph: 0, v_morph: 0,
        x: 0, v_x: 0,
        y: 0, v_y: 0,
        s: 1, v_s: 1 * 0,
        op: 0, v_op: 0,
        rot: 0, v_rot: 0,
      };
      S.v_s = 0;
      const T = { shape: 0, side: 0.5, size: 1, theme: "paper", has: false };
      let navTheme = "paper";
      let px = 0;
      let py = 0;
      let sy = 0;
      let lastSy = 0;
      let scrollEnergy = 0;
      let spin = 0;
      let hit = 0; // coup reçu par l'ennemi (secousse courte)
      let boom = 0; // ennemi vaincu (explosion + retour)
      const onHit = () => {
        hit = 1;
      };
      const onDefeat = () => {
        boom = 1;
      };
      window.addEventListener("maucode:hit", onHit);
      window.addEventListener("maucode:defeat", onDefeat);

      const root = document.documentElement;
      let chapters = [];
      let themed = [];

      function refresh() {
        chapters = Array.from(document.querySelectorAll("[data-shape]"));
        themed = Array.from(document.querySelectorAll("[data-theme]"));
        pick();
        if (reduce) snapFrame();
      }

      function pick() {
        const vh = window.innerHeight;
        const mid = vh * 0.5;
        let best = null;
        let bestD = Infinity;
        for (const el of chapters) {
          const r = el.getBoundingClientRect();
          if (r.bottom < 0 || r.top > vh) continue;
          const d = r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
          if (d < bestD) {
            bestD = d;
            best = el;
          }
        }
        if (best && bestD < vh * 0.4) {
          T.has = true;
          T.shape = Number(best.dataset.shape) || 0;
          T.side = best.dataset.side !== undefined ? Number(best.dataset.side) : 0.5;
          T.size = best.dataset.size ? Number(best.dataset.size) : 1;
          const th = best.closest("[data-theme]");
          T.theme = th?.dataset.theme || "paper";
        } else {
          T.has = false;
        }

        /* thème sous la barre du haut (pour la couleur du menu) */
        let nt = "paper";
        for (const el of themed) {
          const r = el.getBoundingClientRect();
          if (r.top <= 40 && r.bottom > 40) nt = el.dataset.theme || "paper";
        }
        if (nt !== navTheme) {
          navTheme = nt;
          root.dataset.nav = nt;
        }
      }

      const onScroll = () => {
        sy = window.scrollY;
      };
      const onMove = (e) => {
        px = (e.clientX / window.innerWidth) * 2 - 1;
        py = -((e.clientY / window.innerHeight) * 2 - 1);
      };
      const onResize = () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
        mat.uniforms.uPx.value = dpr * (window.innerHeight / 2) / Math.tan((40 * Math.PI) / 360) / 28;
        refresh();
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("resize", onResize);

      const clock = new THREE.Clock();
      let raf = 0;
      let running = true;
      let lastPick = 0;

      function step(dt, snap) {
        const t = clock.elapsedTime;
        const aspect = window.innerWidth / window.innerHeight;
        const halfH = Math.tan((40 * Math.PI) / 360) * 7;
        const halfW = halfH * aspect;
        const portrait = aspect < 0.95;

        if (!snap && t - lastPick > 0.08) {
          lastPick = t;
          pick();
        }

        const k = snap ? 0.0001 : 1;
        damp(S, "morph", T.shape, 1.1 * k, dt);
        damp(S, "x", portrait ? 0 : T.side * halfW * 0.5, 0.9 * k, dt);
        damp(S, "y", portrait ? halfH * 0.42 : 0, 0.9 * k, dt);
        damp(S, "s", (portrait ? 0.62 : 1) * T.size, 0.9 * k, dt);
        const op = T.has ? (portrait ? 0.5 : 0.95) : 0;
        damp(S, "op", op, 0.5 * k, dt);

        scrollEnergy += (Math.min(Math.abs(sy - lastSy) * 0.02, 3) - scrollEnergy) * Math.min(1, dt * 6);
        lastSy = sy;
        spin += dt * (0.12 + scrollEnergy * 0.5);

        const ink = T.theme === "ink";
        const C = ink ? INK : PAPER;
        const ck = Math.min(1, dt * 4);
        mat.uniforms.uColA.value.lerp(C.a, snap ? 1 : ck);
        mat.uniforms.uColB.value.lerp(C.b, snap ? 1 : ck);
        const blend = ink ? THREE.AdditiveBlending : THREE.NormalBlending;
        if (mat.blending !== blend) {
          mat.blending = blend;
          mat.needsUpdate = true;
        }

        mat.uniforms.uTime.value = t;
        mat.uniforms.uMorph.value = Math.max(0, Math.min(4, S.morph));
        hit *= Math.exp(-dt * 5);
        boom *= Math.exp(-dt * 1.0);
        mat.uniforms.uHit.value = hit * 0.55 + boom * 3.2;
        mat.uniforms.uOpacity.value = Math.max(0, S.op) * (1 - 0.8 * boom);
        mat.uniforms.uPtr.value.set(px * halfW - S.x, py * halfH - S.y);
        mat.uniforms.uSize.value = 1.0;

        group.position.set(S.x, S.y, 0);
        group.scale.setScalar(S.s * (1 - hit * 0.07));
        group.rotation.y = spin + px * 0.35;
        group.rotation.x = Math.sin(t * 0.25) * 0.12 + py * 0.18 + sy * 0.00025;
        group.visible = S.op > 0.01;

        renderer.render(scene, camera);
      }

      function snapFrame() {
        step(1, true);
      }

      const frame = () => {
        raf = 0;
        if (!running) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        step(dt, false);
        raf = requestAnimationFrame(frame);
      };

      const onVis = () => {
        if (document.hidden) {
          running = false;
          if (raf) cancelAnimationFrame(raf);
          raf = 0;
        } else if (!running && !reduce) {
          running = true;
          clock.getDelta();
          raf = requestAnimationFrame(frame);
        }
      };
      document.addEventListener("visibilitychange", onVis);

      apiRef.current = { refresh };
      refresh();
      if (reduce) snapFrame();
      else raf = requestAnimationFrame(frame);

      cleanup = () => {
        running = false;
        apiRef.current = null;
        if (raf) cancelAnimationFrame(raf);
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("maucode:hit", onHit);
        window.removeEventListener("maucode:defeat", onDefeat);
        document.removeEventListener("visibilitychange", onVis);
        geo.dispose();
        mat.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        delete root.dataset.nav;
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, []);

  return (
    <>
      <div ref={holder} className={styles.sculpture} aria-hidden="true" />
      <div ref={dotRef} className={styles.dot} data-on="0" data-hot="0" aria-hidden="true" />
    </>
  );
}
