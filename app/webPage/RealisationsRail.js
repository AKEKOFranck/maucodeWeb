import { FiArrowUpRight } from "react-icons/fi";
import styles from "./RealisationsRail.module.css";

/* Réalisations : une liste éditoriale. Chaque ligne ouvre le site dans un nouvel onglet. */
export default function RealisationsRail({ items }) {
  return (
    <ul className={styles.list}>
      {items.map((it, i) => (
        <li key={it.id}>
          <a
            href={it.url}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.row}
            aria-label={`${it.name} : ${it.category}. Ouvre le site dans un nouvel onglet`}
          >
            <span className={styles.num}>{String(i + 1).padStart(2, "0")}</span>
            <span className={styles.main}>
              <span className={`display ${styles.name}`}>{it.name}</span>
              <span className={styles.desc}>{it.description}</span>
            </span>
            <span className={styles.meta}>{it.category}</span>
            <span className={styles.swatch} style={{ "--from": it.from, "--to": it.to }} aria-hidden="true">
              {it.emoji}
            </span>
            <FiArrowUpRight className={styles.arrow} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
