"use client";

import { useEffect, useRef } from "react";
import styles from "./Stage3D.module.css";

/* Décor 3D en CSS pur (aucune librairie) : sol en perspective + objets flottants.
   Le pointeur (ou le doigt) incline légèrement la scène. Désactivé si l'utilisateur
   préfère moins d'animations. Purement décoratif : aria-hidden, aucun clic. */
const OBJECTS = [
  { label: "W", c: "#1f4fb8", x: 12, y: 22, z: 90, r: -12, s: 1 },
  { label: "X", c: "#217346", x: 78, y: 16, z: 140, r: 10, s: 0.9 },
  { label: "P", c: "#d24726", x: 86, y: 58, z: 60, r: -8, s: 0.8 },
  { label: "</>", c: "#3839af", x: 8, y: 64, z: 150, r: 14, s: 0.85 },
  { label: "★", c: "#e8710a", x: 52, y: 8, z: 200, r: 6, s: 0.6 },
];

/* Variante « académie » : livres, diplôme, validation, éclair de XP */
const ACADEMY = [
  { label: "A+", c: "#1f4fb8", x: 10, y: 20, z: 110, r: -10, s: 1 },
  { label: "✓", c: "#12834a", x: 80, y: 14, z: 150, r: 8, s: 0.9 },
  { label: "XP", c: "#7c3aed", x: 88, y: 56, z: 70, r: -6, s: 0.8 },
  { label: "🎓", c: "#3839af", x: 6, y: 62, z: 160, r: 12, s: 0.85 },
  { label: "★", c: "#e8710a", x: 54, y: 6, z: 210, r: 6, s: 0.6 },
];

export default function Stage3D({ className = "", variant = "hub" }) {
  const items = variant === "academy" ? ACADEMY : OBJECTS;
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    const apply = () => {
      raf = 0;
      el.style.setProperty("--mx", tx.toFixed(3));
      el.style.setProperty("--my", ty.toFixed(3));
    };
    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    /* Mobile : le gyroscope incline la scène (Android). Sur iPhone, l'accès exige une
       autorisation explicite : on ne la demande pas, la scène reste simplement fixe. */
    const onTilt = (e) => {
      if (e.gamma == null || e.beta == null) return;
      tx = Math.max(-1, Math.min(1, e.gamma / 30));
      ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const needsPermission = typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function";
    window.addEventListener("pointermove", onMove, { passive: true });
    if (!needsPermission) window.addEventListener("deviceorientation", onTilt, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("deviceorientation", onTilt);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div ref={ref} className={`${styles.stage} ${className}`} aria-hidden="true">
      <div className={styles.world}>
        <div className={styles.floor} />
        {items.map((o) => (
          <div
            key={o.label + o.x}
            className={styles.obj}
            style={{
              "--c": o.c,
              "--x": `${o.x}%`,
              "--y": `${o.y}%`,
              "--z": `${o.z}px`,
              "--r": `${o.r}deg`,
              "--s": o.s,
              "--d": `${(o.x % 5) * 0.6}s`,
            }}
          >
            <span>{o.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
