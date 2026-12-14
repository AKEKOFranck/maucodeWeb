import data from "@/lib/data/works.json";
import { getCourse } from "@/lib/data/modules";
import { isPaidCourse } from "@/lib/paymentConfig";
import CoursesRail from "./CoursesRail";
import InviteBox from "./InviteBox";
import styles from "./page.module.css";

export const metadata = {
  title: "Formations : Word, Excel, PowerPoint et programmation pour débutants",
  description: data.program.description,
  alternates: { canonical: "/works" },
};

export default function Works() {
  /* Données légères envoyées au composant client (pas tout le contenu des cours).
     Un cours listé dans works.json mais absent de modules.js est ignoré, au lieu de planter la page. */
  const courses = data.courses
    .map((c) => {
      const detail = getCourse(c.id);
      if (!detail) return null;
      return {
        id: c.id,
        software: c.software,
        title: c.title,
        pitch: c.pitch,
        level: c.level,
        duration: c.duration,
        format: c.format,
        outcomes: c.outcomes,
        color: c.accentColor,
        free: !isPaidCourse(c.id),
        icon: detail.icon ?? null,
        modules: detail.modules.map((m) => ({
          slug: m.slug,
          title: m.title,
          intro: m.intro,
          lessons: m.chapters.map((ch) => ch.title),
        })),
      };
    })
    .filter(Boolean);

  return (
    <main className={styles.main}>
      <section className={styles.hero} data-theme="paper" data-shape="0" data-side="1">
        <div className={styles.heroInner}>
          <p className="eyebrow">Académie Maucode</p>
          <h1 className={`display ${styles.heroTitle}`}>{data.program.tagline}</h1>
          <p className={styles.heroText}>{data.program.description}</p>
          <ul className={styles.tags}>
            <li>{courses.length} parcours</li>
            <li>1er module gratuit, sans compte</li>
            <li>Word avancé : 100 % gratuit</li>
          </ul>
        </div>
      </section>

      <CoursesRail courses={courses} />

      <InviteBox />
    </main>
  );
}