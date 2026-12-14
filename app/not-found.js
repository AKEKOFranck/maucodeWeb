import Link from "next/link";
import styles from "./not-found.module.css";

export const metadata = {
  title: "Page introuvable",
};

export default function NotFound() {
  return (
    <main className={styles.main} data-theme="ink">
      <section className={styles.hero} data-shape="1" data-side="1" aria-labelledby="nf-title">
        <div className={styles.inner}>
          <p className="eyebrow">Erreur 404 · Page introuvable</p>
          <h1 id="nf-title" className={`display ${styles.title}`}>
            Game <em>over.</em>
          </h1>
          <p className={styles.text}>
            Cette page a quitté la partie. Retourne à l&apos;accueil pour reprendre là où tu t&apos;es arrêté.
          </p>

          <div className={styles.actions}>
            <Link href="/" className={styles.btnPrimary}>
              Retour à l&apos;accueil <span aria-hidden="true">→</span>
            </Link>
            <Link href="/works" className={styles.btnGlass}>
              Voir les formations
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
