"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiArrowLeft, FiArrowRight, FiHeart, FiLock, FiStar, FiZap } from "react-icons/fi";
import { Visual, Exercise } from "@/components/Lesson/lesson";
import { useAuth } from "@/components/AuthProvider/AuthProvider";
import { useProgress, stateOf, isUnlocked, minToPass } from "@/lib/progress";
import { FREE_MODULES_PER_COURSE } from "@/lib/config";
import AttestationPrompt from "@/components/AttestationPrompt/AttestationPrompt";
import { saveCourseInfo } from "@/lib/attestation";
import pg from "../page.module.css";
import s from "./Moduleflow.module.css";

/* =====================================================
   MODE COMBAT
   Un module = un niveau :
   - chaque chapitre est un ENNEMI : tu lis la technique, tu la lances, il est vaincu ;
   - le quiz est le BOSS : tu choisis tes coups, puis le serveur corrige ;
   - l'exercice est la MISSION BONUS ; le bilan est l'écran de victoire.
   La sculpture 3D (World3D) EST l'ennemi : elle change de forme à chaque chapitre,
   tremble à chaque coup (événement maucode:hit) et explose à la victoire (maucode:defeat).
   Les règles (compte, gratuité, verrouillage, correction du quiz par le serveur) sont inchangées.
===================================================== */

const ENEMIES = ["Le Brouillon", "Le Fouillis", "Le Blocage", "Le Doute", "Le Bug", "Le Chaos"];
const HEARTS = 3;

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const fire = (name) => typeof window !== "undefined" && window.dispatchEvent(new Event(name));

/* ---------- Le boss : le quiz ---------- */
function BossFight({ questions, onSubmit, minPass, hasNext, onContinue }) {
  const total = questions.length;
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState({});
  const [phase, setPhase] = useState("pick"); // pick | busy | reveal | done
  const [result, setResult] = useState(null);
  const [shown, setShown] = useState(0);
  const [hearts, setHearts] = useState(HEARTS);
  const [hp, setHp] = useState(total);
  const [error, setError] = useState("");
  const timers = useRef([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const allPicked = Object.keys(picked).length === total;

  const choose = (k) => {
    if (phase !== "pick") return;
    setPicked((p) => ({ ...p, [qi]: k }));
    if (qi < total - 1) {
      const t = setTimeout(() => setQi((n) => Math.min(n + 1, total - 1)), reduced() ? 0 : 380);
      timers.current.push(t);
    }
  };

  const play = (out) => {
    const gap = reduced() ? 0 : 650;
    setPhase("reveal");
    out.results.forEach((r, i) => {
      const t = setTimeout(() => {
        setShown(i + 1);
        if (r.correct) {
          fire("maucode:hit");
          setHp((h) => Math.max(0, h - 1));
        } else {
          setHearts((h) => Math.max(0, h - 1));
        }
        if (i === out.results.length - 1) {
          const end = setTimeout(() => {
            if (out.passed) fire("maucode:defeat");
            setPhase("done");
          }, gap);
          timers.current.push(end);
        }
      }, gap * (i + 1));
      timers.current.push(t);
    });
  };

  const submit = async () => {
    if (!allPicked || phase !== "pick") return;
    setPhase("busy");
    setError("");
    try {
      const out = await onSubmit(questions.map((_, i) => picked[i]));
      setResult(out);
      play(out);
    } catch (e) {
      setError(e.message || "La correction a échoué. Réessaie dans un instant.");
      setPhase("pick");
    }
  };

  const retry = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setQi(0);
    setPicked({});
    setPhase("pick");
    setResult(null);
    setShown(0);
    setHearts(HEARTS);
    setHp(total);
    setError("");
  };

  const q = questions[qi];
  const stars = result ? (result.score === result.total ? 3 : result.passed ? 2 : 0) : 0;

  return (
    <div className={s.boss}>
      <div className={s.bossHud}>
        <div className={s.bossName}>
          <span className={s.bossTag}>Boss</span> Le gardien du module
        </div>
        <div className={s.hpBar} role="img" aria-label={`Points de vie du boss : ${hp} sur ${total}`}>
          {Array.from({ length: total }).map((_, i) => (
            <span key={i} className={i < hp ? s.hpOn : s.hpOff} />
          ))}
        </div>
        <div className={s.hearts} role="img" aria-label={`Tes vies : ${hearts} sur ${HEARTS}`}>
          {Array.from({ length: HEARTS }).map((_, i) => (
            <FiHeart key={i} className={i < hearts ? s.heartOn : s.heartOff} aria-hidden="true" />
          ))}
        </div>
      </div>

      {(phase === "pick" || phase === "busy") && (
        <>
          <p className={s.qCount}>
            Attaque {qi + 1} / {total}
          </p>
          <h3 className={s.qText}>{q.q}</h3>
          <div className={s.moves}>
            {q.options.map((o, k) => (
              <button
                key={o}
                type="button"
                className={`${s.move} ${picked[qi] === k ? s.moveOn : ""}`}
                aria-pressed={picked[qi] === k}
                disabled={phase === "busy"}
                onClick={() => choose(k)}
              >
                <span className={s.moveKey}>{String.fromCharCode(65 + k)}</span>
                <span>{o}</span>
              </button>
            ))}
          </div>

          <div className={s.bossNav}>
            <button type="button" className={s.btnGhost} onClick={() => setQi((n) => Math.max(0, n - 1))} disabled={qi === 0 || phase === "busy"}>
              <FiArrowLeft aria-hidden="true" /> Question précédente
            </button>
            {qi < total - 1 && picked[qi] !== undefined && (
              <button type="button" className={s.btnGhost} onClick={() => setQi((n) => n + 1)} disabled={phase === "busy"}>
                Suivante <FiArrowRight aria-hidden="true" />
              </button>
            )}
            {allPicked && (
              <button type="button" className={s.btnFinal} onClick={submit} disabled={phase === "busy"} aria-busy={phase === "busy"}>
                <FiZap aria-hidden="true" /> {phase === "busy" ? "Le coup part…" : "Coup final !"}
              </button>
            )}
          </div>
          {error && (
            <p className={s.error} role="alert">
              {error}
            </p>
          )}
        </>
      )}

      {phase === "reveal" && (
        <p className={s.reveal} role="status" aria-live="polite">
          {shown === 0
            ? "Tes coups s'enchaînent…"
            : result.results[shown - 1].correct
            ? `Touché ! (${shown}/${total})`
            : `Raté, le boss riposte (${shown}/${total})`}
        </p>
      )}

      {phase === "done" && result && (
        <div className={s.verdict} role="status">
          <p className={result.passed ? s.win : s.lose}>
            {result.passed ? (result.score === result.total ? "Victoire parfaite !" : "Boss vaincu !") : "Le boss résiste…"}
          </p>
          <p className={s.score}>
            {result.score} / {result.total}
          </p>
          <div className={s.stars} aria-label={`${stars} étoile${stars > 1 ? "s" : ""} sur 3`}>
            {[0, 1, 2].map((i) => (
              <FiStar key={i} className={i < stars ? s.starOn : s.starOff} aria-hidden="true" />
            ))}
          </div>
          {!result.passed && (
            <p className={s.hint}>Il faut au moins {minPass} bonnes réponses. Relis la technique et retente ta chance.</p>
          )}

          <ol className={s.review}>
            {result.results.map((r, i) => (
              <li key={i} className={r.correct ? s.revOk : s.revKo}>
                <strong>
                  {i + 1}. {questions[i].q}
                </strong>
                <span>
                  {r.correct ? "Touché. " : "Raté. "}
                  {r.answer !== undefined && !r.correct ? `Bonne réponse : ${questions[i].options[r.answer]}. ` : ""}
                  {r.why}
                </span>
              </li>
            ))}
          </ol>

          <div className={s.actions}>
            {result.passed ? (
              <button type="button" className={s.btn} onClick={onContinue}>
                {hasNext ? "Continuer" : "Voir mon bilan"} <FiArrowRight aria-hidden="true" />
              </button>
            ) : (
              <button type="button" className={s.btn} onClick={retry}>
                Réaffronter le boss
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ModuleFlow({ courseSlug, courseTitle, moduleSlugs, index, module: mod, prev, next }) {
  const { user, loading: authLoading } = useAuth();
  const { progress, ready, submitQuiz } = useProgress();
  const [step, setStep] = useState(0);
  const [cleared, setCleared] = useState({});
  const [striking, setStriking] = useState(false);
  const shownStep = useRef(0);
  const strikeTimer = useRef(null);

  const modulesKey = moduleSlugs.join(",");
  useEffect(() => {
    saveCourseInfo(courseSlug, courseTitle, moduleSlugs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseSlug, courseTitle, modulesKey]);

  useEffect(() => () => clearTimeout(strikeTimer.current), []);

  const steps = [
    ...mod.chapters.map((c, i) => ({ id: `c${i}`, label: c.title, kind: "chapter", i })),
    { id: "quiz", label: "Le boss", kind: "quiz" },
    ...(mod.exercise ? [{ id: "exo", label: "Mission bonus", kind: "exercise" }] : []),
    { id: "end", label: "Bilan", kind: "end" },
  ];
  const last = steps.length - 1;
  const quizIndex = steps.findIndex((x) => x.id === "quiz");

  const go = useCallback((n) => setStep(Math.min(Math.max(n, 0), last)), [last]);

  useEffect(() => {
    if (shownStep.current === step) return;
    shownStep.current = step;
    const st = steps[step];
    if (!st) return;
    document.getElementById(`titre-${st.id}`)?.focus({ preventScroll: true });
    document.getElementById("lecon")?.scrollIntoView({ block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target;
      if (t instanceof HTMLElement) {
        if (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName)) return;
        if (t.closest("nav")) return;
      }
      if (e.key === "ArrowRight") go(step + 1);
      else if (e.key === "ArrowLeft") go(step - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, go]);

  if (!ready || authLoading) {
    return (
      <section className={pg.container}>
        <p className={s.loading}>Chargement du niveau…</p>
      </section>
    );
  }

  const isFree = index < FREE_MODULES_PER_COURSE;

  if (!user && !isFree) {
    const back = encodeURIComponent(`/works/${courseSlug}/${mod.slug}`);
    return (
      <section className={pg.container}>
        <div className={s.lockedBox} role="status">
          <FiLock className={s.lockIcon} aria-hidden="true" />
          <h2>Crée ton compte pour jouer ce niveau</h2>
          <p>
            C&apos;est gratuit et rapide avec Google. Ton compte garde ta progression et tes scores :
            tu les retrouves sur ton téléphone comme sur ton ordinateur.
          </p>
          <div className={s.actions}>
            <Link href={`/login?next=${back}`} className={s.btn}>
              Créer mon compte
            </Link>
            <Link href={`/works/${courseSlug}`} className={s.btnGhost}>
              Voir la carte
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (!isUnlocked(progress, courseSlug, moduleSlugs, index)) {
    return (
      <section className={pg.container}>
        <div className={s.lockedBox} role="status">
          <FiLock className={s.lockIcon} aria-hidden="true" />
          <h2>Ce niveau est verrouillé</h2>
          <p>
            Pour accéder à ce niveau de la formation {courseTitle}, bats d&apos;abord le boss du niveau précédent
            {prev ? (
              <>
                {" "}
                : <strong>{prev.title}</strong>
              </>
            ) : null}
            .
          </p>
          <div className={s.actions}>
            {prev && (
              <Link href={`/works/${courseSlug}/${prev.slug}`} className={s.btn}>
                Aller au niveau précédent
              </Link>
            )}
            <Link href={`/works/${courseSlug}`} className={s.btnGhost}>
              Voir la carte
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const res = stateOf(progress, courseSlug, mod.slug);
  const total = mod.quiz.length;
  const guest = !user;
  const afterLogin = encodeURIComponent(next ? `/works/${courseSlug}/${next.slug}` : `/works/${courseSlug}`);
  const courseDone = moduleSlugs.every((m) => stateOf(progress, courseSlug, m).done);

  const cur = steps[step];
  const isChapter = cur.kind === "chapter";
  const enemyName = isChapter ? ENEMIES[cur.i % ENEMIES.length] : null;
  const chapterCleared = isChapter && cleared[cur.i];

  /* Forme de la sculpture selon l'écran */
  let shape = 0;
  let size = 1;
  if (isChapter) shape = cur.i % 5;
  else if (cur.kind === "quiz") {
    shape = 1;
    size = 1.2;
  } else if (cur.kind === "exercise") shape = 2;
  else shape = res.done ? 4 : 3;

  /* Lancer la technique : l'ennemi encaisse, puis on passe à l'écran suivant */
  const strike = () => {
    if (striking) return;
    setStriking(true);
    fire("maucode:hit");
    setCleared((c) => ({ ...c, [cur.i]: true }));
    strikeTimer.current = setTimeout(
      () => {
        setStriking(false);
        go(step + 1);
      },
      reduced() ? 0 : 520
    );
  };

  const pct = Math.round(((step + 1) / steps.length) * 100);

  const renderStep = (st) => {
    const titleId = `titre-${st.id}`;

    if (st.kind === "chapter") {
      const c = mod.chapters[st.i];
      return (
        <>
          <p className={s.kicker}>
            Technique {st.i + 1} / {mod.chapters.length}
          </p>
          <h2 id={titleId} tabIndex={-1} className={s.stepTitle}>
            {c.title}
          </h2>
          {c.explain.map((p) => (
            <p key={p} className={s.explain}>
              {p}
            </p>
          ))}
          {c.visual && (
            <div className={s.paper}>
              <Visual v={c.visual} />
            </div>
          )}
          {c.tip && (
            <p className={s.tip}>
              <strong>Astuce :</strong> {c.tip}
            </p>
          )}
        </>
      );
    }

    if (st.kind === "quiz") {
      return (
        <>
          <p className={s.kicker}>Combat de boss</p>
          <h2 id={titleId} tabIndex={-1} className={s.stepTitle}>
            Affronte le gardien
          </h2>
          <p className={s.hint}>
            Il faut au moins {minToPass(total)} touches sur {total} pour le vaincre
            {next ? " et débloquer le niveau suivant" : ""}.
          </p>
          <BossFight
            questions={mod.quiz}
            minPass={minToPass(total)}
            hasNext={Boolean(next)}
            onContinue={() => go(step + 1)}
            onSubmit={(answers) => submitQuiz(courseSlug, mod.slug, answers)}
          />
        </>
      );
    }

    if (st.kind === "exercise") {
      return (
        <>
          <p className={s.kicker}>Mission bonus</p>
          <h2 id={titleId} tabIndex={-1} className={s.stepTitle}>
            À toi de jouer
          </h2>
          <div className={s.paper}>
            <Exercise exercise={mod.exercise} />
          </div>
        </>
      );
    }

    /* Bilan : victoire ou retour au boss */
    return res.done ? (
      <div className={s.victory}>
        <p className={s.kicker}>Niveau {index + 1} terminé</p>
        <h2 id={titleId} tabIndex={-1} className={s.stepTitle}>
          Niveau réussi !
        </h2>
        <div className={s.stars} aria-label={res.score === res.total ? "3 étoiles" : "2 étoiles"}>
          {[0, 1, 2].map((i) => (
            <FiStar key={i} className={i < (res.score === res.total ? 3 : 2) ? s.starOn : s.starOff} aria-hidden="true" />
          ))}
        </div>
        <p className={s.score}>
          Score du boss : {res.score} / {res.total}
        </p>

        {guest ? (
          <>
            <p className={s.hint}>Bravo ! Crée ton compte gratuit pour sauvegarder ce résultat et débloquer la suite.</p>
            <div className={s.actions}>
              <Link href={`/login?next=${afterLogin}`} className={s.btn}>
                Créer mon compte et continuer
              </Link>
              <Link href={`/works/${courseSlug}`} className={s.btnGhost}>
                Retour à la carte
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className={s.actions}>
              {next ? (
                <Link href={`/works/${courseSlug}/${next.slug}`} className={s.btn}>
                  Niveau suivant : {next.title} <FiArrowRight aria-hidden="true" />
                </Link>
              ) : (
                <Link href={`/works/${courseSlug}`} className={s.btn}>
                  Terminer la formation <FiArrowRight aria-hidden="true" />
                </Link>
              )}
              <Link href={`/works/${courseSlug}`} className={s.btnGhost}>
                Retour à la carte
              </Link>
            </div>
            {!next && courseDone && <AttestationPrompt slug={courseSlug} courseTitle={courseTitle} />}
          </>
        )}
      </div>
    ) : (
      <>
        <p className={s.kicker}>Bilan</p>
        <h2 id={titleId} tabIndex={-1} className={s.stepTitle}>
          Le boss t&apos;attend
        </h2>
        <p className={s.hint}>Bats le gardien pour valider ce niveau.</p>
        <div className={s.actions}>
          <button type="button" className={s.btn} onClick={() => go(quizIndex)}>
            Aller au boss
          </button>
        </div>
      </>
    );
  };

  return (
    <div
      className={s.arena}
      data-shape={shape}
      data-side="1"
      data-size={size}
      data-boss={cur.kind === "quiz" ? "1" : "0"}
    >
      {guest && (
        <p className={s.guest}>
          <strong>Niveau gratuit, sans compte.</strong> Va jusqu&apos;au bout. Pour garder ton résultat et débloquer la
          suite, tu pourras créer ton compte gratuitement à la fin.
        </p>
      )}

      <div className={s.player} id="lecon" data-phase={cur.kind}>
        {/* HUD : niveau, vies, XP, ennemi */}
        <div className={s.hud}>
          <div className={s.hudRow}>
            <p className={s.lvl}>
              <span>LVL</span> {index + 1}
            </p>
            <p className={s.counter}>{cur.label}</p>
            <span className={s.xp} aria-hidden="true">
              {pct} % XP
            </span>
          </div>
          <div
            className={s.bar}
            role="progressbar"
            aria-label="Progression dans le niveau"
            aria-valuemin={1}
            aria-valuemax={steps.length}
            aria-valuenow={step + 1}
          >
            <span style={{ width: `${pct}%` }} />
          </div>
          <ol className={s.dots}>
            {steps.map((st, i) => (
              <li key={st.id}>
                <button
                  type="button"
                  className={`${s.dot} ${i < step ? s.dotPast : ""} ${i === step ? s.dotOn : ""} ${st.kind === "quiz" ? s.dotBoss : ""}`}
                  aria-label={`Étape ${i + 1} : ${st.label}`}
                  aria-current={i === step ? "step" : undefined}
                  onClick={() => go(i)}
                />
              </li>
            ))}
          </ol>

          {isChapter && (
            <div className={s.enemy}>
              <span className={s.enemyName}>{enemyName}</span>
              <div
                className={s.enemyHp}
                role="img"
                aria-label={chapterCleared ? `${enemyName} est vaincu` : `${enemyName} est en pleine forme`}
              >
                <span style={{ transform: `scaleX(${chapterCleared ? 0 : 1})` }} />
              </div>
            </div>
          )}
        </div>

        {steps.map((st, i) => (
          <section key={st.id} className={s.step} hidden={i !== step} aria-labelledby={`titre-${st.id}`}>
            {renderStep(st)}
          </section>
        ))}

        <div className={s.stepNav}>
          <button type="button" className={s.btnGhost} onClick={() => go(step - 1)} disabled={step === 0 || striking}>
            <FiArrowLeft aria-hidden="true" /> Précédent
          </button>

          {isChapter && !chapterCleared && (
            <button type="button" className={s.btnStrike} onClick={strike} disabled={striking}>
              <FiZap aria-hidden="true" /> Lancer la technique
            </button>
          )}
          {isChapter && chapterCleared && step < last && (
            <button type="button" className={s.btn} onClick={() => go(step + 1)}>
              Continuer <FiArrowRight aria-hidden="true" />
            </button>
          )}
          {cur.kind === "exercise" && (
            <button type="button" className={s.btn} onClick={() => go(step + 1)}>
              Continuer <FiArrowRight aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
