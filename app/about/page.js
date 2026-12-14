import { FiMonitor, FiCalendar, FiCode } from "react-icons/fi";
import ContactForm from "@/components/ContactForm/contactform";
import { whatsappLink, WHATSAPP_GENERAL_MESSAGE } from "@/lib/config";
import styles from "./page.module.css";

export const metadata = {
  title: "À propos",
  description:
    "MauCodeWeb forme aux bases d'Office (Word, Excel, PowerPoint) et crée des sites web à Abidjan. Cours en ligne, horaires fixés avec vous.",
  alternates: { canonical: "/about" },
};

const infos = [
  {
    icon: FiMonitor,
    title: "Des cours 100 % en ligne",
    text: "Vous suivez les formations Office depuis chez vous, avec un formateur en direct. Il suffit d'une connexion internet et d'un ordinateur.",
  },
  {
    icon: FiCalendar,
    title: "Un emploi du temps créé avec vous",
    text: "Nous ne vous imposons pas de calendrier. Les jours et les horaires des séances sont fixés ensemble, selon votre disponibilité.",
  },
  {
    icon: FiCode,
    title: "Site web : parlons-en d'abord",
    text: "Chaque site est différent. Pour un projet de création de site web, contactez-nous : nous échangeons sur vos besoins avant de commencer.",
  },
];

const pad = (n) => String(n + 1).padStart(2, "0");

export default function About() {
  return (
    <main className={styles.main}>
      <section className={styles.hero} data-theme="paper" data-shape="0" data-side="1">
        <div className={styles.heroInner}>
          <p className="eyebrow">À propos · Maucode</p>
          <h1 className={`display ${styles.heroTitle}`}>
            Apprendre à votre rythme. <em>Créer à votre image.</em>
          </h1>
          <p className={styles.heroText}>
            MauCode forme aux bases d&apos;Office et réalise des sites web, avec une équipe qui reste à votre écoute.
          </p>
        </div>
      </section>

      <section className={styles.how} data-theme="ink" data-shape="1" data-side="-1" aria-labelledby="how-titre">
        <div className={styles.howInner}>
          <p className="eyebrow">01 · Fonctionnement</p>
          <h2 id="how-titre" className={`display ${styles.h2}`}>
            Comment ça se passe <em>chez Maucode.</em>
          </h2>

          <ul className={styles.infos}>
            {infos.map((info, i) => {
              const Icon = info.icon;
              return (
                <li key={info.title}>
                  <span className={styles.num}>{pad(i)}</span>
                  <div>
                    <h3>
                      <Icon aria-hidden="true" /> {info.title}
                    </h3>
                    <p>{info.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className={styles.invite} data-theme="paper" data-shape="4" data-side="1" aria-labelledby="invite-titre">
        <div className={styles.inviteInner}>
          <p className="eyebrow">02 · Contact</p>
          <h2 id="invite-titre" className={`display ${styles.mega}`}>
            Parlez-nous <em>de votre besoin.</em>
          </h2>
          <p className={styles.heroText}>
            Une formation à organiser ou un site à créer ? Remplissez le petit formulaire : votre demande part sur
            WhatsApp vers l&apos;équipe Maucode.
          </p>
          <div className={styles.actions}>
            <ContactForm label="Ouvrir le formulaire" variant="primary" />
            <a
              href={whatsappLink(WHATSAPP_GENERAL_MESSAGE)}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.btnLine}
            >
              Écrire sur WhatsApp
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
