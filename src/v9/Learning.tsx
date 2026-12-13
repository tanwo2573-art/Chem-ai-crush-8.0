import { lazy, Suspense, useEffect, useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { rows, rpc } from "../auth/chem81Api";
import { ACADEMY_LESSONS } from "../data/academyLessons";
import { percentage, type Activity } from "./contracts";
import { tasks, summary, parseAnswer, fromRow, csv } from "./practice";
import "./learning.css";

const Live = lazy(() => import("./Live"));
const lessons = new Map(ACADEMY_LESSONS.map((l) => [l.id, l]));
const names = {
  academy: "Академия",
  lab3d: "3D",
  unt: "ҰБТ",
  olympiad: "Олимпиада",
  pisa: "PISA",
  live: "Live",
};
type Member = { id: string; full_name: string };
type Group = { id: string; class_name: string };
type Data = {
  members: Member[];
  events: Activity[];
  partial: boolean;
  liveMissing: boolean;
};

async function readData(id: string, group?: string): Promise<Data> {
  const memberships = group
    ? await rows(
        "class_students",
        "select=student_id&status=eq.approved&class_id=eq." + group,
      )
    : [{ student_id: id }];
  const ids = memberships.map((m) => m.student_id);
  if (!ids.length)
    return { members: [], events: [], partial: false, liveMissing: false };
  const filter = "in.(" + ids.join(",") + ")";
  const [members, records, pisa, live] = await Promise.all([
    rows("profiles", "select=id,full_name&id=" + filter + "&order=id"),
    rows(
      "chem81_practice_progress",
      "select=*&student_id=" +
        filter +
        "&order=student_id,module_type,activity_id",
    ),
    rows(
      "chem9_practice",
      "select=*&student_id=" + filter + "&order=student_id,task",
    ).catch(() => null),
    rpc("chem9_round_scores", { p_class: group ?? null })
      .catch(() => rpc("chem9_live_scores", { p_class: group ?? null }))
      .catch(() => null),
  ]);
  const events: Activity[] = records.map(fromRow);
  for (const r of pisa ?? [])
    events.push({
      studentId: r.student_id,
      activityId: r.task,
      source: "pisa",
      recordedAt: r.updated_at,
      score: Number(r.solved),
      max: 1,
      origin: "server",
    });
  for (const r of live ?? [])
    events.push({
      studentId: r.student_id,
      activityId: r.activity_id,
      source: "live",
      recordedAt: r.recorded_at,
      score: r.score,
      max: r.total ?? 1,
      origin: "server",
    });
  return {
    members,
    events,
    partial: pisa === null,
    liveMissing: live === null,
  };
}

function Report({
  teacher,
  id,
  lang,
}: {
  teacher: boolean;
  id: string;
  lang: number;
}) {
  const t = (a: string, b: string) => (lang ? b : a);
  const [groups, setGroups] = useState<Group[]>([]),
    [group, setGroup] = useState(""),
    [student, setStudent] = useState("");
  const [source, setSource] = useState(""),
    [from, setFrom] = useState(""),
    [reload, setReload] = useState(0);
  const [data, setData] = useState<Data>(),
    [error, setError] = useState(false);
  const [goal, setGoal] = useState(
    () => localStorage.getItem("chem9-goal-" + id) || "",
  );
  useEffect(() => {
    let active = true;
    setData(undefined);
    setError(false);
    async function load() {
      if (teacher && !group) {
        const choices = await rows(
          "classes",
          "select=id,class_name&teacher_id=eq." + id + "&order=id",
        );
        if (!active) return;
        setGroups(choices);
        if (choices.length) {
          setGroup(choices[0].id);
          return;
        }
        setData({
          members: [],
          events: [],
          partial: false,
          liveMissing: false,
        });
        return;
      }
      const result = await readData(id, teacher ? group : undefined);
      if (active) setData(result);
    }
    load().catch(() => {
      if (active) setError(true);
    });
    return () => {
      active = false;
    };
  }, [teacher, id, group, reload]);
  const events = (data?.events ?? [])
    .filter(
      (a) =>
        (!student || a.studentId === student) &&
        (!source || source === a.source) &&
        (!from || a.recordedAt.slice(0, 10) >= from),
    )
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));
  const stats = summary(events);
  const label = (e: Activity) =>
    lessons.get(e.activityId)?.titleKk ??
    tasks.find((x) => x.id === e.activityId)?.title[lang] ??
    names[e.source];
  const revision = events.find((e) => (percentage(e) ?? 100) < 70);
  const who = (e: Activity) =>
    data?.members.find((m) => m.id === e.studentId)?.full_name ?? "—";
  function download() {
    const content = csv([
      [
        t("Оқушы", "Ученик"),
        t("Модуль", "Модуль"),
        t("Тақырып", "Тема"),
        "%",
        "UTC",
      ],
      ...events.map((e) => [
        who(e),
        names[e.source],
        label(e),
        percentage(e) ?? "",
        e.recordedAt,
      ]),
    ]);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([content], { type: "text/csv;charset=utf-8" }),
    );
    a.download = "chem9.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  return (
    <section>
      <div className="flex flex-wrap gap-3">
        {teacher && groups.length > 0 && (
          <>
            <label>
              {t("Сынып", "Класс")}{" "}
              <select
                value={group}
                onChange={(e) => {
                  setGroup(e.target.value);
                  setStudent("");
                  setData(undefined);
                }}
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.class_name}
                  </option>
                ))}
              </select>
            </label>
            <select
              aria-label={t("Оқушы", "Ученик")}
              value={student}
              onChange={(e) => setStudent(e.target.value)}
            >
              <option value="">{t("Барлық оқушы", "Все ученики")}</option>
              {data?.members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.full_name}
                </option>
              ))}
            </select>
          </>
        )}
        <select
          aria-label={t("Модуль", "Модуль")}
          value={source}
          onChange={(e) => setSource(e.target.value)}
        >
          <option value="">{t("Барлық модуль", "Все модули")}</option>
          {Object.entries(names).map(([k, n]) => (
            <option key={k} value={k}>
              {n}
            </option>
          ))}
        </select>
        <label>
          {t("Бастап", "От")}{" "}
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
          />
        </label>
        <button onClick={() => setReload((n) => n + 1)}>
          {t("Жаңарту", "Обновить")}
        </button>
      </div>
      {error ? (
        <p role="alert">
          {t(
            "Деректер жүктелмеді. Қайта көріңіз.",
            "Данные недоступны. Повторите попытку.",
          )}
        </p>
      ) : !data ? (
        <p aria-live="polite">…</p>
      ) : (
        <>
          <small>
            {data.liveMissing
              ? t("Live нәтижелері қолжетімсіз.", "Результаты Live недоступны.")
              : t(
                  "Live · соңғы 500 жауапқа дейін",
                  "Live · до 500 последних ответов",
                )}
          </small>
          {data.partial && (
            <p>
              {t(
                "PISA сервері қолжетімсіз. Бұл нәтижелер есепке кірмеді.",
                "Сервер PISA недоступен. Эти результаты не включены.",
              )}
            </p>
          )}
          {teacher ? (
            <p>
              {t("Сыныптағы оқушылар", "Учеников в классе")} ·{" "}
              {data.members.length}
            </p>
          ) : (
            <>
              <label>
                {t("Осы құрылғыдағы мақсатым", "Моя цель на этом устройстве")}{" "}
                <select
                  value={goal}
                  onChange={(e) => {
                    setGoal(e.target.value);
                    localStorage.setItem("chem9-goal-" + id, e.target.value);
                  }}
                >
                  <option value="">—</option>
                  {tasks.map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.title[lang]}
                    </option>
                  ))}
                </select>
              </label>
              {!data.partial && (
                <p>
                  CHEM ID · {summary(data.events).xp} XP{" "}
                  {summary(data.events).xp >= 50 ? " · PISA Explorer" : ""} ·{" "}
                  {t(
                    "Әр дұрыс PISA есебіне бір рет 10 XP",
                    "10 XP однократно за каждое решённое задание PISA",
                  )}
                </p>
              )}
            </>
          )}
          <p>
            {t("Аяқталған сабақ", "Завершённые уроки")} · {stats.completed}　
            {t("Жазбалар орташа мәні", "Среднее по записям")} ·{" "}
            {stats.average === null ? "—" : stats.average + "%"}
          </p>
          {revision && (
            <p>
              {t("Қайталау ұсынысы", "Повторить")} · {label(revision)}
            </p>
          )}
          {!events.length ? (
            <p>{t("Нәтиже жоқ", "Нет результатов")}</p>
          ) : (
            <>
              <button onClick={download}>
                {t("Есепті жүктеу", "Скачать отчёт")} · CSV
              </button>
              {events.map((e) => (
                <article
                  key={JSON.stringify([e.studentId, e.source, e.activityId])}
                >
                  <small>
                    {who(e)} · {e.recordedAt.slice(0, 10)} · {names[e.source]}
                  </small>
                  <h3>{label(e)}</h3>
                  {percentage(e) !== null && (
                    <>
                      <progress
                        aria-label={label(e)}
                        max={100}
                        value={percentage(e)!}
                      />{" "}
                      {percentage(e)}%
                    </>
                  )}
                </article>
              ))}
            </>
          )}
        </>
      )}
    </section>
  );
}

function Practice({ lang, canSave }: { lang: number; canSave: boolean }) {
  const t = (a: string, b: string) => (lang ? b : a);
  const [idx, setIdx] = useState(0),
    [raw, setRaw] = useState(""),
    [checked, setChecked] = useState(false);
  const [sync, setSync] = useState<"idle" | "saving" | "ok" | "error">("idle");
  const [grade, setGrade] = useState(0);
  const task = tasks[idx],
    value = parseAnswer(raw),
    lesson = lessons.get(task.lesson)!;
  async function save() {
    setSync("saving");
    try {
      const correct = await rpc("chem9_answer", {
        p_task: task.id,
        p_value: value,
      });
      setSync(correct === (value === task.answer) ? "ok" : "error");
    } catch {
      setSync("error");
    }
  }
  return (
    <section>
      <p>
        {t(
          "Авторлық жаттығу · OECD ресми тапсырмасы емес",
          "Авторская практика · не официальный материал ОЭСР",
        )}
      </p>
      <label>
        {t("Сынып", "Класс")}{" "}
        <select
          disabled={sync === "saving"}
          value={grade}
          onChange={(e) => {
            const g = Number(e.target.value);
            setGrade(g);
            setIdx(tasks.findIndex((x) => !g || x.grade === g));
            setRaw("");
            setChecked(false);
            setSync("idle");
          }}
        >
          <option value="0">{t("Барлығы", "Все")}</option>
          {[7, 8, 9, 10, 11].map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </label>
      <div className="flex flex-wrap gap-2">
        {tasks.map(
          (x, i) =>
            (!grade || x.grade === grade) && (
              <button
                key={x.id}
                disabled={sync === "saving"}
                aria-pressed={idx === i}
                onClick={() => {
                  setIdx(i);
                  setRaw("");
                  setChecked(false);
                  setSync("idle");
                }}
              >
                {x.grade} · {x.title[lang]}
              </button>
            ),
        )}
      </div>
      <article>
        <small>
          {lesson.titleKk} · {lesson.quarter} ·{" "}
          {t("Бастапқы деңгей", "Базовый уровень")}
        </small>
        <details>
          <summary>{t("Оқу мақсаты", "Цель обучения (қаз.)")}</summary>
          {lesson.learningObjectiveKk}
        </details>
        <h2>{task.context[lang]}</h2>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (value !== null) setChecked(true);
          }}
        >
          <label>
            {t("Жауап", "Ответ")}{" "}
            <input
              disabled={sync === "saving"}
              inputMode="decimal"
              maxLength={12}
              value={raw}
              onChange={(e) => {
                setRaw(e.target.value);
                setChecked(false);
                setSync("idle");
              }}
            />{" "}
            {task.unit}
          </label>
          <button disabled={value === null || sync === "saving"}>
            {t("Тексеру", "Проверить")}
          </button>
        </form>
        <p>
          {t(
            "Көрсетілген өлшем бірлігінде дұрыс санды есептеу · 1 балл",
            "Верное число в указанных единицах · 1 балл",
          )}
        </p>
        {checked && (
          <div role="status">
            <strong>
              {value === task.answer ? "1/1" : "0/1"} · {task.explanation[lang]}
            </strong>
            {canSave && sync !== "ok" && (
              <button disabled={sync === "saving"} onClick={save}>
                {t("Нәтижені сақтау", "Сохранить результат")}
              </button>
            )}
            <p>
              {sync === "error"
                ? t("Сақтау расталмады.", "Сохранение не подтверждено.")
                : sync === "ok"
                  ? t(
                      "Сервер қабылдады. Ең жақсы нәтиже сақталады.",
                      "Сервер принял ответ. Сохраняется лучший результат.",
                    )
                  : sync === "saving"
                    ? "…"
                    : t("Осы беттегі жаттығу", "Практика на этой странице")}
            </p>
          </div>
        )}
      </article>
    </section>
  );
}
const Science = lazy(() => import("./Science"));
const Phase3 = lazy(() => import("./Phase3"));
const Classroom = lazy(() => import("../v10/Classroom"));
export default function Learning({initialModule="",onLogin}:{initialModule?:string;onLogin?:()=>void}) {
  const [tool, openTool] = useState(["","pisa","live","report"].includes(initialModule)?"":initialModule);
  const { user } = useAuth();
  const [live, setLive] = useState(() =>
    initialModule==="live" || (!initialModule && new URLSearchParams(location.search).has("live")),
  );
  const [lang, setLang] = useState(0),
    [report, setReport] = useState(initialModule==="report");
  return (
    <div className="chem9" lang={lang ? "ru" : "kk"}>
      <section className="flex flex-wrap items-center gap-3">
        <span className="chemi" aria-hidden="true">
          •ᴗ•
        </span>
        <h1 className="grow">CHEMI · 10.0</h1>
        <button onClick={() => setLang(1 - lang)}>
          {lang ? "Қазақша" : "Русский"}
        </button>
        <button
          aria-pressed={!tool && !report && !live}
          onClick={() => {
            openTool("");
            setLive(false);
            setReport(false);
          }}
        >
          CHEM PISA
        </button>
        {user && (
          <button
            aria-pressed={!tool && report && !live}
            onClick={() => {
              openTool("");
              setLive(false);
              setReport(true);
            }}
          >
            {user.role === "teacher" ? "CHEM Analytics" : "CHEM ID"}
          </button>
        )}
        <button
          aria-pressed={!tool && live}
          onClick={() => {
            openTool("");
            setLive(true);
          }}
        >
          CHEM LIVE
        </button>
        {[
          ["molecule", "Molecule 3D"],
          ["reaction", "Reaction Engine"],
          ["tutor", "Tutor"],
          ["universe", "CHEM UNIVERSE"],
          ["offline", "CHEM OFFLINE"],
          ["library", "CHEM LIBRARY"], ["detective", "CHEM DETECTIVE"], ["stem", "CHEM STEM"], ["career", "CHEM CAREER"], ["adaptive", "CHEM ADAPTIVE"],
          ...(user?.role === "teacher" ? [["smart", "CHEM SMART CLASS"]] : []),
          ...(user?.role === "teacher" ? [["studio", "STUDIO PRO"]] : []),
        ].map(([id, title]) => (
          <button
            key={id}
            aria-pressed={tool === id}
            onClick={() => openTool(id)}
          >
            {title}
          </button>
        ))}
      </section>
      {((tool==="smart"||tool==="studio")&&user?.role!=="teacher") || (!tool&&(live||report)&&!user) ? (
        <section><h2>Жеке кабинет</h2><p>{tool?"Бұл құрал расталған мұғалім аккаунтына арналған.":"Бұл бөлімге кіру үшін аккаунт қажет."}</p><button onClick={onLogin}>Кіру / Тіркелу</button></section>
      ) : tool ? (
        <Suspense fallback={<p>…</p>}>
          {["smart","library","detective","stem","career","adaptive"].includes(tool) ? <Classroom tab={tool} lang={lang} key={tool+":"+(user?.id??"guest")} /> : ["universe","offline","studio"].includes(tool) ? <Phase3 tab={tool} lang={lang} key={tool+":"+ (user?.id ?? "guest")} /> : <Science tab={tool} lang={lang} />}
        </Suspense>
      ) : live ? (
        user ? (
          <Suspense fallback={<p>…</p>}>
            <Live
              id={user.id}
              key={user.id}
              teacher={user.role === "teacher"}
              lang={lang}
            />
          </Suspense>
        ) : (
          <section>
            {lang
              ? "Войдите через личный кабинет и снова откройте CHEM LIVE."
              : "Жеке кабинетке кіріп, CHEM LIVE бөлімін қайта ашыңыз."}
          </section>
        )
      ) : report && user ? (
        <Report
          key={user.id}
          teacher={user.role === "teacher"}
          id={user.id}
          lang={lang}
        />
      ) : (
        <Practice
          key={user?.id}
          lang={lang}
          canSave={user?.role === "student"}
        />
      )}
    </div>
  );
}
