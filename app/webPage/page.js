import {
  FiGlobe,
  FiShoppingBag,
  FiCheck,
  FiX,
  FiMessageSquare,
  FiFileText,
  FiCreditCard,
  FiLayout,
} from "react-icons/fi";

import ContactForm, { BESOIN_SITE } from "@/components/ContactForm/contactform";
import RealisationsRail from "./RealisationsRail";
import styles from "./page.module.css";

/* Référencement : titre et description propres à cette page */
export const metadata = {
  title: "Création de site web à Abidjan",
  description:
    "Création de sites vitrines et de boutiques en ligne à Abidjan : clairs, rapides, faciles à gérer, avec mise en ligne et accompagnement.",
  alternates: { canonical: "/webPage" },
};

/* =====================================================
   DONNÉES
===================================================== */

const hero = {
  title: "Un site simple, sans complexité inutile.",
  description:
    "Nous concevons des sites vitrines et des boutiques en ligne clairs, rapides, et pensés pour rester faciles à gérer au quotidien. Uniquement ce dont votre activité a vraiment besoin.",
};

/* tint : couleur de la carte, en "R, G, B" */
const offers = [
  {
    id: "vitrine",
    tint: "0, 128, 255",
    icon: FiGlobe,
    title: "Site vitrine",
    subtitle: "Présenter votre activité et être contacté facilement",
    description:
      "Idéal pour présenter votre activité, vos services et vos coordonnées. Vos visiteurs peuvent vous contacter directement pour réserver un rendez-vous ou une prestation.",
    reservation:
      "La réservation se fait via un bouton ou un formulaire qui envoie la demande directement par email : vous recevez toutes les informations sans rien à configurer.",
    included: [
      "Présentation claire de votre activité",
      "Bouton ou formulaire de réservation par email",
      "Design adapté à votre image, responsive mobile",
    ],
    notIncluded: ["Création de compte client", "Paiement en ligne intégré"],
  },
  {
    id: "ecommerce",
    tint: "124, 58, 237",
    icon: FiShoppingBag,
    title: "Boutique e-commerce",
    subtitle: "Présenter vos produits et centraliser les commandes",
    description:
      "Vos produits sont présentés dans un catalogue clair. Le client parcourt, choisit, et envoie sa demande de réservation ou de commande.",
    reservation:
      "Toutes les informations de la commande (produits, quantités, coordonnées du client) vous parviennent par email. Vous échangez ensuite avec le client pour confirmer et organiser le paiement.",
    included: [
      "Catalogue produits facile à mettre à jour",
      "Réservation et commande envoyées par email",
      "Toutes les infos client centralisées au même endroit",
    ],
    notIncluded: [
      "Création de compte / authentification client",
      "Suivi de commande en ligne (statut, historique)",
      "Paiement en ligne libre intégré au site",
    ],
  },
];

const steps = [
  {
    icon: FiMessageSquare,
    title: "Entretien",
    description:
      "On échange sur votre activité, vos besoins et ce que le site doit permettre à vos visiteurs de faire.",
  },
  {
    icon: FiFileText,
    title: "Contrat",
    description:
      "Un contrat de création de site web (ou de prestation de service) est soumis, précisant le périmètre, les délais et le tarif.",
  },
  {
    icon: FiCreditCard,
    title: "Acompte",
    description:
      "Une fois le contrat conclu des deux côtés, un acompte est versé pour lancer officiellement le projet.",
  },
  {
    icon: FiLayout,
    title: "Conception",
    description:
      "Le travail démarre : design, contenu, puis mise en ligne, avec des points d'étape réguliers.",
  },
];

/* from/to : couleurs de la tuile et de la lueur de fond. emoji : visuel de la tuile. */
const realisations = [
  {
    id: 1,
    name: "FoodTruck",
    url: "https://foodtruck-lac.vercel.app/",
    category: "Vitrine + commande",
    description:
      "Un food truck à Abidjan qui présente son menu et reçoit ses commandes directement, sans complexité côté client.",
    emoji: "🚚",
    from: "#ca8a04",
    to: "#f2c94c",
  },
  {
    id: 2,
    name: "ONG Ensemble",
    url: "https://ong-ensemble.vercel.app/",
    category: "Site vitrine",
    description:
      "Une association qui présente sa mission, ses actions et son impact, avec un contact direct.",
    emoji: "🤝",
    from: "#d9731e",
    to: "#f0a24b",
  },
  {
    id: 3,
    name: "Roba Shop",
    url: "https://roba-shop.vercel.app/",
    category: "Boutique en ligne",
    description:
      "Une parfumerie basée à Abidjan qui présente son catalogue de fragrances et centralise les demandes clients.",
    emoji: "🛍️",
    from: "#1fa3ec",
    to: "#6d7dff",
  },
  {
    id: 4,
    name: "All For Beauty",
    url: "https://all-for-beauty.vercel.app/",
    category: "Boutique en ligne",
    description:
      "Une boutique de cosmétiques qui met en avant sa gamme de produits et ses points de contact.",
    emoji: "💄",
    from: "#e0559b",
    to: "#f08bb8",
  },
];

/* =====================================================
   SECTIONS : chaque <section data-shape> donne sa forme à la sculpture 3D
   0 sphère · 1 nœud · 2 cube · 3 hélice · 4 anneau
===================================================== */

const pad = (n) => String(n + 1).padStart(2, "0");

function HeroSection() {
  return (
    <section className={styles.hero} data-theme="paper" data-shape="2" data-side="1">
      <div className={styles.heroInner}>
        <p className="eyebrow">Studio web · Abidjan</p>
        <h1 className={`display ${styles.heroTitle}`}>{hero.title}</h1>
        <p className={styles.heroText}>{hero.description}</p>
        <div className={styles.heroActions}>
          <ContactForm label="Demander mon site" variant="primary" defaultBesoin={BESOIN_SITE} />
          <a href="#realisations" className={styles.btnLine}>
            Voir les réalisations
          </a>
        </div>
      </div>
    </section>
  );
}

function OffersSection() {
  return (
    <section className={styles.offers} data-theme="ink" data-shape="1" data-side="-1" aria-labelledby="offres-titre">
      <div className={styles.offersInner}>
        <p className="eyebrow">01 · Formules</p>
        <h2 id="offres-titre" className={`display ${styles.h2}`}>
          Deux formules. <em>Rien de superflu.</em>
        </h2>
        <p className={styles.lead}>
          Deux formats simples, adaptés à ce dont votre activité a vraiment besoin aujourd&apos;hui.
        </p>

        {offers.map((offer, i) => {
          const Icon = offer.icon;
          return (
            <article key={offer.id} className={styles.offer}>
              <header className={styles.offerHead}>
                <span className={styles.num}>{pad(i)}</span>
                <h3 className={`display ${styles.offerTitle}`}>{offer.title}</h3>
                <Icon className={styles.offerIcon} aria-hidden="true" />
              </header>
              <p className={styles.offerSub}>{offer.subtitle}</p>
              <p className={styles.offerText}>{offer.description}</p>
              <p className={styles.offerText}>
                <strong>Comment ça se passe :</strong> {offer.reservation}
              </p>

              <div className={styles.lists}>
                <div>
                  <h4 className={styles.listLabel}>Inclus</h4>
                  <ul className={styles.list}>
                    {offer.included.map((item) => (
                      <li key={item}>
                        <FiCheck className={styles.iconYes} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className={styles.listLabel}>Non inclus</h4>
                  <ul className={`${styles.list} ${styles.listMuted}`}>
                    {offer.notIncluded.map((item) => (
                      <li key={item}>
                        <FiX className={styles.iconNo} aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function ProcessSection() {
  return (
    <section className={styles.process} data-theme="paper" data-shape="3" data-side="1" aria-labelledby="process-titre">
      <div className={styles.processInner}>
        <p className="eyebrow">02 · Déroulé</p>
        <h2 id="process-titre" className={`display ${styles.h2}`}>
          Un projet, <em>quatre étapes.</em>
        </h2>
        <p className={styles.lead}>Un cadre clair dès le départ, pour vous comme pour nous.</p>

        {/* Liste numérotée : ici l'ordre compte vraiment (entretien, contrat, acompte, conception) */}
        <ol className={styles.steps}>
          {steps.map((step, i) => {
            const Icon = step.icon;
            return (
              <li key={step.title}>
                <span className={styles.stepNum}>
                  <span className="sr-only">Étape </span>
                  {pad(i)}
                </span>
                <div>
                  <h3>
                    <Icon aria-hidden="true" /> {step.title}
                  </h3>
                  <p>{step.description}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

function RealisationsSection() {
  return (
    <section id="realisations" className={styles.work} data-theme="ink" data-shape="0" data-side="1" aria-labelledby="real-titre">
      <div className={styles.workInner}>
        <p className="eyebrow">03 · Réalisations</p>
        <h2 id="real-titre" className={`display ${styles.h2}`}>
          Des sites livrés, <em>à visiter.</em>
        </h2>
        <RealisationsRail items={realisations} />
      </div>
    </section>
  );
}

function ContactCta() {
  return (
    <section className={styles.cta} data-theme="paper" data-shape="4" data-side="1" aria-labelledby="cta-titre">
      <div className={styles.ctaInner}>
        <p className="eyebrow">04 · Votre projet</p>
        <h2 id="cta-titre" className={`display ${styles.mega}`}>
          Discutons de <em>votre site.</em>
        </h2>
        <p className={styles.lead}>
          Un premier échange suffit pour cerner votre besoin. Remplissez le petit formulaire : votre demande part sur
          WhatsApp vers l&apos;équipe Maucode.
        </p>
        <div className={styles.heroActions}>
          <ContactForm label="Écrire à Maucode" variant="primary" defaultBesoin={BESOIN_SITE} />
        </div>
      </div>
    </section>
  );
}

/* =====================================================
   PAGE
===================================================== */

export default function WebPage() {
  return (
    <main className={styles.page}>
      <HeroSection />
      <OffersSection />
      <ProcessSection />
      <RealisationsSection />
      <ContactCta />
    </main>
  );
}
