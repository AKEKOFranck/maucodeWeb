"use client";

import { useRef } from "react";
import styles from "./Tilt3D.module.css";

/* Enveloppe n'importe quelle carte : elle s'incline vers le pointeur (souris/stylet).
   Aucun effet au doigt : le défilement tactile reste fluide. Accessible : ne change
   ni le focus ni le contenu. Usage : <Tilt3D className={...}> ...carte... </Tilt3D>
   Mets data-depth sur un enfant pour qu'il flotte au-dessus de la carte. */
export default function Tilt3D({ as: Tag = "div", max = 9, className = "", children, ...rest }) {
  const ref = useRef(null);
  const raf = useRef(0);

  const onMove = (e) => {
    if (e.pointerType === "touch") return;
    const el = ref.current;
    if (!el) return;
    const x = e.clientX;
    const y = e.clientY;
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      const r = el.getBoundingClientRect();
      const px = (x - r.left) / r.width;
      const py = (y - r.top) / r.height;
      el.classList.add(styles.live);
      el.style.setProperty("--ry", `${((px - 0.5) * 2 * max).toFixed(2)}deg`);
      el.style.setProperty("--rx", `${((0.5 - py) * 2 * max).toFixed(2)}deg`);
      el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
    });
  };

  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    if (raf.current) {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    }
    el.classList.remove(styles.live);
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <Tag ref={ref} className={`${styles.tilt} ${className}`} onPointerMove={onMove} onPointerLeave={onLeave} {...rest}>
      {children}
    </Tag>
  );
}
