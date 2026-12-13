import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { rpc, rows, watchRoom } from "../auth/chem81Api";
import { ACADEMY_LESSONS } from "../data/academyLessons";
import { csv } from "./practice";

type Item = { prompt: string; options: string[]; answer: number };
type Player = {
  team: number | null;
  seat: number;
  me: boolean;
  answered: boolean;
  score: number | null;
};
type Room = {
  round: number;
  count: number;
  room: string;
  pin: string | null;
  state: "waiting" | "running" | "paused" | "expired" | "finished";
  seconds: number;
  prompt: string | null;
  options: string[] | null;
  answer: number | null;
  players: Player[];
};

function Editor({
  submit,
  busy,
  lang,
}: {
  submit: (action: string, data: object) => void;
  busy: boolean;
  lang: number;
}) {
  const t = (a: string, b: string) => (lang ? b : a);
  const [classes, setClasses] = useState<
    { id: string; class_name: string; grade: number }[]
  >([]);
  const [selected, select] = useState(""),
    [quarter, setQuarter] = useState("I"),
    [lesson, setLesson] = useState("");
  const [prompt, setPrompt] = useState(""),
    [options, setOptions] = useState(["", "", "", ""]),
    [key, setKey] = useState(0);
  const [saved, setSaved] = useState<Item[]>([]),
    [teams, setTeams] = useState(false);
  const canAdd =
    prompt.trim().length >= 3 &&
    options.every((o) => o.trim()) &&
    new Set(options.map((o) => o.trim())).size === 4 &&
    !saved.some(
      (q) => q.prompt.trim().toLowerCase() === prompt.trim().toLowerCase(),
    );
  const pending = { prompt, options, answer: key };
  const list = canAdd ? [...saved, pending] : saved;
  const [seconds, setSeconds] = useState(45),
    [status, setStatus] = useState("loading");
  useEffect(() => {
    let active = true;
    rows("classes", "select=id,class_name,grade&order=id")
      .then((list) => {
        if (active) {
          setClasses(list);
          select(list[0]?.id ?? "");
          setStatus("ok");
        }
      })
      .catch(() => {
        if (active) setStatus("error");
      });
    return () => {
      active = false;
    };
  }, []);
  const grade = classes.find((x) => x.id === selected)?.grade;
  const lessons = ACADEMY_LESSONS.filter(
    (l) => l.grade === grade && l.quarter === quarter,
  );
  const current = lessons.find((l) => l.id === lesson) ?? lessons[0];
  function reset() {
    setPrompt("");
    setOptions(["", "", "", ""]);
    setKey(0);
  }
  if (status === "loading") return <p>…</p>;
  if (status === "error")
    return <p>{t("Сынып жүктелмеді", "Не удалось загрузить классы")}</p>;
  if (!classes.length)
    return (
      <p>
        {t(
          "Алдымен кабинетте сынып құрыңыз.",
          "Сначала создайте класс в кабинете.",
        )}
      </p>
    );
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (list.length)
          submit("create", {
            class: selected,
            ...list[0],
            seconds,
            teams,
            more: list.slice(1),
          });
      }}
    >
      <p>
        {t(
          "1–10 сұрақ. Кілттерді тексеріңіз. Қатысушыларды ойын басталғанға дейін қосыңыз.",
          "1–10 вопросов. Проверьте ключи. Соберите участников до старта.",
        )}
      </p>
      <label>
        <input
          type="checkbox"
          checked={teams}
          onChange={(e) => setTeams(e.target.checked)}
        />
        {t(
          "Екі команда · дұрыс жауаптардың қосындысы",
          "Две команды · сумма верных ответов",
        )}
      </label>
      <ol>
        {saved.map((q, i) => (
          <li key={q.prompt}>
            {i + 1}. {q.prompt}{" "}
            <button
              type="button"
              onClick={() => setSaved(saved.filter((_, j) => i !== j))}
            >
              {t("Алып тастау", "Убрать")}
            </button>
          </li>
        ))}
      </ol>
      <label>
        {t("Сынып", "Класс")}{" "}
        <select
          value={selected}
          onChange={(e) => {
            select(e.target.value);
            setSaved([]);
            setLesson("");
            reset();
          }}
        >
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.class_name}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t("Тоқсан", "Четверть")}{" "}
        <select
          value={quarter}
          onChange={(e) => {
            setQuarter(e.target.value);
            setSaved([]);
            setLesson("");
            reset();
          }}
        >
          {["I", "II", "III", "IV"].map((q) => (
            <option key={q}>{q}</option>
          ))}
        </select>
      </label>
      {current && (
        <details>
          <summary>{t("Академиядан таңдау", "Выбрать из Академии")}</summary>
          <select
            aria-label={t("Сабақ", "Урок")}
            value={current.id}
            onChange={(e) => {
              setLesson(e.target.value);
              reset();
            }}
          >
            {lessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.trackLabelKk} · {l.titleKk}
              </option>
            ))}
          </select>
          <p>{current.learningObjectiveKk}</p>
          {current.questions.map((q, i) => (
            <button
              type="button"
              key={q.id}
              onClick={() => {
                setPrompt(q.promptKk);
                setOptions([...q.optionsKk]);
                setKey(q.correctIndex);
              }}
            >
              {i + 1}. {q.promptKk}
            </button>
          ))}
        </details>
      )}
      <label className="block">
        {t("Сұрақ", "Вопрос")}
        <textarea
          minLength={3}
          maxLength={400}
          className="w-full rounded-lg border p-3"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />
      </label>
      <p>{t("Дұрыс жауапты белгілеңіз", "Отметьте правильный ответ")}</p>
      {options.map((o, i) => (
        <div key={i} className="flex items-center">
          <input
            type="radio"
            name="correct"
            checked={key === i}
            aria-label={t("Дұрыс жауап ", "Верный ответ ") + (i + 1)}
            onChange={() => setKey(i)}
          />
          <input
            className="flex-1 min-w-0"
            aria-label={t("Жауап ", "Ответ ") + (i + 1)}
            maxLength={120}
            value={o}
            onChange={(e) =>
              setOptions(options.map((v, j) => (i === j ? e.target.value : v)))
            }
          />
        </div>
      ))}
      <label>
        {t("Уақыт (секунд)", "Время (секунды)")}{" "}
        <input
          type="number"
          min="10"
          max="300"
          required
          value={seconds}
          onChange={(e) => setSeconds(Number(e.target.value))}
        />
      </label>
      <button
        type="button"
        disabled={!canAdd || busy || saved.length >= 9}
        onClick={() => {
          setSaved([...saved, pending]);
          reset();
        }}
      >
        {t("Сұрақты қосу", "Добавить вопрос")}
      </button>
      <button
        disabled={
          busy ||
          !list.length ||
          (!canAdd && !!(prompt || options.some(Boolean)))
        }
      >
        {t("Бөлме ашу", "Создать комнату")} · {list.length}
      </button>
    </form>
  );
}

export default function Live({
  id,
  teacher,
  lang,
}: {
  id: string;
  teacher: boolean;
  lang: number;
}) {
  const t = (a: string, b: string) => (lang ? b : a);
  const key = "chem9-room-" + id;
  const [pin, setPin] = useState(
    () => new URLSearchParams(location.search).get("live") ?? "",
  );
  const [rid, setRid] = useState(() =>
    pin && !teacher && sessionStorage.getItem(key + "-pin") !== pin
      ? ""
      : (sessionStorage.getItem(key) ?? ""),
  );
  const [room, setRoom] = useState<Room>(),
    [qr, setQr] = useState(""),
    [online, setOnline] = useState(navigator.onLine);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(false),
    [seconds, setSeconds] = useState(0);
  const sequence = useRef(0),
    writing = useRef(false);
  async function send(action: string, data: object = {}) {
    if (!navigator.onLine) return;
    const read = action === "read";
    if (writing.current) return;
    if (!read) {
      writing.current = true;
      setBusy(true);
    }
    const n = ++sequence.current;
    try {
      const result = await rpc("chem9_live", {
        action,
        payload: { room: rid, round: room?.round, ...data },
      });
      if (n !== sequence.current) return;
      if (!result?.room) throw Error();
      if (action === "join") sessionStorage.setItem(key + "-pin", pin);
      sessionStorage.setItem(key, result.room);
      setRid(result.room);
      setRoom(result);
      setSeconds(result.seconds);
      setError(false);
    } catch {
      if (n === sequence.current) {
        setError(true);
        if (read) setRoom(undefined);
      }
    } finally {
      if (!read) {
        writing.current = false;
        setBusy(false);
      }
    }
  }
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);
  useEffect(() => {
    if (!rid || !online) return;
    let disposed = false,
      stop: (() => void) | undefined;
    const refresh = () => {
      if (!disposed && !pending.current) void read();
    };
    async function read() {
      pending.current = true;
      try {
        await send("read");
      } finally {
        pending.current = false;
      }
    }
    const pending = { current: false };
    refresh();
    watchRoom(rid, refresh)
      .then((cleanup) => {
        if (disposed) cleanup();
        else stop = cleanup;
      })
      .catch(() => {});
    const timer = setInterval(refresh, 5000);
    window.addEventListener("focus", refresh);
    return () => {
      disposed = true;
      window.removeEventListener("focus", refresh);
      stop?.();
      clearInterval(timer);
    };
  }, [rid, online]);
  useEffect(() => {
    if (room?.state !== "running" || !online) return;
    const until = Date.now() + room.seconds * 1000;
    const timer = setInterval(
      () => setSeconds(Math.max(0, Math.ceil((until - Date.now()) / 1000))),
      250,
    );
    return () => clearInterval(timer);
  }, [room, online]);
  useEffect(() => {
    if (!room?.pin) return;
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set("live", room.pin);
    void QRCode.toDataURL(url.href)
      .then(setQr)
      .catch(() => setQr(""));
  }, [room?.pin]);
  const mine = room?.players.find((p) => p.me);
  const state = {
    waiting: t("Күту", "Ожидание"),
    running: t("Ойын", "Игра"),
    paused: t("Үзіліс", "Пауза"),
    expired: t("Уақыт аяқталды", "Время истекло"),
    finished: t("Аяқталды", "Завершено"),
  };
  function download() {
    if (!room) return;
    const content = csv([
      ["№", t("Команда", "Команда"), t("Балл", "Балл"), t("Сұрақ", "Вопросы")],
      ...room.players.map((p) => [
        p.seat,
        p.team ?? "",
        p.score ?? "",
        room.round,
      ]),
    ]);
    const link = document.createElement("a");
    link.href = URL.createObjectURL(
      new Blob([content], { type: "text/csv;charset=utf-8" }),
    );
    link.download = "live.csv";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  }
  if (!online)
    return (
      <section role="status">
        {t(
          "Желі жоқ. Ойынға қайта қосылу күтілуде.",
          "Нет сети. Ожидание подключения.",
        )}
      </section>
    );
  return (
    <section>
      {error && (
        <p role="alert">
          {t(
            "Сервер әрекетті растамады. Бөлме кодын, сынып рұқсатын және желіні тексеріңіз.",
            "Нет подтверждения сервера. Проверьте код, доступ к классу и сеть.",
          )}
        </p>
      )}
      {!rid ? (
        teacher ? (
          <Editor submit={send} busy={busy} lang={lang} />
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send("join", { pin });
            }}
          >
            <label>
              PIN{" "}
              <input
                inputMode="numeric"
                required
                pattern="[0-9]{6}"
                maxLength={6}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
              />
            </label>
            <button disabled={busy}>{t("Ойынға кіру", "Войти")}</button>
          </form>
        )
      ) : (
        <>
          {room && (
            <>
              <h2>
                {room.round}/{room.count} · {state[room.state]} · {seconds} с ·{" "}
                {t("Жауаптар", "Ответы")}{" "}
                {room.players.filter((p) => p.answered).length}/
                {room.players.length}
              </h2>
              {room.players.some((p) => p.team) &&
                [1, 2].map((n) => (
                  <strong className="inline-block p-3" key={n}>
                    {t("Команда", "Команда")} {n} ·{" "}
                    {room.players
                      .filter((p) => p.team === n)
                      .reduce((sum, p) => sum + (p.score ?? 0), 0)}
                  </strong>
                ))}
              {teacher && room.state !== "finished" && (
                <div>
                  PIN <strong>{room.pin}</strong>
                  {qr && <img width="150" src={qr} alt="PIN QR" />}
                </div>
              )}
              {teacher && (
                <fieldset disabled={busy}>
                  {room.state === "waiting" && (
                    <button onClick={() => send("start")}>
                      {t("Бастау", "Начать")}
                    </button>
                  )}
                  {room.state === "running" && (
                    <button onClick={() => send("pause")}>
                      {t("Кідірту", "Пауза")}
                    </button>
                  )}
                  {room.state === "paused" && (
                    <button onClick={() => send("resume")}>
                      {t("Жалғастыру", "Продолжить")}
                    </button>
                  )}
                  {room.round < room.count &&
                    ["running", "expired"].includes(room.state) && (
                      <button onClick={() => send("next")}>
                        {t("Келесі сұрақ", "Следующий вопрос")}
                      </button>
                    )}
                  {room.state !== "finished" ? (
                    <button onClick={() => send("finish")}>
                      {t("Аяқтау", "Завершить")}
                    </button>
                  ) : (
                    <button onClick={download}>CSV</button>
                  )}
                </fieldset>
              )}
              <h2>{room.prompt}</h2>
              {room.options?.map((o, i) => (
                <button
                  key={i}
                  disabled={
                    teacher ||
                    busy ||
                    room.state !== "running" ||
                    !seconds ||
                    !mine ||
                    mine.answered
                  }
                  onClick={() => send("answer", { choice: i })}
                >
                  {o}
                  {room.answer === i ? " ✓" : ""}
                </button>
              ))}
              {mine?.answered && (
                <p role="status">{t("Жауап қабылданды", "Ответ принят")}</p>
              )}
              {room.players.map((p) => (
                <div key={p.seat}>
                  №{p.seat} {p.team && " · " + t("Топ ", "Команда ") + p.team}{" "}
                  {p.me ? t("(Мен)", "(Я)") : ""} · {p.answered ? "✓" : "—"}{" "}
                  {p.score !== null ? p.score + "/" + room.round : ""}
                  {teacher && room.state !== "finished" && (
                    <button
                      disabled={busy}
                      onClick={() => send("remove", { seat: p.seat })}
                    >
                      {t("Шығару", "Исключить")}
                    </button>
                  )}
                </div>
              ))}
            </>
          )}
          <button
            disabled={busy}
            onClick={() => {
              ++sequence.current;
              sessionStorage.removeItem(key);
              sessionStorage.removeItem(key + "-pin");
              setRoom(undefined);
              setRid("");
              setQr("");
              setError(false);
            }}
          >
            {t("Бөлмеден шығу", "Выйти")}
          </button>
        </>
      )}
    </section>
  );
}
