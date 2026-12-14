import Link from "next/link";
import { notFound } from "next/navigation";
import { COURSES, getCourse } from "@/lib/data/modules";
import { Icon } from "@/components/Lesson/icons";
import { CourseEnd } from "@/components/Lesson/lesson";
import ModuleCard from "./ModuleCard";
import CourseProgress from "./CourseProgress";
import styles from "./page.module.css";

export function generateStaticParams() {
  return Object.keys(COURSES).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course) return {};

  return {
    title: `Apprendre ${course.software} : cours en ligne pour débutants`,
    description: `${course.intro} Leçons illustrées, quiz et exercices corrigés avec Maucode.`,
    alternates: { canonical: `/works/${slug}` },
  };
}

export default async function CoursePage({ params }) {
  const { slug } = await params;
  const course = getCourse(slug);
  if (!course) notFound();

  const moduleSlugs = course.modules.map((m) => m.slug);

  return (
    <main className={styles.page} data-theme="ink" style={{ "--course": course.accent }}>
      <section className={styles.hero} data-shape="0" data-side="1">
        <div className={styles.heroInner}>
          <Link href="/works" className={styles.back}>
            ← Toutes les formations
          </Link>
          <p className="eyebrow">
            <Icon name={course.icon} /> {course.software}
          </p>
          <h1 className={`display ${styles.heroTitle}`}>{course.title}</h1>
          <p className={styles.heroLead}>{course.intro}</p>
          <CourseProgress courseSlug={slug} moduleSlugs={moduleSlugs} />
        </div>
      </section>

      <section className={styles.map} data-shape="3" data-side="1" aria-labelledby="carte-titre">
        <div className={styles.mapInner}>
          <p className="eyebrow">La carte</p>
          <h2 id="carte-titre" className={`display ${styles.levelsTitle}`}>
            {course.modules.length} niveaux, {course.modules.length} boss.
          </h2>
          <ol className={styles.levels}>
            {course.modules.map((m, i) => (
              <li key={m.slug}>
                <ModuleCard courseSlug={slug} moduleSlugs={moduleSlugs} index={i} module={m} />
              </li>
            ))}
          </ol>

          <CourseEnd course={slug} courseTitle={course.software} moduleSlugs={moduleSlugs} spaced />
        </div>
      </section>
    </main>
  );
}
