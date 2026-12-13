export const LEARNING_MODULES = [
  {
    "id": "smart",
    "name": "CHEM SMART CLASS",
    "title": "Сабақ өткізу орталығы",
    "desc": "Таймер, 8 кезең, топқа бөлу",
    "emoji": "🎓",
    "access": "teacher"
  },
  {
    "id": "library",
    "name": "CHEM LIBRARY",
    "title": "Цифрлық кітапхана",
    "desc": "229 сабақ · іздеу · HTML",
    "emoji": "📚",
    "access": "public"
  },
  {
    "id": "detective",
    "name": "CHEM DETECTIVE",
    "title": "Химиялық детектив",
    "desc": "5 зерттеу миссиясы",
    "emoji": "🔎",
    "access": "public"
  },
  {
    "id": "stem",
    "name": "CHEM STEM",
    "title": "Ғылыми жобалар",
    "desc": "Зерттеу күнделігі",
    "emoji": "🔬",
    "access": "public"
  },
  {
    "id": "career",
    "name": "CHEM CAREER",
    "title": "Кәсіби бағдар",
    "desc": "6 мамандық · оқу миссиясы",
    "emoji": "🧑‍🔬",
    "access": "public"
  },
  {
    "id": "adaptive",
    "name": "CHEM ADAPTIVE",
    "title": "Дербес оқу",
    "desc": "Диагностика және қайталау",
    "emoji": "🧠",
    "access": "public"
  },
  {
    "id": "pisa",
    "name": "CHEM PISA",
    "title": "Функционалдық сауаттылық",
    "desc": "15 есеп · өзіндік тексеру",
    "emoji": "🌍",
    "access": "public"
  },
  {
    "id": "molecule",
    "name": "CHEM MOLECULE 3D",
    "title": "Молекула конструкторы",
    "desc": "13 модель · PNG",
    "emoji": "⚛️",
    "access": "public"
  },
  {
    "id": "reaction",
    "name": "CHEM REACTION ENGINE",
    "title": "Реакция симуляторы",
    "desc": "5 оқу реакциясы",
    "emoji": "🧪",
    "access": "public"
  },
  {
    "id": "tutor",
    "name": "CHEM AI TUTOR",
    "title": "Химия көмекшісі",
    "desc": "Офлайн түсіндірме",
    "emoji": "🤖",
    "access": "public"
  },
  {
    "id": "universe",
    "name": "CHEM UNIVERSE",
    "title": "Химиялық әлемдер",
    "desc": "12 әлем · 36 миссия",
    "emoji": "🪐",
    "access": "public"
  },
  {
    "id": "offline",
    "name": "CHEM OFFLINE",
    "title": "Интернетсіз оқу",
    "desc": "HTML сабақтар",
    "emoji": "📥",
    "access": "public"
  },
  {
    "id": "studio",
    "name": "CHEM STUDIO PRO",
    "title": "Мұғалім студиясы",
    "desc": "5 өңделетін құжат түрі",
    "emoji": "📝",
    "access": "teacher"
  },
  {
    "id": "report",
    "name": "CHEM ID / ANALYTICS",
    "title": "Жеке нәтиже және есеп",
    "desc": "Аккаунт қажет · серверлік сынақ алда",
    "emoji": "📊",
    "access": "account"
  },
  {
    "id": "live",
    "name": "CHEM LIVE",
    "title": "Сыныптық ойын",
    "desc": "Серверлік интеграция әлі қажет",
    "emoji": "🎮",
    "access": "account"
  }
] as const;
export function learningModule(value: string | null | undefined): string { return LEARNING_MODULES.some(m=>m.id===value)?value!:''; }
