/* © 2026 CHEM AI CRUSH 8.0 — Автор: Нұрахмет Таңшолпан Серікқызы. Барлық құқықтар қорғалған. */

export interface CurriculumTopic {
  id: string;
  quarter: number;
  unitTitle: string;
  topicTitle: string;
  learningObjectiveCode: string;
  learningObjectiveText: string;
  keyConcepts: string[];
}

export interface GradeCurriculum {
  grade: number;
  track: 'zhmb' | 'qgb' | 'general';
  trackLabel: string;
  topics: CurriculumTopic[];
}

export const CHEMISTRY_CURRICULUM_DB: GradeCurriculum[] = [
  {
    grade: 7,
    track: 'general',
    trackLabel: 'Жалпы білім беру',
    topics: [
      {
        id: 'g7-q1-1',
        quarter: 1,
        unitTitle: '7.1А Химия — табиғат туралы ғылым. Заттар және қоспалар',
        topicTitle: 'Таза заттар мен қоспалар. Қоспаларды бөлу әдістері',
        learningObjectiveCode: '7.1.1.1',
        learningObjectiveText: '«Таза зат» және «қоспа» ұғымдарын ғылыми тұрғыдан ажырату және мысал келтіру',
        keyConcepts: ['Таза зат', 'Қоспа', 'Біртекті қоспа', 'Әртекті қоспа', 'Сүзу', 'Буландыру'],
      },
      {
        id: 'g7-q1-2',
        quarter: 1,
        unitTitle: '7.1А Химия — табиғат туралы ғылым. Заттар және қоспалар',
        topicTitle: 'Физикалық және химиялық құбылыстар',
        learningObjectiveCode: '7.1.1.2',
        learningObjectiveText: 'Физикалық және химиялық құбылыстарды ажырату, белгілерін сипаттау',
        keyConcepts: ['Физикалық құбылыс', 'Химиялық құбылыс', 'Жану', 'Балқу', 'Тұнба түзілу'],
      },
      {
        id: 'g7-q2-1',
        quarter: 2,
        unitTitle: '7.2А Атомдар. Молекулалар. Заттар',
        topicTitle: 'Атомдар мен молекулалар. Жай және күрделі заттар',
        learningObjectiveCode: '7.2.1.1',
        learningObjectiveText: 'Атом және молекула ұғымдарын түсіну, жай және күрделі заттарды ажырату',
        keyConcepts: ['Атом', 'Молекула', 'Жай зат', 'Күрделі зат', 'Химиялық элемент'],
      },
    ],
  },
  {
    grade: 8,
    track: 'general',
    trackLabel: 'Жалпы білім беру',
    topics: [
      {
        id: 'g8-q1-1',
        quarter: 1,
        unitTitle: '8.1А Стехиометрия және зат мөлшері',
        topicTitle: 'Зат мөлшері. Моль. Авогадро саны',
        learningObjectiveCode: '8.1.1.2',
        learningObjectiveText: 'Зат мөлшерінің өлшем бірлігі — моль және Авогадро тұрақтысын (Na = 6.02 · 10²³ моль⁻¹) түсіну және есептер шығаруда қолдану',
        keyConcepts: ['Зат мөлшері (n)', 'Моль', 'Авогадро тұрақтысы', 'Бөлшектер саны (N)'],
      },
      {
        id: 'g8-q1-2',
        quarter: 1,
        unitTitle: '8.1А Стехиометрия және зат мөлшері',
        topicTitle: 'Молярлық масса. Газдардың молярлық көлемі',
        learningObjectiveCode: '8.1.1.3',
        learningObjectiveText: 'Молярлық масса (M, г/моль) пен газдардың молярлық көлемін (Vm, л/моль, қ.ж.) есептеулерде пайдалану',
        keyConcepts: ['Молярлық масса', 'Молярлық көлем', 'Қалыпты жағдай', 'Тығыздық'],
      },
      {
        id: 'g8-q2-1',
        quarter: 2,
        unitTitle: '8.2А Химиялық реакциялардың түрлері',
        topicTitle: 'Химиялық реакциялардың жіктелуі: қосылу, айырылу, орынбасу, алмасу',
        learningObjectiveCode: '8.2.1.1',
        learningObjectiveText: 'Химиялық реакциялардың түрлерін жіктеу және реакция теңдеулерін теңестіру',
        keyConcepts: ['Қосылу реакциясы', 'Айырылу реакциясы', 'Орынбасу реакциясы', 'Алмасу реакциясы'],
      },
    ],
  },
  {
    grade: 9,
    track: 'general',
    trackLabel: 'Жалпы білім беру',
    topics: [
      {
        id: 'g9-q1-1',
        quarter: 1,
        unitTitle: '9.1А Бейорганикалық қосылыстардың қасиеттері',
        topicTitle: 'Қышқылдар, негіздер, оксидтер және тұздардың өзара әрекеттесуі',
        learningObjectiveCode: '9.2.1.1',
        learningObjectiveText: 'Бейорганикалық қосылыстардың негізгі кластары арасындағы генетикалық байланысты сипаттау және реакция теңдеулерін жазу',
        keyConcepts: ['Генетикалық байланыс', 'Бейорганикалық кластар', 'Бейтараптану', 'Тұз түзілу'],
      },
      {
        id: 'g9-q2-1',
        quarter: 2,
        unitTitle: '9.2А Химиялық реакциялардың жылдамдығы',
        topicTitle: 'Химиялық реакция жылдамдығына әсер етуші факторлар',
        learningObjectiveCode: '9.3.1.2',
        learningObjectiveText: 'Температура, концентрация, катализатор және беткі ауданның реакция жылдамдығына әсерін түсіндіру',
        keyConcepts: ['Реакция жылдамдығы', 'Катализатор', 'Ингибитор', 'Вант-Гофф ережесі'],
      },
    ],
  },
  {
    grade: 10,
    track: 'zhmb',
    trackLabel: 'ЖМБ (Жаратылыстану-математикалық бағыт)',
    topics: [
      {
        id: 'g10z-q1-1',
        quarter: 1,
        unitTitle: '10.1А Органикалық химияға кіріспе',
        topicTitle: 'Органикалық қосылыстардың құрылыс теориясы',
        learningObjectiveCode: '10.4.1.2',
        learningObjectiveText: 'А.М. Бутлеровтың органикалық қосылыстардың химиялық құрылыс теориясының негізгі қағидаларын түсіндіру',
        keyConcepts: ['Құрылыс теориясы', 'Изомерия', 'Гомологтар', 'Гибридтену'],
      },
      {
        id: 'g10z-q2-1',
        quarter: 2,
        unitTitle: '10.2А Қанықпаған көмірсутектер',
        topicTitle: 'Алкендер және диендердің химиялық қасиеттері',
        learningObjectiveCode: '10.4.2.3',
        learningObjectiveText: 'Алкендердің электрофилді қосылу және полимерлену реакцияларын сипаттау',
        keyConcepts: ['Алкен', 'Диен', 'Марковников ережесі', 'Полимерлеу'],
      },
    ],
  },
  {
    grade: 11,
    track: 'zhmb',
    trackLabel: 'ЖМБ (Жаратылыстану-математикалық бағыт)',
    topics: [
      {
        id: 'g11z-q1-1',
        quarter: 1,
        unitTitle: '11.1А Химиялық термодинамика және кинетика',
        topicTitle: 'Энтальпия және энтропия. Гиббс энергиясы',
        learningObjectiveCode: '11.3.1.1',
        learningObjectiveText: 'Химиялық реакциялардың термодинамикалық мүмкіндігін Гиббс энергиясы арқылы бағалау',
        keyConcepts: ['Энтальпия (ΔH)', 'Энтропия (ΔS)', 'Гиббс энергиясы (ΔG)', 'Экзотермиялық'],
      },
      {
        id: 'g11z-q2-1',
        quarter: 2,
        unitTitle: '11.2А Электрохимия негіздері',
        topicTitle: 'Электродтық потенциалдар және гальвани элементі',
        learningObjectiveCode: '11.4.2.1',
        learningObjectiveText: 'Стандартты электродтық потенциалдарды қолданып гальвани элементінің ЭҚК есептеу',
        keyConcepts: ['Гальвани элементі', 'Электродтық потенциал', 'ЭҚК', 'Катод пен Анод'],
      },
    ],
  },
];
