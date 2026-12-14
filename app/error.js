"use client";

import { useEffect } from "react";
import Link from "next/link";
import styles from "./not-found.module.css";

/* Page affichée si une page plante pendant l'utilisation.
   Le message technique n'est JAMAIS montré au visiteur (il peut révéler des détails internes) :
   on affiche seulement un code de référence, que tu retrouves dans les journaux Vercel. */
export default function ErrorPage({ error, reset }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className={styles.main} data-theme="ink">
      <section className={styles.hero} data-shape="3" data-side="1" aria-labelledby="err-title">
        <div className={styles.inner}>
          <p className="eyebrow">Erreur inattendue{error?.digest ? ` · référence ${error.digest}` : ""}</p>
          <h1 id="err-title" className={`display ${styles.title}`}>
            Pause <em>technique.</em>
          </h1>
          <p className={styles.text}>
            Un problème est survenu de notre côté. Réessaie dans un instant, ou retourne à l&apos;accueil.
          </p>

          <div className={styles.actions}>
            <button type="button" className={styles.btnPrimary} onClick={() => reset()}>
              Réessayer
            </button>
            <Link href="/" className={styles.btnGlass}>
              Retour à l&apos;accueil
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
