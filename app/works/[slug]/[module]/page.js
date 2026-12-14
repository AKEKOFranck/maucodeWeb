import Link from "next/link";
import { notFound } from "next/navigation";
import { COURSES, getCourse, getModule } from "@/lib/data/modules";
import { publicModule } from "@/lib/quizServer";
import { isPaidModule } from "@/lib/paymentConfig";
import ModuleGate from "./ModuleGate";
import styles from "../page.module.css";

export function generateStaticParams() {
  return Object.entries(COURSES).flatMap(([slug, c]) =>
    c.modules.map((m) => ({ slug, module: m.slug }))
  );
}

export async function generateMetadata({ params }) {
  const { slug, module: moduleSlug } = await params;
  const course = getCourse(slug);
  const mod = getModule(slug, moduleSlug);
  if (!course || !mod) return {};

  return {
    title: `${mod.title} : ${course.software} pour débutants`,
    description: mod.intro,
    alternates: { canonical: `/works/${slug}/${moduleSlug}` },
  };
}

export default async function ModulePage({ params }) {
  const { slug, module: moduleSlug } = await params;
  const course = getCourse(slug);
  const mod = getModule(slug, moduleSlug);
  if (!course || !mod) notFound();

  const idx = course.modules.findIndex((m) => m.slug === moduleSlug);
  const pick = (m) => (m ? { slug: m.slug, title: m.title } : null);

  /* Module payant : le contenu (leçons, quiz) n'est JAMAIS mis dans le HTML.
     Il est chargé par le navigateur via /api/module, après vérification du paiement. */
  const paid = isPaidModule(slug, idx);

  return (
    <main className={styles.page} data-theme="ink" style={{ "--course": course.accent }}>
      <Link href={`/works/${slug}`} className={styles.leave}>
        ← Quitter le niveau · {course.software}
      </Link>
      <h1 className="sr-only">
        {course.software}, niveau {idx + 1} : {mod.title}
      </h1>

      <ModuleGate
        paid={paid}
        moduleSlug={moduleSlug}
        courseSlug={slug}
        courseTitle={course.software}
        moduleSlugs={course.modules.map((m) => m.slug)}
        index={idx}
        module={paid ? null : publicModule(mod)}
        prev={pick(course.modules[idx - 1])}
        next={pick(course.modules[idx + 1])}
      />
    </main>
  );
}