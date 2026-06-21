// @ts-nocheck
import { useState, useEffect, useMemo } from "react";

// ── Workout Data ───────────────────────────────────────
const WORKOUT_PLAN = {
  1: {
    label: "Day 1", title: "Push + Shoulders + Abs",
    groups: [
      { name: "CHEST", color: "#3B82F6", exercises: ["Inclined Dumbbell Press", "Dumbbell Bench Press", "Dumbbell Flies"] },
      { name: "TRICEPS", color: "#8B5CF6", exercises: ["Tricep Kickbacks", "Dumbbell Overhead Triceps Extension"] },
      { name: "SHOULDERS + ABS", color: "#06B6D4", exercises: ["Arnold Press", "Lateral Raises", "Crunches", "Mountain Climbers"] },
    ],
  },
  2: {
    label: "Day 2", title: "Back + Biceps + Forearms",
    groups: [
      { name: "BACK", color: "#3B82F6", exercises: ["Lat Pulldowns", "Seated Cable Rowing", "Barbell Rowing", "Deadlift"] },
      { name: "BICEPS", color: "#8B5CF6", exercises: ["Ezee Bar Curls", "Inclined Dumbbell Curls", "Preacher Curls"] },
      { name: "FOREARMS", color: "#06B6D4", exercises: ["Wrist Rotations", "Barbell Rotations"] },
    ],
  },
  3: {
    label: "Day 3", title: "Legs",
    groups: [
      { name: "QUADS", color: "#3B82F6", exercises: ["Back Squats", "Leg Press", "Leg Extension", "Calf Raises"] },
      { name: "HAMSTRINGS", color: "#8B5CF6", exercises: ["Walking Lunges", "Hamstring Curls", "Hip Thrusts"] },
    ],
  },
  4: {
    label: "Day 4", title: "Push + Shoulders + Abs",
    groups: [
      { name: "CHEST", color: "#3B82F6", exercises: ["Inclined Barbell Press", "Barbell Bench Press", "Cable Flies / Machine Flies"] },
      { name: "TRICEPS", color: "#8B5CF6", exercises: ["Rope Pushdowns (Drop Set)", "Rope Overhead Triceps Extension"] },
      { name: "SHOULDERS + ABS", color: "#06B6D4", exercises: ["Rear Delt Flies", "Shrugs", "Russian Twist", "Leg Raises"] },
    ],
  },
  5: {
    label: "Day 5", title: "Back + Biceps + Forearms",
    groups: [
      { name: "BACK", color: "#3B82F6", exercises: ["Lat Pull Downs", "Seated Cable Rowing", "Single Arm Dumbbell Rowing", "Hyper-Extensions"] },
      { name: "BICEPS", color: "#8B5CF6", exercises: ["Dumbbell Curls", "Ezee Bar Wide Grip Curls", "Hammer Curls"] },
      { name: "FOREARMS", color: "#06B6D4", exercises: ["Wrist Rotations", "Reverse Curls"] },
    ],
  },
};

const ALL_EXERCISES = Object.values(WORKOUT_PLAN).flatMap(d => d.groups.flatMap(g => g.exercises));

const DAY_COLORS = { "1": "#3B82F6", "2": "#8B5CF6", "3": "#10B981", "4": "#F59E0B", "5": "#EF4444", "rest": "#374151" };
const DAY_ICONS  = { "1": "💪", "2": "🏋️", "3": "🦵", "4": "💪", "5": "🏋️", "rest": "🌊" };

// ── Storage helpers (localStorage, unlimited) ──────────
const INDEX_KEY = "shabri-index-v1";
const entryKey  = (dateKey) => `shabri-entry-${dateKey}`;

function loadIndex() {
  try { return JSON.parse(localStorage.getItem(INDEX_KEY) || "[]"); } catch { return []; }
}
function saveIndex(arr) {
  localStorage.setItem(INDEX_KEY, JSON.stringify(arr));
}
function loadEntry(dateKey) {
  try { return JSON.parse(localStorage.getItem(entryKey(dateKey)) || "null"); } catch { return null; }
}
function saveEntry(dateKey, entry) {
  const idx = loadIndex();
  if (!idx.includes(dateKey)) { idx.push(dateKey); saveIndex(idx); }
  localStorage.setItem(entryKey(dateKey), JSON.stringify(entry));
}
function deleteEntry(dateKey) {
  const idx = loadIndex().filter(k => k !== dateKey);
  saveIndex(idx);
  localStorage.removeItem(entryKey(dateKey));
}
function loadAllEntries() {
  return loadIndex().map(k => ({ dateKey: k, ...loadEntry(k) })).filter(Boolean);
}

// ── Misc helpers ───────────────────────────────────────
function makeDateKey(date) { return date.toISOString().split("T")[0]; }
function makeBlankLog(dayNum) {
  if (dayNum === "rest") return {};
  const log = {};
  WORKOUT_PLAN[dayNum].groups.forEach(g => g.exercises.forEach(ex => {
    log[ex] = [{ weight: "", reps: "" }, { weight: "", reps: "" }, { weight: "", reps: "" }];
  }));
  return log;
}
function fmtDate(dateKey) {
  const d = new Date(dateKey + "T00:00:00");
  return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}
function getLast30Days() {
  const days = []; const today = new Date();
  for (let i = 29; i >= 0; i--) { const d = new Date(today); d.setDate(today.getDate() - i); days.push(makeDateKey(d)); }
  return days;
}
function getStreak(todayKey) {
  const today = new Date(todayKey + "T00:00:00");
  let streak = 0;
  for (let i = 0; i <= 1000; i++) {
    const d = new Date(today); d.setDate(today.getDate() - i);
    if (loadEntry(makeDateKey(d))) streak++; else break;
  }
  return streak;
}

// ── Logo ───────────────────────────────────────────────
function ShabriLogo({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="lg1" x1="0" y1="0" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B82F6"/><stop offset="100%" stopColor="#8B5CF6"/>
        </linearGradient>
      </defs>
      <rect width="44" height="44" rx="12" fill="url(#lg1)"/>
      <rect x="11" y="20.5" width="22" height="3" rx="1.5" fill="white" opacity="0.9"/>
      <rect x="8"  y="16"   width="5"  height="12" rx="2.5" fill="white"/>
      <rect x="31" y="16"   width="5"  height="12" rx="2.5" fill="white"/>
      <rect x="13" y="18.5" width="3"  height="7"  rx="1"   fill="white" opacity="0.7"/>
      <rect x="28" y="18.5" width="3"  height="7"  rx="1"   fill="white" opacity="0.7"/>
    </svg>
  );
}

// ── Main App ───────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("today");
  const [, forceUpdate] = useState(0);
  const refresh = () => forceUpdate(n => n + 1);

  // today
  const todayKey = makeDateKey(new Date());
  const todayEntry = loadEntry(todayKey);
  const [workingDayNum, setWorkingDayNum] = useState(todayEntry?.workoutDay ?? null);
  const [workingLog, setWorkingLog]       = useState(todayEntry?.log ?? {});
  const [toast, setToast] = useState("");

  // history
  const last30 = getLast30Days();
  const [viewingDateKey, setViewingDateKey] = useState(null);

  // library
  const [searchQ, setSearchQ]           = useState("");
  const [filterDay, setFilterDay]       = useState("all");
  const [libraryDateKey, setLibraryDateKey] = useState(null);
  const [libraryPage, setLibraryPage]   = useState(0);
  const PAGE_SIZE = 20;

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(""), 2200); }

  function selectDay(dayNum) {
    setWorkingDayNum(dayNum);
    const ex = loadEntry(todayKey);
    if (ex && ex.workoutDay === dayNum) setWorkingLog(ex.log || {});
    else setWorkingLog(makeBlankLog(dayNum));
  }

  function updateSet(exercise, setIdx, field, value) {
    const sets = [...(workingLog[exercise] || [])];
    sets[setIdx] = { ...sets[setIdx], [field]: value };
    setWorkingLog(p => ({ ...p, [exercise]: sets }));
  }
  function addSet(exercise) {
    const sets = [...(workingLog[exercise] || [])];
    sets.push({ weight: "", reps: "" });
    setWorkingLog(p => ({ ...p, [exercise]: sets }));
  }
  function removeSet(exercise, idx) {
    const sets = [...(workingLog[exercise] || [])];
    if (sets.length <= 1) return;
    sets.splice(idx, 1);
    setWorkingLog(p => ({ ...p, [exercise]: sets }));
  }

  function saveToday() {
    if (workingDayNum === null) return;
    saveEntry(todayKey, { workoutDay: workingDayNum, log: workingLog, savedAt: new Date().toISOString() });
    refresh(); showToast("Saved ✓");
  }

  function deleteLog(dateKey) {
    deleteEntry(dateKey);
    if (viewingDateKey === dateKey) setViewingDateKey(null);
    if (libraryDateKey === dateKey) setLibraryDateKey(null);
    refresh(); showToast("Deleted");
  }

  // ── library search ─────────────────────────────────
  const allEntries = useMemo(() => loadAllEntries().sort((a,b) => b.dateKey.localeCompare(a.dateKey)), [tab, toast]);

  const filteredEntries = useMemo(() => {
    const q = searchQ.toLowerCase().trim();
    return allEntries.filter(entry => {
      if (filterDay !== "all" && String(entry.workoutDay) !== filterDay) return false;
      if (!q) return true;
      // match date
      if (fmtDate(entry.dateKey).toLowerCase().includes(q)) return true;
      // match day title
      if (entry.workoutDay !== "rest") {
        const plan = WORKOUT_PLAN[entry.workoutDay];
        if (plan?.title.toLowerCase().includes(q)) return true;
        // match exercise names
        for (const g of plan?.groups || []) {
          for (const ex of g.exercises) {
            if (ex.toLowerCase().includes(q)) return true;
          }
        }
      }
      if (entry.workoutDay === "rest" && "rest".includes(q)) return true;
      return false;
    });
  }, [allEntries, searchQ, filterDay]);

  const pagedEntries = filteredEntries.slice(0, (libraryPage + 1) * PAGE_SIZE);

  // stats
  const totalWorkouts = allEntries.filter(e => e.workoutDay !== "rest").length;
  const totalRest     = allEntries.filter(e => e.workoutDay === "rest").length;
  const streak        = getStreak(todayKey);

  return (
    <div style={{ minHeight:"100vh", background:"#07090F", color:"#E2E8F0", fontFamily:"system-ui,-apple-system,sans-serif", paddingBottom:72 }}>

      {/* HEADER */}
      <div style={{ background:"linear-gradient(180deg,#0B1628 0%,#07090F 100%)", padding:"20px 16px 16px", borderBottom:"1px solid #1E293B" }}>
        <div style={{ maxWidth:640, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <ShabriLogo size={44}/>
            <div>
              <h1 style={{ margin:0, fontSize:26, fontWeight:900, letterSpacing:"-0.5px", background:"linear-gradient(135deg,#fff 30%,#93C5FD 100%)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent" }}>Shabri</h1>
              <p style={{ margin:0, fontSize:11, color:"#3B82F6", fontWeight:600, letterSpacing:"0.1em", textTransform:"uppercase" }}>Training Protocol</p>
            </div>
          </div>
          <div style={{ textAlign:"right" }}>
            <p style={{ margin:0, fontSize:11, color:"#64748B" }}>All-time</p>
            <p style={{ margin:0, fontSize:20, fontWeight:800, color:"#3B82F6" }}>{totalWorkouts} <span style={{ fontSize:12, color:"#64748B", fontWeight:400 }}>sessions</span></p>
          </div>
        </div>
      </div>

      {/* TABS */}
      <div style={{ background:"#07090F", borderBottom:"1px solid #1E293B", position:"sticky", top:0, zIndex:10 }}>
        <div style={{ maxWidth:640, margin:"0 auto", display:"flex" }}>
          {[{id:"today",label:"Today"},{id:"history",label:"30 Days"},{id:"library",label:"Library"}].map(t=>(
            <button key={t.id} onClick={()=>{setTab(t.id); setViewingDateKey(null); setLibraryDateKey(null);}}
              style={{ flex:1, padding:"12px 0", background:"transparent", border:"none", color:tab===t.id?"#fff":"#475569", fontWeight:tab===t.id?700:500, fontSize:13, cursor:"pointer", borderBottom:tab===t.id?"2px solid #3B82F6":"2px solid transparent" }}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div style={{ maxWidth:640, margin:"0 auto", padding:"20px 16px" }}>

        {/* ══ TODAY ══ */}
        {tab==="today" && (
          <>
            <div style={{ marginBottom:18 }}>
              <p style={{ margin:0, fontSize:13, color:"#64748B" }}>{new Date().toLocaleDateString("en-US",{weekday:"long",month:"long",day:"numeric",year:"numeric"})}</p>
              {todayEntry && <p style={{ margin:"4px 0 0", fontSize:12, color:"#10B981" }}>✓ Logged today</p>}
            </div>

            {workingDayNum===null ? (
              <div>
                <p style={{ fontSize:13, color:"#94A3B8", marginBottom:12 }}>What's today's workout?</p>
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                  {[1,2,3,4,5].map(d=>(
                    <button key={d} onClick={()=>selectDay(d)}
                      style={{ background:"#0F1724", border:`1px solid ${DAY_COLORS[String(d)]}40`, borderRadius:14, padding:"14px 12px", cursor:"pointer", textAlign:"left" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}>
                        <span style={{ fontSize:18 }}>{DAY_ICONS[String(d)]}</span>
                        <span style={{ fontSize:12, fontWeight:800, color:DAY_COLORS[String(d)] }}>DAY {d}</span>
                      </div>
                      <p style={{ margin:0, fontSize:11, color:"#94A3B8", lineHeight:1.4 }}>{WORKOUT_PLAN[d].title}</p>
                    </button>
                  ))}
                  <button onClick={()=>selectDay("rest")}
                    style={{ background:"#0F1724", border:"1px solid #37415140", borderRadius:14, padding:"14px 12px", cursor:"pointer", textAlign:"left" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}>
                      <span style={{ fontSize:18 }}>🌊</span>
                      <span style={{ fontSize:12, fontWeight:800, color:"#64748B" }}>REST</span>
                    </div>
                    <p style={{ margin:0, fontSize:11, color:"#94A3B8" }}>Active Rest Day</p>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                    <span style={{ fontSize:22 }}>{DAY_ICONS[String(workingDayNum)]}</span>
                    <div>
                      <p style={{ margin:0, fontSize:11, fontWeight:800, color:DAY_COLORS[String(workingDayNum)]||"#64748B", letterSpacing:"0.1em" }}>
                        {workingDayNum==="rest"?"REST DAY":`DAY ${workingDayNum}`}
                      </p>
                      <p style={{ margin:0, fontSize:15, fontWeight:700, color:"#fff" }}>
                        {workingDayNum==="rest"?"Active Rest Day":WORKOUT_PLAN[workingDayNum].title}
                      </p>
                    </div>
                  </div>
                  <div style={{ display:"flex", gap:8 }}>
                    <button onClick={()=>{setWorkingDayNum(null);setWorkingLog({});}}
                      style={{ background:"#1E293B", border:"none", borderRadius:8, padding:"7px 12px", color:"#94A3B8", fontSize:12, cursor:"pointer" }}>
                      Change
                    </button>
                    <button onClick={saveToday}
                      style={{ background:"linear-gradient(135deg,#1D4ED8,#8B5CF6)", border:"none", borderRadius:8, padding:"7px 16px", color:"#fff", fontSize:13, fontWeight:700, cursor:"pointer" }}>
                      Save
                    </button>
                  </div>
                </div>

                {workingDayNum==="rest" ? <RestCard/> : WORKOUT_PLAN[workingDayNum].groups.map(group=>(
                  <div key={group.name} style={{ marginBottom:22 }}>
                    <GroupHeader group={group}/>
                    {group.exercises.map(ex=>(
                      <ExerciseCard key={ex} exercise={ex} color={group.color}
                        sets={workingLog[ex]||[{weight:"",reps:""},{weight:"",reps:""},{weight:"",reps:""}]}
                        onSetChange={(i,f,v)=>updateSet(ex,i,f,v)}
                        onAddSet={()=>addSet(ex)} onRemoveSet={i=>removeSet(ex,i)}/>
                    ))}
                  </div>
                ))}
              </>
            )}
          </>
        )}

        {/* ══ 30-DAY HISTORY ══ */}
        {tab==="history" && !viewingDateKey && (
          <>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:22 }}>
              {[{label:"Sessions",value:totalWorkouts,color:"#3B82F6"},{label:"Rest Days",value:totalRest,color:"#10B981"},{label:"Streak",value:streak+"🔥",color:"#F59E0B"}].map(s=>(
                <div key={s.label} style={{ background:"#0F1724", border:"1px solid #1E293B", borderRadius:14, padding:"14px 12px", textAlign:"center" }}>
                  <p style={{ margin:0, fontSize:22, fontWeight:900, color:s.color }}>{s.value}</p>
                  <p style={{ margin:"2px 0 0", fontSize:11, color:"#64748B" }}>{s.label}</p>
                </div>
              ))}
            </div>

            <p style={{ fontSize:12, color:"#64748B", marginBottom:12 }}>Tap a day to view details</p>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:7 }}>
              {last30.map(dk=>{
                const e = loadEntry(dk);
                const isToday = dk===todayKey;
                const d = new Date(dk+"T00:00:00");
                const color = e ? (DAY_COLORS[String(e.workoutDay)]||"#374151") : null;
                return (
                  <button key={dk} onClick={()=>e&&setViewingDateKey(dk)}
                    style={{ background:e?`${color}18`:"#0F1724", border:isToday?"2px solid #3B82F6":`1px solid ${e?color+"50":"#1E293B"}`, borderRadius:12, padding:"9px 4px", cursor:e?"pointer":"default", textAlign:"center" }}>
                    <p style={{ margin:0, fontSize:9, color:"#475569" }}>{d.toLocaleDateString("en-US",{month:"short"})}</p>
                    <p style={{ margin:"2px 0", fontSize:15, fontWeight:800, color:e?color:"#1E293B" }}>{d.getDate()}</p>
                    <div style={{ width:5, height:5, borderRadius:"50%", background:e?color:"transparent", margin:"0 auto" }}/>
                    {e&&<p style={{ margin:"3px 0 0", fontSize:9, color, fontWeight:700 }}>{e.workoutDay==="rest"?"REST":`D${e.workoutDay}`}</p>}
                  </button>
                );
              })}
            </div>

            <div style={{ display:"flex", flexWrap:"wrap", gap:10, marginTop:18 }}>
              {["1","2","3","4","5","rest"].map(d=>(
                <div key={d} style={{ display:"flex", alignItems:"center", gap:5 }}>
                  <div style={{ width:7, height:7, borderRadius:"50%", background:DAY_COLORS[d] }}/>
                  <span style={{ fontSize:11, color:"#64748B" }}>{d==="rest"?"Rest":`Day ${d}`}</span>
                </div>
              ))}
            </div>
          </>
        )}

        {tab==="history" && viewingDateKey && (
          <LogDetail dateKey={viewingDateKey} onBack={()=>setViewingDateKey(null)} onDelete={deleteLog}/>
        )}

        {/* ══ LIBRARY ══ */}
        {tab==="library" && !libraryDateKey && (
          <>
            {/* Search bar */}
            <div style={{ position:"relative", marginBottom:14 }}>
              <span style={{ position:"absolute", left:13, top:"50%", transform:"translateY(-50%)", fontSize:16, pointerEvents:"none" }}>🔍</span>
              <input
                type="text"
                placeholder="Search by exercise, day, or date…"
                value={searchQ}
                onChange={e=>{setSearchQ(e.target.value);setLibraryPage(0);}}
                style={{ width:"100%", boxSizing:"border-box", background:"#0F1724", border:"1px solid #334155", borderRadius:12, padding:"11px 12px 11px 40px", color:"#F1F5F9", fontSize:14, outline:"none" }}
              />
              {searchQ && (
                <button onClick={()=>setSearchQ("")}
                  style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)", background:"transparent", border:"none", color:"#64748B", fontSize:18, cursor:"pointer", padding:0 }}>✕</button>
              )}
            </div>

            {/* Day filter chips */}
            <div style={{ display:"flex", gap:7, marginBottom:18, overflowX:"auto", paddingBottom:2 }}>
              {[{id:"all",label:"All"},{id:"1",label:"Day 1"},{id:"2",label:"Day 2"},{id:"3",label:"Day 3"},{id:"4",label:"Day 4"},{id:"5",label:"Day 5"},{id:"rest",label:"Rest"}].map(f=>(
                <button key={f.id} onClick={()=>{setFilterDay(f.id);setLibraryPage(0);}}
                  style={{ flex:"0 0 auto", padding:"6px 14px", borderRadius:100, border:"none", background:filterDay===f.id?"#1D4ED8":"#1E293B", color:filterDay===f.id?"#fff":"#94A3B8", fontSize:12, fontWeight:600, cursor:"pointer", whiteSpace:"nowrap" }}>
                  {f.label}
                </button>
              ))}
            </div>

            {/* Results count */}
            <p style={{ fontSize:12, color:"#64748B", marginBottom:12 }}>
              {filteredEntries.length === 0 ? "No workouts found" : `${filteredEntries.length} workout${filteredEntries.length!==1?"s":""} found`}
              {allEntries.length > 0 && ` · ${allEntries.length} total saved`}
            </p>

            {/* Results list */}
            {filteredEntries.length === 0 && (
              <div style={{ textAlign:"center", padding:"40px 20px", color:"#374151" }}>
                <div style={{ fontSize:40, marginBottom:10 }}>📭</div>
                <p style={{ margin:0, fontSize:14 }}>{searchQ ? "No results for your search" : "No workouts logged yet"}</p>
              </div>
            )}

            {pagedEntries.map(entry=>{
              const isRest = entry.workoutDay==="rest";
              const color = DAY_COLORS[String(entry.workoutDay)]||"#374151";
              const plan = isRest ? null : WORKOUT_PLAN[entry.workoutDay];
              const exerciseCount = isRest ? 0 : (plan?.groups.flatMap(g=>g.exercises).length||0);
              const setsLogged = isRest ? 0 : Object.values(entry.log||{}).flatMap(s=>s).filter(s=>s.weight||s.reps).length;
              return (
                <button key={entry.dateKey} onClick={()=>setLibraryDateKey(entry.dateKey)}
                  style={{ width:"100%", background:"#0F1724", border:`1px solid ${color}30`, borderRadius:14, padding:"14px 16px", cursor:"pointer", textAlign:"left", marginBottom:8, display:"block" }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <div style={{ width:38, height:38, borderRadius:10, background:`${color}20`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, flexShrink:0 }}>
                        {DAY_ICONS[String(entry.workoutDay)]}
                      </div>
                      <div>
                        <p style={{ margin:0, fontSize:14, fontWeight:700, color:"#F1F5F9" }}>
                          {isRest ? "Active Rest Day" : plan?.title}
                        </p>
                        <p style={{ margin:"2px 0 0", fontSize:12, color:"#64748B" }}>{fmtDate(entry.dateKey)}</p>
                      </div>
                    </div>
                    <div style={{ textAlign:"right", flexShrink:0 }}>
                      <span style={{ fontSize:11, fontWeight:800, color, background:`${color}15`, padding:"3px 8px", borderRadius:6 }}>
                        {isRest ? "REST" : `DAY ${entry.workoutDay}`}
                      </span>
                      {!isRest && <p style={{ margin:"4px 0 0", fontSize:11, color:"#64748B" }}>{setsLogged} sets logged</p>}
                    </div>
                  </div>
                  {!isRest && searchQ && (
                    <div style={{ marginTop:10, display:"flex", flexWrap:"wrap", gap:5 }}>
                      {plan?.groups.flatMap(g=>g.exercises).filter(ex=>ex.toLowerCase().includes(searchQ.toLowerCase())).slice(0,4).map(ex=>(
                        <span key={ex} style={{ fontSize:10, background:"#1E293B", color:"#93C5FD", padding:"2px 8px", borderRadius:100, border:"1px solid #3B82F630" }}>{ex}</span>
                      ))}
                    </div>
                  )}
                </button>
              );
            })}

            {filteredEntries.length > pagedEntries.length && (
              <button onClick={()=>setLibraryPage(p=>p+1)}
                style={{ width:"100%", background:"transparent", border:"1px solid #1E293B", borderRadius:12, padding:"12px", color:"#94A3B8", fontSize:13, cursor:"pointer", marginTop:8 }}>
                Load more ({filteredEntries.length - pagedEntries.length} remaining)
              </button>
            )}
          </>
        )}

        {tab==="library" && libraryDateKey && (
          <LogDetail dateKey={libraryDateKey} onBack={()=>setLibraryDateKey(null)} onDelete={deleteLog}/>
        )}

      </div>

      {/* BOTTOM NAV */}
      <div style={{ position:"fixed", bottom:0, left:0, right:0, background:"#07090F", borderTop:"1px solid #1E293B", display:"flex", zIndex:20 }}>
        {[{id:"today",icon:"⚡",label:"Today"},{id:"history",icon:"📅",label:"History"},{id:"library",icon:"🔍",label:"Library"}].map(t=>(
          <button key={t.id} onClick={()=>{setTab(t.id);setViewingDateKey(null);setLibraryDateKey(null);}}
            style={{ flex:1, padding:"10px 0", background:"transparent", border:"none", color:tab===t.id?"#3B82F6":"#475569", cursor:"pointer", fontSize:10, fontWeight:tab===t.id?700:500, display:"flex", flexDirection:"column", alignItems:"center", gap:2 }}>
            <span style={{ fontSize:19 }}>{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {toast && (
        <div style={{ position:"fixed", bottom:80, left:"50%", transform:"translateX(-50%)", background:"linear-gradient(135deg,#1D4ED8,#8B5CF6)", color:"#fff", padding:"10px 24px", borderRadius:100, fontSize:14, fontWeight:700, zIndex:30, boxShadow:"0 4px 24px rgba(99,102,241,0.4)", whiteSpace:"nowrap" }}>
          {toast}
        </div>
      )}
    </div>
  );
}

// ── Log Detail View ────────────────────────────────────
function LogDetail({ dateKey, onBack, onDelete }) {
  const [confirmDel, setConfirmDel] = useState(false);
  const entry = loadEntry(dateKey);
  if (!entry) return null;
  const isRest = entry.workoutDay === "rest";
  const plan = isRest ? null : WORKOUT_PLAN[entry.workoutDay];
  const color = DAY_COLORS[String(entry.workoutDay)] || "#374151";

  return (
    <>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
        <button onClick={onBack}
          style={{ background:"#1E293B", border:"none", borderRadius:8, padding:"7px 14px", color:"#94A3B8", fontSize:13, cursor:"pointer" }}>
          ← Back
        </button>
        {!confirmDel ? (
          <button onClick={()=>setConfirmDel(true)}
            style={{ background:"transparent", border:"1px solid #7F1D1D", borderRadius:8, padding:"7px 14px", color:"#F87171", fontSize:12, cursor:"pointer" }}>
            Delete
          </button>
        ) : (
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={()=>setConfirmDel(false)}
              style={{ background:"#1E293B", border:"none", borderRadius:8, padding:"7px 12px", color:"#94A3B8", fontSize:12, cursor:"pointer" }}>Cancel</button>
            <button onClick={()=>onDelete(dateKey)}
              style={{ background:"#7F1D1D", border:"none", borderRadius:8, padding:"7px 12px", color:"#fff", fontSize:12, fontWeight:700, cursor:"pointer" }}>Confirm</button>
          </div>
        )}
      </div>

      <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:20 }}>
        <span style={{ fontSize:28 }}>{DAY_ICONS[String(entry.workoutDay)]}</span>
        <div>
          <p style={{ margin:0, fontSize:11, fontWeight:800, color, letterSpacing:"0.1em" }}>
            {isRest?"REST DAY":`DAY ${entry.workoutDay}`}
          </p>
          <p style={{ margin:"1px 0 0", fontSize:17, fontWeight:700, color:"#fff" }}>{fmtDate(dateKey)}</p>
          {!isRest && <p style={{ margin:"1px 0 0", fontSize:12, color:"#64748B" }}>{plan.title}</p>}
        </div>
      </div>

      {isRest ? <RestCard/> : plan.groups.map(group=>(
        <div key={group.name} style={{ marginBottom:20 }}>
          <GroupHeader group={group}/>
          {group.exercises.map(ex=>{
            const sets = entry.log?.[ex]||[];
            const hasData = sets.some(s=>s.weight||s.reps);
            return (
              <div key={ex} style={{ background:"#0F1724", border:"1px solid #1E293B", borderRadius:14, padding:"12px 14px", marginBottom:8 }}>
                <p style={{ margin:"0 0 8px", fontSize:14, fontWeight:700, color:"#F1F5F9" }}>{ex}</p>
                {hasData ? (
                  <>
                    <div style={{ display:"grid", gridTemplateColumns:"28px 1fr 1fr", gap:6, marginBottom:4 }}>
                      <span style={{ fontSize:10, color:"#475569", fontWeight:700 }}>SET</span>
                      <span style={{ fontSize:10, color:"#475569", fontWeight:700, textAlign:"center" }}>WEIGHT</span>
                      <span style={{ fontSize:10, color:"#475569", fontWeight:700, textAlign:"center" }}>REPS</span>
                    </div>
                    {sets.map((s,i)=>(
                      <div key={i} style={{ display:"grid", gridTemplateColumns:"28px 1fr 1fr", gap:6, marginBottom:4 }}>
                        <div style={{ width:24, height:24, borderRadius:6, background:"#1E293B", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:800, color:group.color }}>{i+1}</div>
                        <div style={{ background:"#1E293B", borderRadius:8, padding:"4px 8px", textAlign:"center", fontSize:14, fontWeight:700, color:s.weight?"#F1F5F9":"#374151" }}>{s.weight||"—"}</div>
                        <div style={{ background:"#1E293B", borderRadius:8, padding:"4px 8px", textAlign:"center", fontSize:14, fontWeight:700, color:s.reps?"#F1F5F9":"#374151" }}>{s.reps||"—"}</div>
                      </div>
                    ))}
                  </>
                ) : (
                  <p style={{ margin:0, fontSize:12, color:"#374151" }}>Not logged</p>
                )}
              </div>
            );
          })}
        </div>
      ))}
    </>
  );
}

// ── Shared sub-components ──────────────────────────────
function GroupHeader({ group }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:10 }}>
      <div style={{ width:3, height:18, background:group.color, borderRadius:2 }}/>
      <span style={{ fontSize:11, fontWeight:800, color:group.color, letterSpacing:"0.1em" }}>{group.name}</span>
    </div>
  );
}

function RestCard() {
  return (
    <div style={{ background:"#0F1724", border:"1px solid #1E293B", borderRadius:16, padding:24, textAlign:"center" }}>
      <div style={{ fontSize:44, marginBottom:10 }}>🌊</div>
      <h3 style={{ color:"#60A5FA", margin:"0 0 8px", fontSize:18 }}>Active Rest Day</h3>
      <p style={{ color:"#64748B", margin:0, lineHeight:1.7, fontSize:13 }}>
        No heavy resistance training.<br/>
        Light cardio 20–30 min — walking, cycling, swimming.<br/>
        Keep protein intake the same. Stretch & recover.
      </p>
    </div>
  );
}

function ExerciseCard({ exercise, sets, color, onSetChange, onAddSet, onRemoveSet }) {
  return (
    <div style={{ background:"#0F1724", border:"1px solid #1E293B", borderRadius:14, padding:"14px 14px 10px", marginBottom:10 }}>
      <p style={{ fontSize:14, fontWeight:700, color:"#F1F5F9", margin:"0 0 10px" }}>{exercise}</p>
      <div style={{ display:"grid", gridTemplateColumns:"28px 1fr 1fr 24px", gap:6, marginBottom:6 }}>
        <span style={{ fontSize:10, color:"#475569", fontWeight:700 }}>SET</span>
        <span style={{ fontSize:10, color:"#475569", fontWeight:700, textAlign:"center" }}>KG / LBS</span>
        <span style={{ fontSize:10, color:"#475569", fontWeight:700, textAlign:"center" }}>REPS</span>
        <span/>
      </div>
      {sets.map((set,idx)=>(
        <div key={idx} style={{ display:"grid", gridTemplateColumns:"28px 1fr 1fr 24px", gap:6, marginBottom:6, alignItems:"center" }}>
          <div style={{ width:24, height:24, borderRadius:6, background:"#1E293B", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:800, color }}>{idx+1}</div>
          <input type="number" inputMode="decimal" placeholder="0" value={set.weight}
            onChange={e=>onSetChange(idx,"weight",e.target.value)}
            style={{ background:"#1E293B", border:"1px solid #334155", borderRadius:8, color:"#F1F5F9", fontSize:15, fontWeight:700, padding:"6px 8px", width:"100%", boxSizing:"border-box", textAlign:"center", outline:"none" }}/>
          <input type="number" inputMode="numeric" placeholder="0" value={set.reps}
            onChange={e=>onSetChange(idx,"reps",e.target.value)}
            style={{ background:"#1E293B", border:"1px solid #334155", borderRadius:8, color:"#F1F5F9", fontSize:15, fontWeight:700, padding:"6px 8px", width:"100%", boxSizing:"border-box", textAlign:"center", outline:"none" }}/>
          <button onClick={()=>onRemoveSet(idx)} disabled={sets.length<=1}
            style={{ background:"transparent", border:"none", color:sets.length<=1?"#1E293B":"#475569", fontSize:14, cursor:sets.length<=1?"default":"pointer", padding:0 }}>✕</button>
        </div>
      ))}
      <button onClick={onAddSet}
        style={{ background:"transparent", border:`1px dashed ${color}40`, color, borderRadius:8, padding:"6px", fontSize:12, fontWeight:700, cursor:"pointer", width:"100%", marginTop:4 }}>
        + Add Set
      </button>
    </div>
  );
}