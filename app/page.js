"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FiBookOpen,
  FiMonitor,
  FiGrid,
  FiAward,
  FiMessageCircle,
  FiLayers,
  FiTarget,
  FiCode,
} from "react-icons/fi";
import styles from "./page.module.css";

import ContactForm, {
  BESOIN_SITE,
  BESOIN_FORMATION,
} from "@/components/ContactForm/contactform";
import { useAuth } from "@/components/AuthProvider/AuthProvider";
import { whatsappLink, WHATSAPP_SITE_MESSAGE } from "@/lib/config";

/* =====================================================
   LES IMAGES DES TUILES DU HUB
   Mets tes fichiers directement dans /public, puis change
   les noms ci-dessous. Mets null pour garder le simple dégradé.
   Format conseillé : portrait 4:5 (environ 600 x 750 px).
===================================================== */
const TILE_IMAGES = {
  academie: "/tuile-academie.png",
  studio: "/tuile-studio.png",
  bibliotheque: "/tuile-bibliotheque.png",
  compte: "/tuile-compte.png",
  support: "/tuile-support.png",
};

/* =====================================================
   LES RÉALISATIONS
   Pour ajouter un site : copie un bloc dans la liste.
   kind  : "client" (projet client) ou "concept" (concept fictif)
   image : "/realisations/nom.png" (fichier dans /public/realisations)
           pour afficher une vraie capture d'écran, sinon null.
===================================================== */
const SITES = [
  {
    name: "Roba Shop",
    category: "E-commerce",
    kind: "client",
    text: "Boutique en ligne avec panier et commande simple.",
    url: "https://roba-shop.vercel.app/",
    emoji: "🛍️",
    from: "#1fa3ec",
    to: "#6d7dff",
    image: null,
  },
  {
    name: "All For Beauty",
    category: "Beauté",
    kind: "client",
    text: "Site d'un institut de beauté, élégant et rassurant.",
    url: "https://all-for-beauty.vercel.app/",
    emoji: "💄",
    from: "#e0559b",
    to: "#f08bb8",
    image: null,
  },
  {
    name: "Chemoa Hôtel",
    category: "Hôtel",
    kind: "client",
    text: "Présentation des chambres et prise de contact rapide.",
    url: "https://chemoa-hotel.vercel.app/",
    emoji: "🏨",
    from: "#0f766e",
    to: "#2fb5a8",
    image: null,
  },
  {
    name: "ONG Ensemble",
    category: "Association",
    kind: "client",
    text: "Site d'une ONG : missions, actions et appel au soutien.",
    url: "https://ong-ensemble.vercel.app/",
    emoji: "🤝",
    from: "#d9731e",
    to: "#f0a24b",
    image: null,
  },
  {
    name: "EM2 Rénov",
    category: "Bâtiment",
    kind: "client",
    text: "Vitrine d'une entreprise de rénovation et de ses chantiers.",
    url: "https://em-2-renov.vercel.app/",
    emoji: "🏗️",
    from: "#334155",
    to: "#64748b",
    image: null,
  },
  {
    name: "Coffee Shop",
    category: "Restaurant",
    kind: "concept",
    text: "Concept de café chaleureux avec carte et ambiance.",
    url: "https://coffee-shop-nine-ecru.vercel.app/",
    emoji: "☕",
    from: "#7c4a2d",
    to: "#b5784f",
    image: null,
  },
  {
    name: "Hair We",
    category: "Beauté",
    kind: "concept",
    text: "Concept de salon de coiffure moderne.",
    url: "https://hair-we.vercel.app/",
    emoji: "✂️",
    from: "#7c3aed",
    to: "#b18cf5",
    image: null,
  },
  {
    name: "Web Dress",
    category: "E-commerce",
    kind: "concept",
    text: "Concept de boutique de mode en ligne.",
    url: "https://web-dress.vercel.app/",
    emoji: "👗",
    from: "#be185d",
    to: "#f472b6",
    image: null,
  },
  {
    name: "Resto Web",
    category: "Restaurant",
    kind: "concept",
    text: "Concept de restaurant avec menu et réservation.",
    url: "https://resto-web-two.vercel.app/",
    emoji: "🍽️",
    from: "#b91c1c",
    to: "#ef6b5b",
    image: null,
  },
  {
    name: "FoodTruck",
    category: "Restaurant",
    kind: "concept",
    text: "Concept de food truck : menu, lieux et commande.",
    url: "https://foodtruck-lac.vercel.app/",
    emoji: "🚚",
    from: "#ca8a04",
    to: "#f2c94c",
    image: null,
  },
];

const KINDS = [
  { id: "all", label: "Tous les sites" },
  { id: "client", label: "Projets clients" },
  { id: "concept", label: "Concepts fictifs" },
];

const COUNT_CLIENTS = SITES.filter((s) => s.kind === "client").length;
const COUNT_CONCEPTS = SITES.filter((s) => s.kind === "concept").length;

const PILLARS = [
  {
    icon: FiLayers,
    title: "Des bases solides",
    text: "Word, Excel, PowerPoint : on apprend ce qui sert vraiment au bureau, pas à pas.",
  },
  {
    icon: FiTarget,
    title: "Du concret",
    text: "Chaque notion s'applique tout de suite à un cas réel de travail.",
  },
  {
    icon: FiCode,
    title: "Du digital sur mesure",
    text: "Nous concevons aussi des sites web propres, rapides et faits pour votre activité.",
  },
];

/* =====================================================
   LES TUILES DU HUB
   Chaque tuile = une grande section du site.
   Pour en ajouter une : copie un bloc dans la liste.
   - image    : image de la tuile (voir TILE_IMAGES plus haut)
   - href     : lien de la tuile (interne, ancre #... ou externe)
   - external : true pour ouvrir dans un nouvel onglet
   - from/to  : couleurs de la tuile ET de la lueur de fond
   - secondary: { type: "contact" | "link", ... } (bouton en plus, optionnel)
===================================================== */
function buildTiles(user) {
  return [
    {
      id: "academie",
      name: "Académie Office",
      meta: "Word, Excel, PowerPoint",
      icon: FiBookOpen,
      image: TILE_IMAGES.academie,
      from: "#1fa3ec",
      to: "#6d7dff",
      text: "Word, Excel et PowerPoint, pas à pas. Le premier module de chaque cours est gratuit, sans compte.",
      href: "/works",
      cta: "Commencer une formation",
    },
    {
      id: "studio",
      name: "Studio web",
      meta: "Création de site",
      icon: FiMonitor,
      image: TILE_IMAGES.studio,
      from: "#7c3aed",
      to: "#3b82f6",
      text: "Un site vitrine propre, rapide et pensé pour le mobile, mis en ligne avec accompagnement.",
      href: "/webPage",
      cta: "Découvrir le studio",
      secondary: {
        type: "contact",
        label: "Demander un site",
        besoin: BESOIN_SITE,
      },
    },
    {
      id: "bibliotheque",
      name: "Bibliothèque",
      meta: `${SITES.length} sites réalisés`,
      icon: FiGrid,
      image: TILE_IMAGES.bibliotheque,
      from: "#0f766e",
      to: "#2fb5a8",
      text: "Des projets livrés à de vrais clients et des concepts créés pour montrer ce dont nous sommes capables.",
      href: "#realisations",
      cta: "Voir les réalisations",
    },
    user
      ? {
          id: "compte",
          name: "Ma progression",
          meta: "Mes cours et attestations",
          icon: FiAward,
          image: TILE_IMAGES.compte,
          from: "#d9731e",
          to: "#f0a24b",
          text: "Retrouve tes cours là où tu les as laissés, et tes attestations une fois les cours terminés.",
          href: "/works",
          cta: "Reprendre ma formation",
        }
      : {
          id: "compte",
          name: "Mes trophées",
          meta: "Compte gratuit",
          icon: FiAward,
          image: TILE_IMAGES.compte,
          from: "#d9731e",
          to: "#f0a24b",
          text: "Crée ton compte gratuit avec Google pour sauvegarder ta progression et décrocher tes attestations.",
          href: "/login?next=%2Fworks",
          cta: "Créer mon compte",
        },
    {
      id: "support",
      name: "Support",
      meta: "Réponse sur WhatsApp",
      icon: FiMessageCircle,
      image: TILE_IMAGES.support,
      from: "#128c4a",
      to: "#25d366",
      text: "Dites-nous ce que vous voulez apprendre ou créer. Nous vous répondons sur WhatsApp.",
      href: whatsappLink(WHATSAPP_SITE_MESSAGE),
      external: true,
      cta: "Écrire sur WhatsApp",
      secondary: {
        type: "contact",
        label: "Ouvrir le formulaire",
        besoin: BESOIN_FORMATION,
      },
    },
  ];
}

/* =====================================================
   PETITS COMPOSANTS
===================================================== */

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Chiffre qui monte jusqu'à sa valeur */
function CountUp({ to }) {
  const ref = useRef(null);
  const [n, setN] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (!("IntersectionObserver" in window) || prefersReducedMotion()) {
      setN(to);
      return;
    }

    let frame;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const duration = 1400;
        const tick = (now) => {
          const p = Math.min((now - start) / duration, 1);
          setN(Math.round(to * (1 - Math.pow(1 - p, 4))));
          if (p < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [to]);

  return <span ref={ref}>{n}</span>;
}

/* Écran d'ouverture : ne se rejoue pas quand on revient sur l'accueil dans le site */
let splashPlayed = false;

const pad = (n) => String(n + 1).padStart(2, "0");

/* =====================================================
   PAGE D'ACCUEIL : 5 CHAPITRES
   Chaque <section data-shape> donne sa forme à la sculpture 3D (World3D).
   0 sphère · 1 nœud · 2 cube · 3 hélice · 4 anneau
===================================================== */
export default function Home() {
  const { user } = useAuth();

  const [showSplash, setShowSplash] = useState(!splashPlayed);
  const [base] = useState(showSplash ? "2s" : "0.15s");
  const [kind, setKind] = useState("all");
  const [open, setOpen] = useState(0);

  const tiles = buildTiles(user);

  useEffect(() => {
    if (!showSplash) return;
    splashPlayed = true;

    const duration = prefersReducedMotion() ? 450 : 2600;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      setShowSplash(false);
      document.body.style.overflow = "";
    }, duration);

    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, [showSplash]);

  const visibleSites = SITES.filter((s) => kind === "all" || s.kind === kind);

  return (
    <main className={styles.main}>
      {/* ---------- Écran d'ouverture ---------- */}
      {showSplash && (
        <div className={styles.splash} aria-hidden="true">
          <div className={styles.splashInner}>
            <div className={styles.splashLogo}>
              <span className={styles.splashRing} />
              <Image src="/LogoMC.png" alt="" width={84} height={84} priority />
            </div>
            <p className={styles.splashName}>
              {"Maucode".split("").map((c, i) => (
                <span key={i} style={{ "--k": i }}>
                  {c}
                </span>
              ))}
            </p>
            <p className={styles.splashTag}>Formation &amp; sites web</p>
            <div className={styles.splashBar}>
              <span />
            </div>
          </div>
        </div>
      )}

      {/* ---------- 01 · Titre ---------- */}
      <section className={styles.hero} data-theme="paper" data-shape="0" data-side="1" style={{ "--base": base }}>
        <div className={styles.heroInner}>
          <p className="eyebrow">Maucode · Formation &amp; sites web</p>
          <h1 className={`display ${styles.heroTitle}`}>
            <span className={styles.line}>
              <span style={{ "--l": 0 }}>Maîtrisez</span>
            </span>
            <span className={styles.line}>
              <span style={{ "--l": 1 }}>Office.</span>
            </span>
            <span className={styles.line}>
              <span style={{ "--l": 2 }}>
                Lancez <em>votre site.</em>
              </span>
            </span>
          </h1>
          <div className={styles.heroFoot}>
            <p className={styles.heroText}>Des cours qui se jouent comme un jeu, et des sites web qui donnent envie de cliquer.</p>
            <div className={styles.heroActions}>
              <Link href="/works" className={styles.btnDark}>
                Commencer gratuitement <span aria-hidden="true">→</span>
              </Link>
              <Link href="/webPage" className={styles.btnLine}>
                Voir le studio
              </Link>
            </div>
          </div>
        </div>
        <p className={styles.scrollHint} aria-hidden="true">
          Défiler ↓
        </p>
      </section>

      {/* ---------- 02 · Les cinq portes ---------- */}
      <section className={styles.doors} data-theme="ink" data-shape="1" data-side="-1" aria-labelledby="doors-title">
        <div className={styles.doorsInner}>
          <p className="eyebrow">01 · Par où commencer</p>
          <h2 id="doors-title" className={`display ${styles.h2}`}>
            Cinq portes. <em>Une seule plateforme.</em>
          </h2>

          <ul className={styles.index}>
            {tiles.map((t, i) => {
              const isOpen = open === i;
              const Tag = t.external ? "a" : Link;
              const extra = t.external ? { target: "_blank", rel: "noopener noreferrer" } : {};
              return (
                <li
                  key={t.id}
                  className={`${styles.row} ${isOpen ? styles.rowOpen : ""}`}
                  onMouseEnter={() => setOpen(i)}
                  onFocus={() => setOpen(i)}
                >
                  <Tag href={t.href} className={styles.rowHead} {...extra}>
                    <span className={styles.rowNum}>{pad(i)}</span>
                    <span className={`display ${styles.rowName}`}>{t.name}</span>
                    <span className={styles.rowMeta}>{t.meta}</span>
                    <span className={styles.rowArrow} aria-hidden="true">
                      ↗
                    </span>
                  </Tag>
                  <div className={styles.rowBody} aria-hidden={!isOpen}>
                    <div className={styles.rowBodyInner}>
                      <p>{t.text}</p>
                      {t.secondary?.type === "contact" && (
                        <ContactForm label={t.secondary.label} variant="dark" defaultBesoin={t.secondary.besoin} />
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* ---------- 03 · Pourquoi ---------- */}
      <section className={styles.why} data-theme="paper" data-shape="2" data-side="1" aria-labelledby="why-title">
        <div className={styles.whyInner}>
          <p className="eyebrow">02 · Pourquoi Maucode</p>
          <h2 id="why-title" className={`display ${styles.h2}`}>
            Apprendre simplement. <em>Construire en ligne.</em>
          </h2>

          <ol className={styles.pillars}>
            {PILLARS.map((p, i) => (
              <li key={p.title}>
                <span className={styles.pillarNum}>{pad(i)}</span>
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <ul className={styles.statList}>
            <li>
              <strong>
                <CountUp to={SITES.length} />
              </strong>
              <span>sites en ligne</span>
            </li>
            <li>
              <strong>
                <CountUp to={COUNT_CLIENTS} />
              </strong>
              <span>projets clients</span>
            </li>
            <li>
              <strong>
                <CountUp to={COUNT_CONCEPTS} />
              </strong>
              <span>concepts créés</span>
            </li>
          </ul>
        </div>
      </section>

      {/* ---------- 04 · Réalisations ---------- */}
      <section id="realisations" className={styles.work} data-theme="ink" data-shape="3" data-side="1" aria-labelledby="work-title">
        <div className={styles.workInner}>
          <p className="eyebrow">03 · Réalisations</p>
          <h2 id="work-title" className={`display ${styles.h2}`}>
            Des sites qui donnent <em>envie de cliquer.</em>
          </h2>

          <div className={styles.segment} role="tablist" aria-label="Type de site">
            {KINDS.map((k) => (
              <button
                key={k.id}
                type="button"
                role="tab"
                aria-selected={kind === k.id}
                className={`${styles.segBtn} ${kind === k.id ? styles.segActive : ""}`}
                onClick={() => setKind(k.id)}
              >
                {k.label}
              </button>
            ))}
          </div>

          <ul className={styles.projects}>
            {visibleSites.map((site, i) => (
              <li key={site.url}>
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.project}
                  aria-label={`${site.name} : voir le site`}
                >
                  <span className={styles.projNum}>{pad(i)}</span>
                  <span className={`display ${styles.projName}`}>{site.name}</span>
                  <span className={styles.projMeta}>
                    {site.kind === "client" ? "Client" : "Concept"} · {site.category}
                  </span>
                  <span className={styles.projSwatch} style={{ "--from": site.from, "--to": site.to }} aria-hidden="true" />
                  <span className={styles.projArrow} aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
          {visibleSites.length === 0 && <p className={styles.empty}>Aucun site dans cette sélection.</p>}
        </div>
      </section>

      {/* ---------- 05 · Action ---------- */}
      <section className={styles.final} data-theme="paper" data-shape="4" data-side="1" aria-labelledby="final-title">
        <div className={styles.finalInner}>
          <p className="eyebrow">04 · Votre tour</p>
          <h2 id="final-title" className={`display ${styles.mega}`}>
            Votre site, <em>le prochain.</em>
          </h2>

          <div className={styles.services}>
            <div>
              <h3>Formation Office</h3>
              <p>Word, Excel, PowerPoint pas à pas. Premier module gratuit, sans compte.</p>
              <Link href="/works" className={styles.textLink}>
                Voir les formations <span aria-hidden="true">→</span>
              </Link>
            </div>
            <div>
              <h3>Création de site web</h3>
              <p>Un site vitrine rapide, adapté au mobile, mis en ligne avec vous.</p>
              <Link href="/webPage" className={styles.textLink}>
                Découvrir le studio <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          <div className={styles.finalActions}>
            <ContactForm label="Demander un site" variant="primary" defaultBesoin={BESOIN_SITE} />
            <a href={whatsappLink(WHATSAPP_SITE_MESSAGE)} target="_blank" rel="noopener noreferrer" className={styles.btnLine}>
              Écrire sur WhatsApp
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
