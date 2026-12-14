"use client";

import { useState } from "react";
import Link from "next/link";
import { useProgress, stateOf } from "@/lib/progress";
import { FREE_MODULES_PER_COURSE } from "@/lib/config";
import styles from "./CoursesRail.module.css";

/* Liste des parcours : un index numéroté, un parcours ouvert à la fois.
   Titre = bouton (ouvre le détail). Le lien « Ouvrir le cours » mène au cours.
   La sculpture 3D de la page (World3D) garde la forme « hélice » : les niveaux. */
export default function CoursesRail({ courses }) {
  const [active, setActive] = useState(0);
  const [programId, setProgramId] = useState(null);
  const { progress, ready } = useProgress();

  if (!courses?.length) return null;

  const doneCount = (c) => c.modules.filter((m) => stateOf(progress, c.id, m.slug).done).length;

  return (
    <section
      className={styles.section}
      data-theme="ink"
      data-shape="3"
      data-side="1"
      aria-labelledby="parcours-titre"
    >
      <div className={styles.inner}>
        <p className="eyebrow">01 · Parcours</p>
        <h2 id="parcours-titre" className={`display ${styles.title}`}>
          Choisis ton <em>parcours.</em>
        </h2>

        <ol className={styles.list}>
          {courses.map((c, i) => {
            const isOpen = active === i;
            const total = c.modules.length;
            const done = ready ? doneCount(c) : 0;
            const pct = total ? Math.round((done / total) * 100) : 0;
            const programOpen = programId === c.id;

            return (
              <li key={c.id} className={`${styles.item} ${isOpen ? styles.itemOpen : ""}`} style={{ "--from": c.color }}>
                <button
                  type="button"
                  className={styles.head}
                  aria-expanded={isOpen}
                  aria-controls={`parcours-${c.id}`}
                  onClick={() => setActive(isOpen ? -1 : i)}
                >
                  <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
                  <span className={`display ${styles.name}`}>{c.software}</span>
                  {c.free && <span className={styles.free}>Gratuit</span>}
                  <span className={styles.meta}>
                    {done > 0 ? `${done} / ${total} validés` : `${total} modules`}
                  </span>
                  <span className={styles.plus} aria-hidden="true" />
                </button>

                <div className={styles.bar} aria-hidden="true">
                  <span style={{ transform: `scaleX(${pct / 100})` }} />
                </div>

                <div className={styles.body} id={`parcours-${c.id}`}>
                  <div className={styles.bodyInner}>
                    <h3 className={styles.courseTitle}>{c.title}</h3>
                    <p className={styles.pitch}>{c.pitch}</p>

                    <dl className={styles.facts}>
                      <div>
                        <dt>Niveau</dt>
                        <dd>{c.level}</dd>
                      </div>
                      <div>
                        <dt>Durée</dt>
                        <dd>{c.duration}</dd>
                      </div>
                      <div>
                        <dt>Format</dt>
                        <dd>{c.format}</dd>
                      </div>
                    </dl>

                    <ul className={styles.outcomes}>
                      {c.outcomes.map((o) => (
                        <li key={o}>{o}</li>
                      ))}
                    </ul>

                    <div className={styles.actions}>
                      <Link href={`/works/${c.id}`} className={styles.btnMain}>
                        Ouvrir le cours <span aria-hidden="true">→</span>
                      </Link>
                      <button
                        type="button"
                        className={styles.btnLine}
                        aria-expanded={programOpen}
                        aria-controls={`programme-${c.id}`}
                        onClick={() => setProgramId(programOpen ? null : c.id)}
                      >
                        {programOpen ? "Masquer le programme" : "Voir le programme"}
                      </button>
                    </div>

                    {programOpen && (
                      <ol className={styles.program} id={`programme-${c.id}`}>
                        {c.modules.map((m, mi) => {
                          const res = stateOf(progress, c.id, m.slug);
                          return (
                            <li key={m.slug} className={styles.progItem}>
                              <span className={styles.progNum} aria-hidden="true">
                                {String(mi + 1).padStart(2, "0")}
                              </span>
                              <div>
                                <h4 className={styles.progTitle}>
                                  {m.title}
                                  {ready && res.done && <span className={styles.progDone}>Validé</span>}
                                </h4>
                                <p className={styles.progIntro}>{m.intro}</p>
                                <ul className={styles.lessons}>
                                  {m.lessons.map((l) => (
                                    <li key={l}>{l}</li>
                                  ))}
                                </ul>
                                <Link href={`/works/${c.id}/${m.slug}`} className={styles.progLink}>
                                  {mi < FREE_MODULES_PER_COURSE
                                    ? "Essayer gratuitement, sans compte"
                                    : "Ouvrir ce module"}
                                </Link>
                              </div>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
