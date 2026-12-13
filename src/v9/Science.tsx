import { useAuth } from "../auth/AuthContext";
import { conceptHint } from "../auth/chem81Api";
import { lazy, Suspense, useState } from "react";
import { equation, format, simulate, reactions, massHelp } from "./chemistry";
import { ACADEMY_LESSONS } from "../data/academyLessons";
const Molecule = lazy(() => import("./Molecule"));
const reagents = [...new Set(reactions.flatMap((r) => Object.keys(r.left)))];
function Reaction({ lang }: { lang: number }) {
  const t = (k: string, r: string) => (lang ? r : k);
  const [a, A] = useState("CaCl2"),
    [b, B] = useState("Na2CO3"),
    [x, X] = useState("1"),
    [y, Y] = useState("1");
  const result = simulate(
    a,
    b,
    Number(x.replace(",", ".")),
    Number(y.replace(",", ".")),
  );
  const label = t(
    "Сулы орта · идеал толық реакция, тәжірибе нұсқаулығы емес. Бақылаулар сапалық, шығым теориялық.",
    "Водная среда · модель полного превращения, не инструкция. Наблюдения качественные, выход теоретический.",
  );
  return (
    <section>
      <h2>CHEM Reaction Engine</h2>
      <p>{label}</p>
      {reactions.map((r) => (
        <button
          key={equation(r.left)}
          onClick={() => {
            const [u, v] = Object.keys(r.left);
            A(u);
            B(v);
          }}
        >
          {equation(r.left)}
        </button>
      ))}
      {[a, b].map((s, i) => (
        <div key={i}>
          <select
            aria-label={t("Зат ", "Вещество ") + (i + 1)}
            value={s}
            onChange={(e) => (i ? B : A)(e.target.value)}
          >
            {reagents.map((f) => (
              <option key={f} value={f}>
                {format(f)}
              </option>
            ))}
          </select>
          <label>
            <input
              type="number"
              min=".001"
              step=".001"
              max="100"
              value={i ? y : x}
              onChange={(e) => (i ? Y : X)(e.target.value)}
            />{" "}
            моль
          </label>
        </div>
      ))}
      {result ? (
        <article aria-live="polite">
          <div className={"vessel " + result.rule.effect} aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <h2>
            {equation(result.rule.left)} → {equation(result.rule.right)}
          </h2>
          <p>{result.rule.ionic}</p>
          <strong>{result.rule.note[lang]}</strong>
          <p>
            ξ = min({x}/{result.rule.left[a]}, {y}/{result.rule.left[b]}) ={" "}
            {Number(result.extent.toPrecision(6))} моль
          </p>
          {result.products.map((p) => (
            <p key={p.formula}>
              n({format(p.formula)}) = {Number(p.moles.toPrecision(6))} моль
            </p>
          ))}
        </article>
      ) : (
        <p role="alert">
          {t(
            "Бұл жұп қолдау таппайды немесе мөлшері жарамсыз (0–100 моль, нөлден жоғары).",
            "Пара не поддерживается или количество вне диапазона (больше 0, до 100 моль).",
          )}
        </p>
      )}
    </section>
  );
}
function AIHint({ id, lang }: { id: string; lang: number }) {
  const [busy, setBusy] = useState(false),
    [text, setText] = useState(""),
    [failed, fail] = useState(false);
  const { user } = useAuth();
  if (
    !user ||
    import.meta.env.VITE_CHEM9_TUTOR !== "enabled" ||
    ![
      "q2-g8-general-16",
      "q3-g8-general-39",
      "q3-g9-general-35",
      "q1-g10-jmb-17",
    ].includes(id)
  )
    return null;
  async function hint() {
    setBusy(true);
    fail(false);
    setText("");
    try {
      setText(await conceptHint(id, lang ? "ru" : "kk"));
    } catch {
      fail(true);
    } finally {
      setBusy(false);
    }
  }
  return (
    <article>
      <button onClick={hint} disabled={busy}>
        {busy ? "…" : lang ? "Объяснение ИИ" : "AI түсіндірмесі"}
      </button>
      {text && (
        <p>
          {lang
            ? "Создано ИИ, проверьте с педагогом"
            : "AI құрастырды, мұғаліммен тексеріңіз"}{" "}
          · {text}
        </p>
      )}
      {failed && (
        <p>
          {lang
            ? "ИИ недоступен, используйте материалы ниже"
            : "AI қолжетімсіз, төмендегі материалды пайдаланыңыз"}
        </p>
      )}
    </article>
  );
}
function Tutor({ lang }: { lang: number }) {
  const t = (k: string, r: string) => (lang ? r : k);
  const [grade, G] = useState(8),
    [topic, T] = useState(""),
    [index, I] = useState(0),
    [hint, H] = useState(false),
    [choice, C] = useState(-1);
  const [formula, F] = useState("Ca(OH)2"),
    [grams, M] = useState("74.09");
  const mass = massHelp(formula),
    g = Number(grams.replace(",", "."));
  const list = ACADEMY_LESSONS.filter((l) => l.grade === grade),
    lesson = list.find((l) => l.id === topic) ?? list[0],
    q = lesson.questions[index];
  function reset() {
    C(-1);
    H(false);
  }
  return (
    <section>
      <h2>CHEM AI Tutor · {t("Офлайн көмек", "Офлайн-помощь")}</h2>
      <p>
        {t(
          "Жауаптар Академия мен калькулятордан. Қауіпті тәжірибелерге нұсқау берілмейді.",
          "Источники — Академия и калькулятор. Инструкции для опасных опытов не предоставляются.",
        )}
      </p>
      <label>
        {t("Сынып", "Класс")}
        <select
          value={grade}
          onChange={(e) => {
            G(+e.target.value);
            T("");
            I(0);
            reset();
          }}
        >
          {[7, 8, 9, 10, 11].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <label>
        {t("Тақырып", "Тема (қаз.)")}
        <select
          value={lesson.id}
          onChange={(e) => {
            T(e.target.value);
            I(0);
            reset();
          }}
        >
          {list.map((l) => (
            <option key={l.id} value={l.id}>
              {l.trackLabelKk} · {l.titleKk}
            </option>
          ))}
        </select>
      </label>
      <AIHint key={lesson.id + lang} id={lesson.id} lang={lang} />
      <article>
        <small>{lesson.learningObjectiveKk}</small>
        <p>{lesson.summaryKk}</p>
        <h2>{q.promptKk}</h2>
        {q.optionsKk.map((o, i) => (
          <button key={i} aria-pressed={choice === i} onClick={() => C(i)}>
            {o}
          </button>
        ))}
        <p>
          <button onClick={() => H(!hint)}>{t("Көмек", "Подсказка")}</button>
          {hint && lesson.theorySectionsKk[0].bodyKk}
        </p>
        {choice >= 0 && (
          <p role="status">
            {choice === q.correctIndex
              ? t("Дұрыс", "Верно")
              : t("Қайта ойланыңыз", "Подумайте ещё")}{" "}
            · {q.explanationKk}
          </p>
        )}
        <button
          onClick={() => {
            I((index + 1) % lesson.questions.length);
            reset();
          }}
        >
          {t("Келесі тапсырма", "Следующее задание")}
        </button>
      </article>
      <h2>
        {t("Зат мөлшерін бірге есептейік", "Рассчитаем количество вещества")}
      </h2>
      <label>
        {t("Формула", "Формула")}
        <input
          maxLength={60}
          value={formula}
          onChange={(e) => F(e.target.value)}
        />
      </label>
      <label>
        m (г)
        <input
          inputMode="decimal"
          value={grams}
          onChange={(e) => M(e.target.value)}
        />
      </label>
      {mass && Number.isFinite(g) && g > 0 && g <= 1e9 ? (
        <div role="status">
          <p>
            1.{" "}
            {mass.breakdown.map((r) => r.symbol + " × " + r.count).join(" + ")}
          </p>
          <p>
            2. M ={" "}
            {mass.breakdown
              .map((r) => r.atomicMass + " × " + r.count)
              .join(" + ")}{" "}
            = {mass.molarMass} г/моль
          </p>
          <p>
            3. n = m/M = {g}/{mass.molarMass} ≈{" "}
            {Number((g / mass.molarMass).toPrecision(6))} моль
          </p>
        </div>
      ) : (
        <p>
          {t(
            "Формуланы және массаны тексеріңіз.",
            "Проверьте формулу и массу.",
          )}
        </p>
      )}
    </section>
  );
}
export default function Science({ tab, lang }: { tab: string; lang: number }) {
  return tab === "molecule" ? (
    <Suspense fallback={<p>3D…</p>}>
      <Molecule lang={lang} />
    </Suspense>
  ) : tab === "reaction" ? (
    <Reaction lang={lang} />
  ) : (
    <Tutor lang={lang} />
  );
}
