import { useState, useEffect, useCallback, useMemo } from "react";

// ─── STORAGE HELPERS ───
const STORE_KEY = "vshape-tracker-data";

const defaultProfile = {
  name: "",
  height: 182,
  startWeight: 91,
  currentWeight: 91,
  age: 22,
  targetWeight: 83,
  phase: "cutting",
};

const defaultSupplements = [
  { id: "creatine", name: "Креатин моногидрат", dose: "5 г/день", active: true, icon: "💪" },
  { id: "whey", name: "Протеин сывороточный", dose: "2 порции/день", active: true, icon: "🥛" },
  { id: "casein", name: "Казеин (на ночь)", dose: "30 г", active: false, icon: "🌙" },
  { id: "caffeine", name: "Кофеин", dose: "200 мг до тренировки", active: false, icon: "☕" },
  { id: "vitd", name: "Витамин D3", dose: "2000-4000 МЕ", active: false, icon: "☀️" },
  { id: "omega3", name: "Омега-3", dose: "1-2 г EPA+DHA", active: false, icon: "🐟" },
  { id: "magnesium", name: "Магний", dose: "400 мг", active: false, icon: "💊" },
  { id: "zinc", name: "Цинк", dose: "25 мг", active: false, icon: "🔬" },
];

const workoutProgram = {
  A: {
    name: "Спина + Плечи + Бицепс",
    emoji: "🔙",
    color: "#E94560",
    exercises: [
      { id: "pullup", name: "Подтягивания (гравитрон/резинка)", sets: 4, repsMin: 8, repsMax: 10, weight: 0, rest: 90 },
      { id: "latpull", name: "Тяга верхнего блока", sets: 4, repsMin: 10, repsMax: 12, weight: 45, rest: 90 },
      { id: "cablerow", name: "Тяга горизонтального блока", sets: 3, repsMin: 10, repsMax: 12, weight: 40, rest: 90 },
      { id: "dbrow", name: "Тяга гантели в наклоне", sets: 3, repsMin: 10, repsMax: 12, weight: 16, rest: 60 },
      { id: "shoulderpress", name: "Жим гантелей сидя", sets: 4, repsMin: 10, repsMax: 12, weight: 14, rest: 90 },
      { id: "lateralraise", name: "Махи в стороны", sets: 4, repsMin: 12, repsMax: 15, weight: 8, rest: 60 },
      { id: "uprightrow", name: "Тяга к подбородку шир. хватом", sets: 3, repsMin: 12, repsMax: 12, weight: 25, rest: 60 },
      { id: "bicep", name: "Сгибания на бицепс (штанга)", sets: 3, repsMin: 10, repsMax: 12, weight: 25, rest: 60 },
    ],
  },
  B: {
    name: "Грудь + Трицепс + Плечи",
    emoji: "🏋️",
    color: "#0F3460",
    exercises: [
      { id: "bench", name: "Жим штанги лёжа", sets: 4, repsMin: 8, repsMax: 10, weight: 45, rest: 120 },
      { id: "inclinedb", name: "Жим гантелей наклонная", sets: 3, repsMin: 10, repsMax: 12, weight: 16, rest: 90 },
      { id: "flyes", name: "Сведение рук (кроссовер/бабочка)", sets: 3, repsMin: 12, repsMax: 15, weight: 20, rest: 60 },
      { id: "skullcrusher", name: "Французский жим", sets: 3, repsMin: 10, repsMax: 12, weight: 25, rest: 60 },
      { id: "triceppush", name: "Разгибания на блоке", sets: 3, repsMin: 12, repsMax: 15, weight: 30, rest: 60 },
      { id: "lateralraise2", name: "Махи в стороны", sets: 3, repsMin: 15, repsMax: 15, weight: 8, rest: 45 },
    ],
  },
  C: {
    name: "Ноги + Кор",
    emoji: "🦵",
    color: "#16C79A",
    exercises: [
      { id: "squat", name: "Приседания со штангой", sets: 4, repsMin: 8, repsMax: 10, weight: 60, rest: 120 },
      { id: "legpress", name: "Жим ногами", sets: 3, repsMin: 10, repsMax: 12, weight: 100, rest: 90 },
      { id: "rdl", name: "Румынская тяга", sets: 4, repsMin: 10, repsMax: 12, weight: 40, rest: 90 },
      { id: "legext", name: "Разгибание ног", sets: 3, repsMin: 12, repsMax: 15, weight: 60, rest: 60 },
      { id: "legcurl", name: "Сгибание ног лёжа", sets: 3, repsMin: 12, repsMax: 15, weight: 40, rest: 60 },
      { id: "calfraise", name: "Подъёмы на носки", sets: 4, repsMin: 15, repsMax: 20, weight: 40, rest: 45 },
      { id: "plank", name: "Планка", sets: 3, repsMin: 45, repsMax: 60, weight: 0, rest: 45 },
    ],
  },
};

const mealTemplates = {
  training: [
    { name: "3 белка + 2 яйца + шпинат + тост", cal: 340, protein: 32, fat: 14, carbs: 22 },
    { name: "Творог 0-2% 250г + корица", cal: 200, protein: 40, fat: 3, carbs: 8 },
    { name: "Куриная грудка 250г + овощи + рис 100г", cal: 440, protein: 55, fat: 6, carbs: 35 },
    { name: "Протеин 30г + яблоко", cal: 210, protein: 27, fat: 2, carbs: 22 },
    { name: "Протеин 30г + банан", cal: 240, protein: 27, fat: 2, carbs: 28 },
    { name: "Рыба 250г + гречка 100г + салат", cal: 420, protein: 50, fat: 6, carbs: 38 },
    { name: "Казеин 30г / творог 200г", cal: 180, protein: 34, fat: 2, carbs: 6 },
  ],
  rest: [
    { name: "3 белка + 2 яйца + овощи", cal: 280, protein: 30, fat: 14, carbs: 8 },
    { name: "Творог 0-2% 250г + ягоды", cal: 220, protein: 40, fat: 3, carbs: 14 },
    { name: "Индейка 250г + брокколи + рис 80г", cal: 400, protein: 52, fat: 6, carbs: 28 },
    { name: "Протеин 30г + огурец", cal: 140, protein: 27, fat: 1, carbs: 5 },
    { name: "Говядина 200г + салат + масло 1ч.л.", cal: 380, protein: 46, fat: 16, carbs: 8 },
    { name: "Казеин 30г / творог 200г", cal: 180, protein: 34, fat: 2, carbs: 6 },
  ],
};

const foodDatabase = [
  { name: "Куриная грудка 100г", cal: 165, protein: 31, fat: 3.6, carbs: 0 },
  { name: "Яйцо 1шт", cal: 78, protein: 6, fat: 5, carbs: 0.6 },
  { name: "Яичный белок 1шт", cal: 17, protein: 3.6, fat: 0, carbs: 0.2 },
  { name: "Творог 0% 100г", cal: 71, protein: 18, fat: 0.1, carbs: 3.3 },
  { name: "Творог 5% 100г", cal: 121, protein: 17, fat: 5, carbs: 3 },
  { name: "Рис варёный 100г", cal: 130, protein: 2.7, fat: 0.3, carbs: 28 },
  { name: "Гречка варёная 100г", cal: 110, protein: 4.2, fat: 1.1, carbs: 21 },
  { name: "Овсянка сухая 100г", cal: 380, protein: 13, fat: 6.5, carbs: 66 },
  { name: "Банан 1шт", cal: 105, protein: 1.3, fat: 0.4, carbs: 27 },
  { name: "Яблоко 1шт", cal: 72, protein: 0.4, fat: 0.2, carbs: 19 },
  { name: "Протеин (порция 30г)", cal: 120, protein: 24, fat: 1.5, carbs: 3 },
  { name: "Тунец в с/с 100г", cal: 116, protein: 26, fat: 1, carbs: 0 },
  { name: "Тилапия 100г", cal: 96, protein: 20, fat: 1.7, carbs: 0 },
  { name: "Говядина нежирная 100г", cal: 187, protein: 26, fat: 9, carbs: 0 },
  { name: "Индейка грудка 100г", cal: 157, protein: 30, fat: 3.2, carbs: 0 },
  { name: "Хлеб 1 кусок", cal: 79, protein: 2.7, fat: 1, carbs: 15 },
  { name: "Сыр 30г", cal: 110, protein: 7, fat: 9, carbs: 0.4 },
  { name: "Орехи 30г", cal: 185, protein: 5, fat: 16, carbs: 6 },
  { name: "Оливковое масло 1ч.л.", cal: 40, protein: 0, fat: 4.5, carbs: 0 },
  { name: "Брокколи 100г", cal: 34, protein: 2.8, fat: 0.4, carbs: 7 },
  { name: "Молоко 200мл", cal: 100, protein: 6.4, fat: 3.6, carbs: 9.4 },
  { name: "Казеин (порция 30г)", cal: 120, protein: 24, fat: 1, carbs: 3 },
];

const getToday = () => new Date().toISOString().split("T")[0];

const loadData = () => {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
};

const defaultData = () => ({
  profile: { ...defaultProfile },
  supplements: defaultSupplements.map(s => ({ ...s })),
  exerciseProgress: {},
  weightLog: [],
  nutritionLog: {},
  workoutLog: {},
  workoutRotation: ["A", "B", "C"],
  nextWorkoutIndex: 0,
});

// ─── MAIN APP ───
export default function FitnessTracker() {
  const [data, setData] = useState(() => loadData() || defaultData());
  const [tab, setTab] = useState("dashboard");
  const [modal, setModal] = useState(null);

  const save = useCallback((newData) => {
    setData(newData);
    try { localStorage.setItem(STORE_KEY, JSON.stringify(newData)); } catch {}
  }, []);

  const update = useCallback((key, val) => {
    const d = { ...data, [key]: typeof val === "function" ? val(data[key]) : val };
    save(d);
  }, [data, save]);

  const today = getToday();
  const isTrainingDay = !!data.workoutLog[today];
  const todayNutrition = data.nutritionLog[today] || [];

  const macroTotals = useMemo(() => {
    const t = { cal: 0, protein: 0, fat: 0, carbs: 0 };
    todayNutrition.forEach(m => { t.cal += m.cal; t.protein += m.protein; t.fat += m.fat; t.carbs += m.carbs; });
    return t;
  }, [todayNutrition]);

  const targets = isTrainingDay
    ? { cal: 2030, protein: 265, fat: 35, carbs: 159 }
    : { cal: 1600, protein: 229, fat: 42, carbs: 69 };

  const todayWorkoutType = data.workoutLog[today]?.type;

  const getNextWorkout = () => {
    const idx = data.nextWorkoutIndex % data.workoutRotation.length;
    return data.workoutRotation[idx];
  };

  // ─── STYLES ───
  const theme = {
    bg: "#0D0D0D",
    card: "#161620",
    cardHover: "#1C1C2E",
    accent: "#E94560",
    accentSoft: "rgba(233,69,96,0.15)",
    blue: "#0F3460",
    green: "#16C79A",
    greenSoft: "rgba(22,199,154,0.15)",
    yellow: "#F5A623",
    yellowSoft: "rgba(245,166,35,0.15)",
    text: "#F0F0F5",
    textDim: "#8888AA",
    border: "#2A2A3E",
  };

  return (
    <div style={{
      minHeight: "100vh", background: theme.bg, color: theme.text,
      fontFamily: "'JetBrains Mono', 'SF Mono', 'Fira Code', monospace",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: ${theme.bg}; }
        ::-webkit-scrollbar-thumb { background: ${theme.border}; border-radius: 3px; }
        input, select { font-family: inherit; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        .card-hover { transition: all 0.2s ease; }
        .card-hover:hover { transform: translateY(-2px); box-shadow: 0 8px 32px rgba(0,0,0,0.3); }
      `}</style>

      {/* HEADER */}
      <div style={{
        background: `linear-gradient(135deg, ${theme.card} 0%, ${theme.bg} 100%)`,
        borderBottom: `1px solid ${theme.border}`,
        padding: "16px 20px",
        position: "sticky", top: 0, zIndex: 100,
        backdropFilter: "blur(20px)",
      }}>
        <div style={{ maxWidth: 800, margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 24 }}>⚡</span>
            <div>
              <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 18, letterSpacing: "-0.02em" }}>V-SHAPE</div>
              <div style={{ fontSize: 10, color: theme.textDim, letterSpacing: "0.1em", textTransform: "uppercase" }}>Фаза 1 · Сушка</div>
            </div>
          </div>
          <div style={{ fontSize: 12, color: theme.textDim }}>{new Date().toLocaleDateString("ru-RU", { weekday: "short", day: "numeric", month: "short" })}</div>
        </div>
      </div>

      {/* TABS */}
      <div style={{
        display: "flex", gap: 0, maxWidth: 800, margin: "0 auto",
        borderBottom: `1px solid ${theme.border}`, background: theme.card,
        overflow: "auto",
      }}>
        {[
          { id: "dashboard", label: "Обзор", icon: "📊" },
          { id: "workout", label: "Тренировка", icon: "💪" },
          { id: "nutrition", label: "Питание", icon: "🍽️" },
          { id: "progress", label: "Прогресс", icon: "📈" },
          { id: "supplements", label: "Добавки", icon: "💊" },
          { id: "settings", label: "⚙️", icon: "" },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, padding: "12px 8px", border: "none", cursor: "pointer",
            background: tab === t.id ? theme.accentSoft : "transparent",
            color: tab === t.id ? theme.accent : theme.textDim,
            borderBottom: tab === t.id ? `2px solid ${theme.accent}` : "2px solid transparent",
            fontSize: 11, fontFamily: "inherit", fontWeight: tab === t.id ? 600 : 400,
            transition: "all 0.2s", whiteSpace: "nowrap",
          }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* CONTENT */}
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "16px 16px 100px" }}>
        {tab === "dashboard" && <Dashboard data={data} update={update} macroTotals={macroTotals} targets={targets}
          isTrainingDay={isTrainingDay} todayWorkoutType={todayWorkoutType} getNextWorkout={getNextWorkout}
          theme={theme} setTab={setTab} today={today} />}
        {tab === "workout" && <WorkoutTab data={data} update={update} save={save} theme={theme}
          today={today} getNextWorkout={getNextWorkout} workoutProgram={workoutProgram} setModal={setModal} />}
        {tab === "nutrition" && <NutritionTab data={data} update={update} theme={theme}
          today={today} macroTotals={macroTotals} targets={targets} isTrainingDay={isTrainingDay} setModal={setModal} />}
        {tab === "progress" && <ProgressTab data={data} update={update} theme={theme} />}
        {tab === "supplements" && <SupplementsTab data={data} update={update} theme={theme} />}
        {tab === "settings" && <SettingsTab data={data} update={update} save={save} theme={theme} />}
      </div>

      {/* MODAL */}
      {modal && (
        <div style={{
          position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", zIndex: 200,
          display: "flex", alignItems: "flex-end", justifyContent: "center",
        }} onClick={() => setModal(null)}>
          <div style={{
            background: theme.card, borderRadius: "16px 16px 0 0", width: "100%", maxWidth: 800,
            maxHeight: "80vh", overflow: "auto", padding: 20, animation: "slideUp 0.3s ease",
            border: `1px solid ${theme.border}`,
          }} onClick={e => e.stopPropagation()}>
            {modal}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── DASHBOARD ───
function Dashboard({ data, macroTotals, targets, isTrainingDay, todayWorkoutType, getNextWorkout, theme, setTab, today }) {
  const weightDiff = data.profile.startWeight - data.profile.currentWeight;
  const toTarget = data.profile.currentWeight - data.profile.targetWeight;
  const progressPct = Math.min(100, Math.round((weightDiff / (data.profile.startWeight - data.profile.targetWeight)) * 100));

  return (
    <div style={{ animation: "fadeIn 0.4s ease" }}>
      {/* Weight card */}
      <div className="card-hover" style={{
        background: `linear-gradient(135deg, ${theme.card}, ${theme.bg})`,
        border: `1px solid ${theme.border}`, borderRadius: 16, padding: 20, marginBottom: 12,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>Текущий вес</div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 40, fontWeight: 700 }}>
              {data.profile.currentWeight}<span style={{ fontSize: 18, color: theme.textDim, marginLeft: 4 }}>кг</span>
            </div>
          </div>
          <div style={{ textAlign: "right" }}>
            {weightDiff > 0 && <div style={{ color: theme.green, fontSize: 14, fontWeight: 600 }}>-{weightDiff.toFixed(1)} кг</div>}
            <div style={{ fontSize: 11, color: theme.textDim }}>до цели: {toTarget.toFixed(1)} кг</div>
          </div>
        </div>
        <div style={{ background: theme.bg, borderRadius: 8, height: 8, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${Math.max(0, progressPct)}%`, background: `linear-gradient(90deg, ${theme.accent}, ${theme.green})`, borderRadius: 8, transition: "width 0.5s" }} />
        </div>
        <div style={{ fontSize: 10, color: theme.textDim, marginTop: 6, textAlign: "right" }}>{Math.max(0, progressPct)}% пройдено</div>
      </div>

      {/* Today status */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
        <div className="card-hover" onClick={() => setTab("workout")} style={{
          background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 16, cursor: "pointer",
        }}>
          <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>
            {todayWorkoutType ? "Сегодня" : "Следующая"}
          </div>
          {todayWorkoutType ? (
            <>
              <div style={{ fontSize: 20, marginBottom: 4 }}>{workoutProgram[todayWorkoutType].emoji}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: workoutProgram[todayWorkoutType].color }}>{workoutProgram[todayWorkoutType].name}</div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 20, marginBottom: 4 }}>{workoutProgram[getNextWorkout()].emoji}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: workoutProgram[getNextWorkout()].color }}>День {getNextWorkout()}</div>
              <div style={{ fontSize: 11, color: theme.textDim }}>{workoutProgram[getNextWorkout()].name}</div>
            </>
          )}
        </div>

        <div className="card-hover" onClick={() => setTab("nutrition")} style={{
          background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 16, cursor: "pointer",
        }}>
          <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Калории</div>
          <div style={{ fontFamily: "'Space Grotesk'", fontSize: 28, fontWeight: 700, color: macroTotals.cal > targets.cal ? theme.accent : theme.green }}>
            {macroTotals.cal}
          </div>
          <div style={{ fontSize: 11, color: theme.textDim }}>/ {targets.cal} ккал</div>
        </div>
      </div>

      {/* Macros */}
      <div style={{
        background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 16, marginBottom: 12,
      }}>
        <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>Макронутриенты</div>
        {[
          { label: "Белок", val: macroTotals.protein, target: targets.protein, unit: "г", color: theme.accent },
          { label: "Жиры", val: macroTotals.fat, target: targets.fat, unit: "г", color: theme.yellow },
          { label: "Углеводы", val: macroTotals.carbs, target: targets.carbs, unit: "г", color: theme.blue },
        ].map((m, i) => (
          <div key={i} style={{ marginBottom: i < 2 ? 12 : 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
              <span style={{ color: m.color, fontWeight: 500 }}>{m.label}</span>
              <span>{m.val}{m.unit} / {m.target}{m.unit}</span>
            </div>
            <div style={{ background: theme.bg, borderRadius: 4, height: 6, overflow: "hidden" }}>
              <div style={{
                height: "100%", width: `${Math.min(100, (m.val / m.target) * 100)}%`,
                background: m.val > m.target * 1.1 ? theme.accent : m.color, borderRadius: 4, transition: "width 0.3s",
              }} />
            </div>
          </div>
        ))}
      </div>

      {/* Active supplements */}
      <div style={{
        background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 16,
      }}>
        <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>Добавки сегодня</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {data.supplements.filter(s => s.active).map(s => (
            <span key={s.id} style={{
              background: theme.accentSoft, color: theme.accent, fontSize: 11, padding: "4px 10px",
              borderRadius: 20, fontWeight: 500,
            }}>{s.icon} {s.name}</span>
          ))}
          {data.supplements.filter(s => s.active).length === 0 && (
            <span style={{ fontSize: 12, color: theme.textDim }}>Нет активных добавок</span>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── WORKOUT TAB ───
function WorkoutTab({ data, update, save, theme, today, getNextWorkout, workoutProgram: wp, setModal }) {
  const todayLog = data.workoutLog[today];
  const [activeWorkout, setActiveWorkout] = useState(todayLog?.type || null);
  const [exerciseLogs, setExerciseLogs] = useState(todayLog?.exercises || {});

  const startWorkout = (type) => {
    setActiveWorkout(type);
    const prog = data.exerciseProgress || {};
    const initial = {};
    wp[type].exercises.forEach(ex => {
      const p = prog[ex.id];
      const w = p?.weight ?? ex.weight;
      const rMin = p?.repsMin ?? ex.repsMin;
      initial[ex.id] = {
        sets: Array.from({ length: ex.sets }, () => ({ reps: rMin, weight: w, completed: false, failed: false })),
      };
    });
    setExerciseLogs(initial);
  };

  const updateSet = (exId, setIdx, field, value) => {
    setExerciseLogs(prev => {
      const n = { ...prev };
      n[exId] = { ...n[exId], sets: n[exId].sets.map((s, i) => i === setIdx ? { ...s, [field]: value } : s) };
      return n;
    });
  };

  const toggleFailed = (exId, setIdx) => {
    setExerciseLogs(prev => {
      const n = { ...prev };
      const s = n[exId].sets[setIdx];
      n[exId] = { ...n[exId], sets: n[exId].sets.map((st, i) => i === setIdx ? { ...st, failed: !st.failed, completed: !st.failed ? true : st.completed } : st) };
      return n;
    });
  };

  const finishWorkout = () => {
    const newProgress = { ...data.exerciseProgress };
    const recommendations = [];

    wp[activeWorkout].exercises.forEach(ex => {
      const log = exerciseLogs[ex.id];
      if (!log) return;
      const completedSets = log.sets.filter(s => s.completed);
      const failedSets = log.sets.filter(s => s.failed);
      const prev = newProgress[ex.id] || { weight: ex.weight, repsMin: ex.repsMin, repsMax: ex.repsMax };

      if (failedSets.length >= 2) {
        const newWeight = Math.max(0, prev.weight - 2.5);
        recommendations.push({ exercise: ex.name, type: "deload", msg: `Снижаем вес: ${prev.weight} → ${newWeight} кг. В следующий раз начинай с ${ex.repsMin} повторений.` });
        newProgress[ex.id] = { ...prev, weight: newWeight };
      } else if (failedSets.length === 1) {
        recommendations.push({ exercise: ex.name, type: "hold", msg: `Оставляем вес ${prev.weight} кг. Попробуй выполнить все подходы в следующий раз.` });
        newProgress[ex.id] = prev;
      } else if (completedSets.length === log.sets.length) {
        const avgReps = Math.round(completedSets.reduce((a, s) => a + s.reps, 0) / completedSets.length);
        if (avgReps >= ex.repsMax) {
          const newWeight = prev.weight + 2.5;
          recommendations.push({ exercise: ex.name, type: "progress", msg: `Отлично! Повышаем вес: ${prev.weight} → ${newWeight} кг. Начинай с ${ex.repsMin} повторений.` });
          newProgress[ex.id] = { ...prev, weight: newWeight };
        } else {
          recommendations.push({ exercise: ex.name, type: "reps", msg: `Хорошо! Оставляем ${prev.weight} кг. В следующий раз целься на ${avgReps + 1} повторений.` });
          newProgress[ex.id] = prev;
        }
      }
    });

    const nextIdx = (data.nextWorkoutIndex + 1) % data.workoutRotation.length;
    const newData = {
      ...data,
      exerciseProgress: newProgress,
      nextWorkoutIndex: nextIdx,
      workoutLog: { ...data.workoutLog, [today]: { type: activeWorkout, exercises: exerciseLogs, recommendations } },
    };
    save(newData);

    setModal(
      <div>
        <div style={{ fontFamily: "'Space Grotesk'", fontSize: 22, fontWeight: 700, marginBottom: 16 }}>🎉 Тренировка завершена!</div>
        {recommendations.map((r, i) => (
          <div key={i} style={{
            background: r.type === "progress" ? "rgba(22,199,154,0.1)" : r.type === "deload" ? "rgba(233,69,96,0.1)" : "rgba(245,166,35,0.1)",
            border: `1px solid ${r.type === "progress" ? "rgba(22,199,154,0.3)" : r.type === "deload" ? "rgba(233,69,96,0.3)" : "rgba(245,166,35,0.3)"}`,
            borderRadius: 8, padding: 12, marginBottom: 8,
          }}>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4 }}>
              {r.type === "progress" ? "📈" : r.type === "deload" ? "📉" : "🔄"} {r.exercise}
            </div>
            <div style={{ fontSize: 12, color: theme.textDim }}>{r.msg}</div>
          </div>
        ))}
        {recommendations.length === 0 && <div style={{ fontSize: 13, color: theme.textDim }}>Отмечай подходы как выполненные или проваленные для получения рекомендаций!</div>}
      </div>
    );
  };

  if (!activeWorkout) {
    return (
      <div style={{ animation: "fadeIn 0.4s ease" }}>
        <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 16 }}>Выбери тренировку</div>
        {["A", "B", "C"].map(type => (
          <div key={type} className="card-hover" onClick={() => startWorkout(type)} style={{
            background: theme.card, border: `1px solid ${getNextWorkout() === type ? wp[type].color : theme.border}`,
            borderRadius: 12, padding: 16, marginBottom: 10, cursor: "pointer",
            boxShadow: getNextWorkout() === type ? `0 0 20px ${wp[type].color}22` : "none",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 28 }}>{wp[type].emoji}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, color: wp[type].color, marginBottom: 2 }}>День {type}</div>
                <div style={{ fontSize: 12, color: theme.textDim }}>{wp[type].name}</div>
                <div style={{ fontSize: 11, color: theme.textDim, marginTop: 2 }}>{wp[type].exercises.length} упражнений</div>
              </div>
              {getNextWorkout() === type && (
                <span style={{ background: wp[type].color, color: "#fff", fontSize: 10, padding: "3px 8px", borderRadius: 10, fontWeight: 600 }}>СЛЕД.</span>
              )}
            </div>
          </div>
        ))}

        {/* Past workout recommendations */}
        {todayLog?.recommendations?.length > 0 && (
          <div style={{ marginTop: 20 }}>
            <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 12 }}>Рекомендации от прошлой тренировки</div>
            {todayLog.recommendations.map((r, i) => (
              <div key={i} style={{
                background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 8, padding: 12, marginBottom: 6, fontSize: 12,
              }}>
                <span style={{ fontWeight: 600 }}>{r.exercise}:</span> <span style={{ color: theme.textDim }}>{r.msg}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  const exercises = wp[activeWorkout].exercises;

  return (
    <div style={{ animation: "fadeIn 0.4s ease" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <div>
          <span style={{ fontSize: 20, marginRight: 8 }}>{wp[activeWorkout].emoji}</span>
          <span style={{ fontFamily: "'Space Grotesk'", fontWeight: 700, color: wp[activeWorkout].color }}>День {activeWorkout}</span>
        </div>
        <button onClick={() => { setActiveWorkout(null); setExerciseLogs({}); }} style={{
          background: "transparent", border: `1px solid ${theme.border}`, color: theme.textDim,
          padding: "6px 12px", borderRadius: 8, cursor: "pointer", fontSize: 11, fontFamily: "inherit",
        }}>Отмена</button>
      </div>

      {exercises.map((ex, ei) => {
        const log = exerciseLogs[ex.id];
        if (!log) return null;
        const prog = data.exerciseProgress?.[ex.id];
        const currentWeight = prog?.weight ?? ex.weight;

        return (
          <div key={ex.id} style={{
            background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12,
            padding: 14, marginBottom: 10, animation: `fadeIn 0.4s ease ${ei * 0.05}s both`,
          }}>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 2 }}>{ex.name}</div>
            <div style={{ fontSize: 11, color: theme.textDim, marginBottom: 10 }}>
              {ex.sets}×{ex.repsMin}{ex.repsMin !== ex.repsMax ? `-${ex.repsMax}` : ""} · {currentWeight > 0 ? `${currentWeight} кг` : "Свой вес"} · Отдых {ex.rest}с
            </div>

            {log.sets.map((s, si) => (
              <div key={si} style={{
                display: "flex", alignItems: "center", gap: 8, marginBottom: 6,
                padding: "6px 8px", borderRadius: 6,
                background: s.failed ? "rgba(233,69,96,0.08)" : s.completed ? "rgba(22,199,154,0.08)" : "transparent",
              }}>
                <span style={{ fontSize: 11, color: theme.textDim, width: 16 }}>{si + 1}</span>
                <input type="number" value={s.weight} onChange={e => updateSet(ex.id, si, "weight", Number(e.target.value))}
                  style={{ width: 60, background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: 6, padding: "4px 6px", color: theme.text, fontSize: 12, textAlign: "center", fontFamily: "inherit" }}
                  placeholder="кг" />
                <span style={{ fontSize: 10, color: theme.textDim }}>кг</span>
                <span style={{ color: theme.textDim, fontSize: 10 }}>×</span>
                <input type="number" value={s.reps} onChange={e => updateSet(ex.id, si, "reps", Number(e.target.value))}
                  style={{ width: 44, background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: 6, padding: "4px 6px", color: theme.text, fontSize: 12, textAlign: "center", fontFamily: "inherit" }} />

                <button onClick={() => updateSet(ex.id, si, "completed", !s.completed)} style={{
                  width: 28, height: 28, borderRadius: 6, border: "none", cursor: "pointer", fontSize: 14,
                  background: s.completed && !s.failed ? theme.green : theme.bg, color: s.completed && !s.failed ? "#fff" : theme.textDim,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>✓</button>

                <button onClick={() => toggleFailed(ex.id, si)} style={{
                  width: 28, height: 28, borderRadius: 6, border: "none", cursor: "pointer", fontSize: 12,
                  background: s.failed ? theme.accent : theme.bg, color: s.failed ? "#fff" : theme.textDim,
                  display: "flex", alignItems: "center", justifyContent: "center",
                }}>✗</button>
              </div>
            ))}
          </div>
        );
      })}

      <button onClick={finishWorkout} style={{
        width: "100%", padding: 14, borderRadius: 12, border: "none", cursor: "pointer",
        background: `linear-gradient(135deg, ${wp[activeWorkout].color}, ${theme.accent})`,
        color: "#fff", fontFamily: "'Space Grotesk'", fontWeight: 700, fontSize: 15, marginTop: 8,
      }}>Завершить тренировку</button>
    </div>
  );
}

// ─── NUTRITION TAB ───
function NutritionTab({ data, update, theme, today, macroTotals, targets, isTrainingDay, setModal }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [customMode, setCustomMode] = useState(false);
  const [custom, setCustom] = useState({ name: "", cal: 0, protein: 0, fat: 0, carbs: 0 });
  const [multiplier, setMultiplier] = useState(1);

  const todayMeals = data.nutritionLog[today] || [];

  const addFood = (food) => {
    const entry = {
      ...food,
      cal: Math.round(food.cal * multiplier),
      protein: Math.round(food.protein * multiplier * 10) / 10,
      fat: Math.round(food.fat * multiplier * 10) / 10,
      carbs: Math.round(food.carbs * multiplier * 10) / 10,
      time: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }),
    };
    const updated = { ...data.nutritionLog, [today]: [...todayMeals, entry] };
    update("nutritionLog", updated);
    setMultiplier(1);
    setSearchQuery("");
  };

  const removeFood = (idx) => {
    const updated = { ...data.nutritionLog, [today]: todayMeals.filter((_, i) => i !== idx) };
    update("nutritionLog", updated);
  };

  const addCustom = () => {
    if (!custom.name) return;
    addFood(custom);
    setCustom({ name: "", cal: 0, protein: 0, fat: 0, carbs: 0 });
    setCustomMode(false);
  };

  const addTemplate = (template) => {
    const updated = { ...data.nutritionLog, [today]: [...todayMeals, ...template.map(f => ({ ...f, time: new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) }))] };
    update("nutritionLog", updated);
  };

  const filtered = foodDatabase.filter(f => f.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const remaining = { cal: targets.cal - macroTotals.cal, protein: targets.protein - macroTotals.protein };

  return (
    <div style={{ animation: "fadeIn 0.4s ease" }}>
      {/* Macro overview */}
      <div style={{
        background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 16, marginBottom: 12,
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase" }}>
            {isTrainingDay ? "🏋️ Тренировочный день" : "🛋️ День отдыха"}
          </div>
          <div style={{ fontSize: 20, fontFamily: "'Space Grotesk'", fontWeight: 700 }}>
            <span style={{ color: macroTotals.cal > targets.cal ? theme.accent : theme.green }}>{macroTotals.cal}</span>
            <span style={{ fontSize: 13, color: theme.textDim }}> / {targets.cal}</span>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8 }}>
          {[
            { l: "Б", v: macroTotals.protein, t: targets.protein, c: theme.accent },
            { l: "Ж", v: macroTotals.fat, t: targets.fat, c: theme.yellow },
            { l: "У", v: macroTotals.carbs, t: targets.carbs, c: "#4A90D9" },
          ].map((m, i) => (
            <div key={i} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 11, color: m.c, fontWeight: 600, marginBottom: 2 }}>{m.l}</div>
              <div style={{ fontSize: 14, fontWeight: 600 }}>{m.v}<span style={{ fontSize: 10, color: theme.textDim }}>/{m.t}г</span></div>
            </div>
          ))}
        </div>
        {remaining.cal > 0 && (
          <div style={{ fontSize: 11, color: theme.textDim, marginTop: 8, textAlign: "center" }}>
            Осталось: {remaining.cal} ккал · {remaining.protein}г белка
          </div>
        )}
      </div>

      {/* Quick templates */}
      <div style={{ display: "flex", gap: 8, marginBottom: 12, overflow: "auto" }}>
        <button onClick={() => addTemplate(isTrainingDay ? mealTemplates.training : mealTemplates.rest)} style={{
          background: theme.accentSoft, color: theme.accent, border: "none", padding: "8px 14px",
          borderRadius: 20, cursor: "pointer", fontSize: 11, fontWeight: 600, fontFamily: "inherit", whiteSpace: "nowrap",
        }}>📋 Весь шаблон дня</button>
      </div>

      {/* Search / Add */}
      <div style={{
        background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 14, marginBottom: 12,
      }}>
        <div style={{ display: "flex", gap: 8, marginBottom: 10 }}>
          <button onClick={() => setCustomMode(false)} style={{
            flex: 1, padding: "6px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 11, fontFamily: "inherit",
            background: !customMode ? theme.accent : theme.bg, color: !customMode ? "#fff" : theme.textDim,
          }}>Из базы</button>
          <button onClick={() => setCustomMode(true)} style={{
            flex: 1, padding: "6px", borderRadius: 6, border: "none", cursor: "pointer", fontSize: 11, fontFamily: "inherit",
            background: customMode ? theme.accent : theme.bg, color: customMode ? "#fff" : theme.textDim,
          }}>Своё блюдо</button>
        </div>

        {!customMode ? (
          <>
            <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Поиск продукта..."
              style={{ width: "100%", background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: 8, padding: "8px 12px", color: theme.text, fontSize: 12, fontFamily: "inherit", marginBottom: 8 }} />
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 11, color: theme.textDim }}>Множитель:</span>
              {[0.5, 1, 1.5, 2, 2.5].map(m => (
                <button key={m} onClick={() => setMultiplier(m)} style={{
                  padding: "3px 8px", borderRadius: 4, border: "none", cursor: "pointer", fontSize: 10, fontFamily: "inherit",
                  background: multiplier === m ? theme.accent : theme.bg, color: multiplier === m ? "#fff" : theme.textDim,
                }}>×{m}</button>
              ))}
            </div>
            <div style={{ maxHeight: 200, overflow: "auto" }}>
              {(searchQuery ? filtered : foodDatabase).map((f, i) => (
                <div key={i} onClick={() => addFood(f)} style={{
                  display: "flex", justifyContent: "space-between", padding: "8px 6px", borderBottom: `1px solid ${theme.border}`,
                  cursor: "pointer", fontSize: 12, transition: "background 0.15s",
                }} onMouseEnter={e => e.currentTarget.style.background = theme.bg} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <span>{f.name}</span>
                  <span style={{ color: theme.textDim, whiteSpace: "nowrap", marginLeft: 8 }}>{Math.round(f.cal * multiplier)} · Б{Math.round(f.protein * multiplier)}</span>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <input value={custom.name} onChange={e => setCustom({ ...custom, name: e.target.value })} placeholder="Название" style={{ gridColumn: "1/-1", background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: 6, padding: "6px 10px", color: theme.text, fontSize: 12, fontFamily: "inherit" }} />
            {["cal", "protein", "fat", "carbs"].map(k => (
              <input key={k} type="number" value={custom[k] || ""} onChange={e => setCustom({ ...custom, [k]: Number(e.target.value) })}
                placeholder={{ cal: "Калории", protein: "Белок (г)", fat: "Жиры (г)", carbs: "Углеводы (г)" }[k]}
                style={{ background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: 6, padding: "6px 10px", color: theme.text, fontSize: 12, fontFamily: "inherit" }} />
            ))}
            <button onClick={addCustom} style={{
              gridColumn: "1/-1", padding: 8, borderRadius: 6, border: "none", cursor: "pointer",
              background: theme.accent, color: "#fff", fontSize: 12, fontWeight: 600, fontFamily: "inherit",
            }}>Добавить</button>
          </div>
        )}
      </div>

      {/* Today's log */}
      <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 8 }}>Съедено сегодня</div>
      {todayMeals.length === 0 && <div style={{ textAlign: "center", padding: 20, color: theme.textDim, fontSize: 12 }}>Пока ничего не добавлено</div>}
      {todayMeals.map((m, i) => (
        <div key={i} style={{
          background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 8,
          padding: "10px 12px", marginBottom: 6, display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, fontWeight: 500 }}>{m.name}</div>
            <div style={{ fontSize: 10, color: theme.textDim }}>{m.time} · {m.cal} ккал · Б{m.protein} Ж{m.fat} У{m.carbs}</div>
          </div>
          <button onClick={() => removeFood(i)} style={{
            background: "transparent", border: "none", color: theme.textDim, cursor: "pointer", fontSize: 14, padding: "4px 8px",
          }}>×</button>
        </div>
      ))}
    </div>
  );
}

// ─── PROGRESS TAB ───
function ProgressTab({ data, update, theme }) {
  const [newWeight, setNewWeight] = useState("");

  const addWeight = () => {
    if (!newWeight) return;
    const w = parseFloat(newWeight);
    const entry = { date: getToday(), weight: w };
    const log = [...(data.weightLog || []).filter(e => e.date !== getToday()), entry].sort((a, b) => a.date.localeCompare(b.date));
    update("weightLog", log);
    update("profile", { ...data.profile, currentWeight: w });
    setNewWeight("");
  };

  const weightLog = data.weightLog || [];
  const last7 = weightLog.slice(-7);
  const maxW = Math.max(...last7.map(e => e.weight), data.profile.startWeight);
  const minW = Math.min(...last7.map(e => e.weight), data.profile.targetWeight);
  const range = maxW - minW || 1;

  // Exercise progress
  const exerciseProgress = data.exerciseProgress || {};
  const allExercises = Object.entries(exerciseProgress).map(([id, p]) => {
    const found = Object.values(workoutProgram).flatMap(w => w.exercises).find(e => e.id === id);
    return found ? { ...found, currentWeight: p.weight } : null;
  }).filter(Boolean);

  return (
    <div style={{ animation: "fadeIn 0.4s ease" }}>
      {/* Weight logging */}
      <div style={{
        background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 16, marginBottom: 12,
      }}>
        <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>Записать вес</div>
        <div style={{ display: "flex", gap: 8 }}>
          <input type="number" step="0.1" value={newWeight} onChange={e => setNewWeight(e.target.value)} placeholder="Вес (кг)"
            style={{ flex: 1, background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: 8, padding: "8px 12px", color: theme.text, fontSize: 14, fontFamily: "inherit" }} />
          <button onClick={addWeight} style={{
            background: theme.accent, color: "#fff", border: "none", borderRadius: 8, padding: "8px 16px",
            cursor: "pointer", fontWeight: 600, fontSize: 13, fontFamily: "inherit",
          }}>+</button>
        </div>
      </div>

      {/* Weight chart (simple) */}
      {last7.length > 1 && (
        <div style={{
          background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 16, marginBottom: 12,
        }}>
          <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>График веса</div>
          <div style={{ height: 120, display: "flex", alignItems: "flex-end", gap: 4 }}>
            {last7.map((e, i) => {
              const h = ((e.weight - minW) / range) * 100;
              return (
                <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <span style={{ fontSize: 9, color: theme.textDim }}>{e.weight}</span>
                  <div style={{
                    width: "100%", height: `${Math.max(8, h)}%`, borderRadius: "4px 4px 0 0",
                    background: `linear-gradient(180deg, ${theme.accent}, ${theme.blue})`,
                  }} />
                  <span style={{ fontSize: 8, color: theme.textDim }}>{e.date.slice(5)}</span>
                </div>
              );
            })}
          </div>
          {/* Target line */}
          <div style={{ fontSize: 10, color: theme.green, marginTop: 8, textAlign: "center" }}>
            Цель: {data.profile.targetWeight} кг
          </div>
        </div>
      )}

      {/* Weight history */}
      <div style={{
        background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 16, marginBottom: 12,
      }}>
        <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>История веса</div>
        {weightLog.length === 0 && <div style={{ fontSize: 12, color: theme.textDim }}>Ещё нет записей</div>}
        {[...weightLog].reverse().slice(0, 14).map((e, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px solid ${theme.border}`, fontSize: 12 }}>
            <span style={{ color: theme.textDim }}>{e.date}</span>
            <span style={{ fontWeight: 600 }}>{e.weight} кг</span>
          </div>
        ))}
      </div>

      {/* Exercise progress */}
      <div style={{
        background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 16,
      }}>
        <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>Прогресс упражнений</div>
        {allExercises.length === 0 && <div style={{ fontSize: 12, color: theme.textDim }}>Завершите тренировку, чтобы увидеть прогресс</div>}
        {allExercises.map((ex, i) => {
          const diff = ex.currentWeight - ex.weight;
          return (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "8px 0", borderBottom: `1px solid ${theme.border}` }}>
              <span style={{ fontSize: 12, flex: 1 }}>{ex.name}</span>
              <span style={{ fontSize: 13, fontWeight: 600, marginRight: 8 }}>{ex.currentWeight} кг</span>
              {diff !== 0 && (
                <span style={{ fontSize: 11, color: diff > 0 ? theme.green : theme.accent, fontWeight: 600 }}>
                  {diff > 0 ? "+" : ""}{diff} кг
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── SUPPLEMENTS TAB ───
function SupplementsTab({ data, update, theme }) {
  const [adding, setAdding] = useState(false);
  const [newSupp, setNewSupp] = useState({ name: "", dose: "", icon: "💊" });

  const toggle = (id) => {
    update("supplements", data.supplements.map(s => s.id === id ? { ...s, active: !s.active } : s));
  };

  const addSupplement = () => {
    if (!newSupp.name) return;
    const s = { ...newSupp, id: `custom_${Date.now()}`, active: true };
    update("supplements", [...data.supplements, s]);
    setNewSupp({ name: "", dose: "", icon: "💊" });
    setAdding(false);
  };

  const removeSupplement = (id) => {
    update("supplements", data.supplements.filter(s => s.id !== id));
  };

  return (
    <div style={{ animation: "fadeIn 0.4s ease" }}>
      <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 16 }}>Мои добавки</div>

      {data.supplements.map((s, i) => (
        <div key={s.id} style={{
          background: theme.card, border: `1px solid ${s.active ? theme.green + "66" : theme.border}`,
          borderRadius: 12, padding: 14, marginBottom: 8,
          display: "flex", alignItems: "center", gap: 12,
          opacity: s.active ? 1 : 0.6,
          animation: `fadeIn 0.3s ease ${i * 0.05}s both`,
        }}>
          <span style={{ fontSize: 22 }}>{s.icon}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{s.name}</div>
            <div style={{ fontSize: 11, color: theme.textDim }}>{s.dose}</div>
          </div>
          <button onClick={() => toggle(s.id)} style={{
            width: 44, height: 24, borderRadius: 12, border: "none", cursor: "pointer", position: "relative",
            background: s.active ? theme.green : theme.bg, transition: "background 0.2s",
          }}>
            <div style={{
              width: 18, height: 18, borderRadius: 9, background: "#fff", position: "absolute", top: 3,
              left: s.active ? 23 : 3, transition: "left 0.2s",
            }} />
          </button>
          {s.id.startsWith("custom_") && (
            <button onClick={() => removeSupplement(s.id)} style={{
              background: "transparent", border: "none", color: theme.textDim, cursor: "pointer", fontSize: 16, padding: "0 4px",
            }}>×</button>
          )}
        </div>
      ))}

      {adding ? (
        <div style={{
          background: theme.card, border: `1px solid ${theme.accent}`, borderRadius: 12, padding: 14, marginTop: 8,
        }}>
          <input value={newSupp.name} onChange={e => setNewSupp({ ...newSupp, name: e.target.value })} placeholder="Название"
            style={{ width: "100%", background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: 6, padding: "6px 10px", color: theme.text, fontSize: 12, fontFamily: "inherit", marginBottom: 8 }} />
          <input value={newSupp.dose} onChange={e => setNewSupp({ ...newSupp, dose: e.target.value })} placeholder="Дозировка"
            style={{ width: "100%", background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: 6, padding: "6px 10px", color: theme.text, fontSize: 12, fontFamily: "inherit", marginBottom: 8 }} />
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={addSupplement} style={{ flex: 1, padding: 8, borderRadius: 6, border: "none", background: theme.accent, color: "#fff", cursor: "pointer", fontWeight: 600, fontSize: 12, fontFamily: "inherit" }}>Добавить</button>
            <button onClick={() => setAdding(false)} style={{ flex: 1, padding: 8, borderRadius: 6, border: `1px solid ${theme.border}`, background: "transparent", color: theme.textDim, cursor: "pointer", fontSize: 12, fontFamily: "inherit" }}>Отмена</button>
          </div>
        </div>
      ) : (
        <button onClick={() => setAdding(true)} style={{
          width: "100%", padding: 12, borderRadius: 12, border: `1px dashed ${theme.border}`,
          background: "transparent", color: theme.textDim, cursor: "pointer", fontSize: 12, fontFamily: "inherit", marginTop: 8,
        }}>+ Добавить свою добавку</button>
      )}
    </div>
  );
}

// ─── SETTINGS ───
function SettingsTab({ data, update, save, theme }) {
  const p = data.profile;

  const updateProfile = (key, val) => {
    update("profile", { ...p, [key]: val });
  };

  const resetAll = () => {
    if (confirm("Сбросить все данные? Это действие нельзя отменить.")) {
      save(defaultData());
    }
  };

  return (
    <div style={{ animation: "fadeIn 0.4s ease" }}>
      <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 16 }}>Профиль</div>

      <div style={{ background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 16, marginBottom: 12 }}>
        {[
          { key: "name", label: "Имя", type: "text" },
          { key: "height", label: "Рост (см)", type: "number" },
          { key: "startWeight", label: "Стартовый вес (кг)", type: "number" },
          { key: "currentWeight", label: "Текущий вес (кг)", type: "number" },
          { key: "age", label: "Возраст", type: "number" },
          { key: "targetWeight", label: "Целевой вес (кг)", type: "number" },
        ].map(f => (
          <div key={f.key} style={{ marginBottom: 12 }}>
            <label style={{ fontSize: 11, color: theme.textDim, display: "block", marginBottom: 4 }}>{f.label}</label>
            <input type={f.type} value={p[f.key]} onChange={e => updateProfile(f.key, f.type === "number" ? Number(e.target.value) : e.target.value)}
              style={{ width: "100%", background: theme.bg, border: `1px solid ${theme.border}`, borderRadius: 8, padding: "8px 12px", color: theme.text, fontSize: 13, fontFamily: "inherit" }} />
          </div>
        ))}
      </div>

      <div style={{ background: theme.card, border: `1px solid ${theme.border}`, borderRadius: 12, padding: 16, marginBottom: 12 }}>
        <div style={{ fontSize: 11, color: theme.textDim, textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: 12 }}>Калорийность</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, fontSize: 12 }}>
          <div style={{ padding: 12, background: theme.bg, borderRadius: 8 }}>
            <div style={{ color: theme.textDim, marginBottom: 4 }}>Тренировочный день</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: theme.green }}>2030 ккал</div>
            <div style={{ fontSize: 10, color: theme.textDim }}>Б265 Ж35 У159</div>
          </div>
          <div style={{ padding: 12, background: theme.bg, borderRadius: 8 }}>
            <div style={{ color: theme.textDim, marginBottom: 4 }}>День отдыха</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: theme.yellow }}>1600 ккал</div>
            <div style={{ fontSize: 10, color: theme.textDim }}>Б229 Ж42 У69</div>
          </div>
        </div>
      </div>

      <button onClick={resetAll} style={{
        width: "100%", padding: 12, borderRadius: 12, border: `1px solid ${theme.accent}`,
        background: "transparent", color: theme.accent, cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: "inherit",
      }}>Сбросить все данные</button>
    </div>
  );
}
