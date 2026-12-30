import { useEffect, useState } from "react";
import { LayoutDashboard, Leaf, Trophy, Flag, History, BookOpen, User, Mail, Lock, Bus, Bike, Wind, Utensils, Droplets, Recycle, X } from "lucide-react";
import { PieChart, Pie, Cell, LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

const CAR = 0.14, TWO = 0.0319, GOAL = 5;
const ACTIONS = [
  { id: "bus", name: "City bus commute", cat: "Travel", ef: 0.015161, pts: 20, Icon: Bus, tone: "bg-sky-100 text-sky-700" },
  { id: "cycle", name: "Cycle or walk", cat: "Travel", ef: 0, pts: 20, Icon: Bike, tone: "bg-sky-100 text-sky-700" },
  { id: "ac", name: "Switch off AC or fans", cat: "Energy", pts: 5, Icon: Wind, tone: "bg-amber-100 text-amber-700" },
  { id: "meal", name: "Plant-based canteen meal", cat: "Food", pts: 5, Icon: Utensils, tone: "bg-emerald-100 text-emerald-700" },
  { id: "bottle", name: "Refillable bottle", cat: "Waste", pts: 5, Icon: Droplets, tone: "bg-violet-100 text-violet-700" },
  { id: "sort", name: "Dry and wet segregation", cat: "Waste", pts: 5, Icon: Recycle, tone: "bg-violet-100 text-violet-700" },
];
const CHALLENGES = [["green", "Green Commute Week", "Travel", 50], ["waste", "Zero Waste Drive", "Waste", 40], ["power", "Power Down Challenge", "Energy", 30]];
const BOARDS = {
  Students: [["Asha", 140], ["Vikram", 95], ["Meena", 60]],
  Departments: [["Computer Science", 390], ["Mechanical", 340], ["Electronics", 310]],
};
const TABS = [["Dashboard", LayoutDashboard], ["Actions", Leaf], ["Challenges", Flag], ["Leaderboard", Trophy], ["History", History], ["Methodology", BookOpen], ["Profile", User]];
const card = "bg-white border border-slate-200 rounded-3xl p-5 shadow-sm";
const btn = "bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-4 py-2 text-sm font-semibold";
const iso = (ago) => { const d = new Date(); d.setDate(d.getDate() - ago); return d.toLocaleDateString("en-CA"); };
const find = (id) => ACTIONS.find((a) => a.id === id);
const SEED = [
  { date: iso(5), id: "bus", km: 10, saved: 1.25, pts: 20 },
  { date: iso(3), id: "cycle", km: 4, saved: 0.56, pts: 20 },
  { date: iso(2), id: "bottle", km: 0, saved: 0, pts: 5 },
  { date: iso(1), id: "bus", km: 12, saved: 1.5, pts: 20 },
];
function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; }
}

export default function App() {
  const [user, setUser] = useState(() => load("eco-user", null));
  const [role, setRole] = useState(() => (load("eco-user", null)?.isAdmin ? "Admin" : "Student"));
  const [tab, setTab] = useState("Dashboard");
  const [logs, setLogs] = useState(() => load("eco-logs", SEED));
  const [joined, setJoined] = useState(() => load("eco-joined", []));
  const [open, setOpen] = useState(null);
  const [km, setKm] = useState("10");
  const [base, setBase] = useState(() => user?.commute === "two" ? TWO : CAR);
  const [msg, setMsg] = useState("");
  const [cat, setCat] = useState("All");
  const [board, setBoard] = useState("Departments");

  useEffect(() => {
    try {
      localStorage.setItem("eco-logs", JSON.stringify(logs));
      localStorage.setItem("eco-joined", JSON.stringify(joined));
      localStorage.setItem("eco-user", JSON.stringify(user?.remember === false ? null : user));
    } catch { /* storage unavailable */ }
  }, [logs, joined, user]);
  const ok = logs.filter((l) => l.status !== "Flagged" && l.status !== "Rejected");

  const week = [6, 5, 4, 3, 2, 1, 0].map((n) => {
    const date = iso(n);
    const kg = ok.filter((l) => l.date === date).reduce((s, l) => s + l.saved, 0);
    return { day: new Date(date + "T12:00").toLocaleDateString("en-IN", { weekday: "short" }), date, kg: Number(kg.toFixed(2)) };
  });
  const recent = ok.filter((l) => l.date >= week[0].date);
  const saved = recent.reduce((s, l) => s + l.saved, 0);
  const points = ok.reduce((s, l) => s + l.pts, 0);
  const pct = Math.min(100, Math.round((saved / GOAL) * 100));
  const action = open && find(open);
  const travel = action && action.cat === "Travel";
  const preview = travel ? Math.max(0, (Number(km) || 0) * (base - action.ef)) : 0;

  const start = (id) => { setOpen(id); setMsg(""); };
  function save() {
    const today = logs.filter((l) => l.date === iso(0));
    const n = Number(km);
    if (travel && !(n > 0 && n <= 200)) return setMsg("Enter a distance above 0 and up to 200 km.");
    if (travel && today.filter((l) => find(l.id)?.cat === "Travel").length >= 2) return setMsg("Daily limit: 2 commute trips.");
    if (!travel && today.some((l) => l.id === open)) return setMsg("Already logged today.");
    setLogs([...logs, { date: iso(0), id: open, km: travel ? n : 0, saved: preview, pts: action.pts, base: travel ? base : 0, status: travel && n > 30 ? "Flagged" : "Accepted" }]);
    setOpen(null);
  }

  const tiles = (list) => (
    <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
      {list.map(({ id, name, cat, pts, Icon, tone }) => (
        <button key={id} onClick={() => start(id)} className={card + " text-left hover:-translate-y-1 hover:shadow-lg transition"}>
          <span className={"inline-flex p-3 rounded-2xl " + tone}><Icon size={22} /></span>
          <div className="font-semibold mt-3">{name}</div>
          <div className="text-sm text-slate-500">{cat} · +{pts} pts</div>
        </button>
      ))}
    </div>
  );

  const table = logs.length === 0 ? <p className="text-slate-500">No activities yet.</p> : (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead><tr className="text-slate-500"><th>Date</th><th>Action</th><th>CO₂ saved</th><th>Points</th><th>Status</th></tr></thead>
        <tbody>
          {[...logs].reverse().map((l, i) => (
            <tr key={i} className="border-t border-slate-100">
              <td className="py-3">{l.date}</td>
              <td>{find(l.id)?.name}{l.km ? `, ${l.km} km` : ""}</td>
              <td className="tabular-nums">{l.saved.toFixed(2)} kg</td>
              <td className="tabular-nums">{l.pts}</td>
              <td>{l.status || "Accepted"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  if (!user) return <Login onDone={(u) => { setUser(u); setRole(u.isAdmin ? "Admin" : "Student"); setTab("Dashboard"); }} />;

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 lg:flex">
      <nav className="fixed bottom-0 inset-x-0 z-10 flex bg-white border-t border-slate-200 lg:sticky lg:top-0 lg:h-screen lg:w-60 lg:flex-col lg:border-r lg:p-4 lg:gap-1">
        <div className="hidden lg:flex items-center gap-2 text-xl font-extrabold mb-6"><span className="bg-emerald-600 text-white p-2 rounded-xl"><Leaf size={18} /></span>EcoPulse</div>
        {TABS.map(([name, Icon]) => (
          <button key={name} onClick={() => setTab(name)} className={"flex-1 lg:flex-none flex flex-col lg:flex-row items-center gap-1 lg:gap-3 p-2 lg:p-3 rounded-xl text-xs lg:text-sm " + (tab === name ? "bg-emerald-50 text-emerald-700 font-semibold" : "text-slate-500")}>
            <Icon size={18} /><span className="hidden sm:inline">{name}</span>
          </button>
        ))}
      </nav>

      <main className="flex-1 min-w-0 p-4 pb-24 lg:p-8 space-y-4">
        <header className="flex justify-between items-center">
          <div><h1 className="text-3xl font-extrabold tracking-tight">{role === "Admin" ? "Campus insights" : tab}</h1><p className="text-slate-500 text-sm">Climate action, made measurable.</p></div>
          {user.isAdmin && <div className="flex rounded-full bg-white border border-slate-200 p-1 text-sm">
            {["Student", "Admin"].map((x) => <button key={x} onClick={() => setRole(x)} className={"px-3 py-1 rounded-full " + (role === x ? "bg-emerald-600 text-white" : "text-slate-500")}>{x}</button>)}
          </div>}
        </header>

        {role === "Admin" ? <Admin logs={logs} setLogs={setLogs} /> : (<>
        {tab === "Dashboard" && (
          <div className={card}>
            <p className="text-xs font-bold text-emerald-700">SUGGESTED FOR YOU (rule-based)</p>
            <div className="flex flex-wrap items-center justify-between gap-3 mt-2"><p>Short trip under 3 km? Try walking or cycling.</p><button className={btn} onClick={() => start("cycle")}>Try action</button></div>
            <div className="flex flex-wrap items-center justify-between gap-3 mt-2"><p>Carry a refillable bottle today.</p><button className={btn} onClick={() => start("bottle")}>Try action</button></div>
          </div>
        )}
        {tab === "Profile" && <Profile user={user} setUser={setUser} />}

        {tab === "Dashboard" && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 auto-rows-[minmax(150px,auto)] grid-flow-row-dense">
            <div className="col-span-2 row-span-2 rounded-[2rem] p-7 text-white bg-gradient-to-br from-emerald-500 via-emerald-700 to-teal-900 flex flex-col justify-between">
              <p className="text-emerald-100">CO₂ saved, last 7 days (estimate)</p>
              <p className="text-7xl font-black tabular-nums tracking-tighter">{saved.toFixed(2)}<span className="text-2xl"> kg</span></p>
              <div>
                <div className="h-4 rounded-full bg-white/20"><div className="h-4 rounded-full bg-lime-300" style={{ width: pct + "%" }} /></div>
                <p className="text-sm text-emerald-100 mt-2">{pct}% of your {GOAL} kg weekly goal</p>
              </div>
            </div>
            <div className="rounded-[2rem] p-5 bg-slate-900 text-white flex flex-col justify-between">
              <Trophy className="text-amber-300" />
              <div><p className="text-4xl font-black">Lv {Math.floor(points / 100) + 1}</p><p className="text-sm text-slate-300">{100 - (points % 100)} pts to next</p></div>
            </div>
            <div className="rounded-[2rem] p-5 bg-amber-300 text-amber-950 flex flex-col justify-between">
              <Flag />
              <div><p className="text-4xl font-black">{new Set(recent.map((l) => l.date)).size}/7</p><p className="text-sm">active days</p></div>
            </div>
            {["bus", "cycle"].map((id) => {
              const { name, pts, Icon } = find(id);
              return (
                <button key={id} onClick={() => start(id)} className={"rounded-[2rem] p-5 text-left flex flex-col justify-between hover:scale-[1.03] transition " + (id === "bus" ? "bg-sky-200 text-sky-950" : "bg-violet-200 text-violet-950")}>
                  <Icon size={34} />
                  <div><p className="font-bold leading-tight">{name}</p><p className="text-sm">Tap to log, +{pts}</p></div>
                </button>
              );
            })}
            <div className={card + " col-span-2 md:col-span-3 !rounded-[2rem]"}>
              <h2 className="font-bold mb-3">Travel CO₂ saved (kg)</h2>
              <ResponsiveContainer width="100%" height={210}>
                <BarChart data={week}><XAxis dataKey="day" axisLine={false} tickLine={false} /><YAxis width={32} axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="kg" fill="#10b981" radius={[12, 12, 12, 12]} /></BarChart>
              </ResponsiveContainer>
            </div>
            <div className="col-span-2 md:col-span-1 md:row-span-2 rounded-[2rem] p-5 bg-emerald-100 space-y-2">
              <h2 className="font-bold">Quick log</h2>
              {ACTIONS.slice(2).map(({ id, name, Icon }) => (
                <button key={id} onClick={() => start(id)} className="w-full flex items-center gap-3 bg-white rounded-2xl p-3 text-sm font-semibold text-left"><Icon size={20} className="shrink-0 text-emerald-600" />{name}</button>
              ))}
            </div>
            <div className={card + " col-span-2 !rounded-[2rem]"}>
              <h2 className="font-bold mb-2">Recent activity</h2>
              {[...logs].reverse().slice(0, 4).map((l, i) => <div key={i} className="flex justify-between py-2 border-t border-slate-100 text-sm"><span>{find(l.id)?.name}</span><b>+{l.pts}</b></div>)}
            </div>
            <button onClick={() => setTab("Leaderboard")} className="rounded-[2rem] p-5 bg-rose-200 text-rose-950 text-left flex flex-col justify-between">
              <Trophy /><div><p className="text-3xl font-black">{points} pts</p><p className="text-sm">See leaderboard</p></div>
            </button>
          </div>
        )}

        {tab === "Actions" && (
          <>
            <div className="flex flex-wrap gap-2">
              {["All", "Travel", "Energy", "Food", "Waste"].map((c) => (
                <button key={c} onClick={() => setCat(c)} className={"px-4 py-1 rounded-full text-sm border " + (cat === c ? "bg-emerald-600 border-emerald-600 text-white" : "bg-white border-slate-200")}>{c}</button>
              ))}
            </div>
            {tiles(ACTIONS.filter((a) => cat === "All" || a.cat === cat))}
          </>
        )}

        {tab === "Challenges" && (
          <div className="grid md:grid-cols-3 gap-4">
            {CHALLENGES.map(([id, name, type, target]) => {
              const got = recent.filter((l) => find(l.id)?.cat === type).reduce((s, l) => s + l.pts, 0);
              const on = joined.includes(id);
              return (
                <div key={id} className={card}>
                  <h2 className="font-bold">{name}</h2>
                  <p className="text-sm text-slate-500">Earn {target} {type.toLowerCase()} points in 7 days</p>
                  <div className="h-3 bg-slate-100 rounded-full my-3"><div className="h-3 rounded-full bg-emerald-500" style={{ width: (on ? Math.min(100, (got / target) * 100) : 0) + "%" }} /></div>
                  <button className={btn} onClick={() => setJoined(on ? joined.filter((j) => j !== id) : [...joined, id])}>{on ? "Leave" : "Join challenge"}</button>
                </div>
              );
            })}
          </div>
        )}

        {tab === "Leaderboard" && (
          <div className={card}>
            <div className="flex gap-2 mb-3">
              {Object.keys(BOARDS).map((b) => <button key={b} onClick={() => setBoard(b)} className={"px-4 py-1 rounded-full text-sm " + (board === b ? "bg-emerald-600 text-white" : "bg-slate-100")}>{b}</button>)}
            </div>
            {[...BOARDS[board].map(([n, p]) => [n, n === user?.dept ? p + points : p]), ...(board === "Students" ? [["You", points]] : [])]
              .sort((a, b) => b[1] - a[1])
              .map(([n, p], i) => (
                <div key={n} className="flex justify-between border-t border-slate-100 py-3"><span><b className="mr-3">{i + 1}</b>{n}</span><span className="tabular-nums">{p} pts</span></div>
              ))}
            <p className="text-xs text-slate-500 mt-2">Sample names and scores.</p>
          </div>
        )}

        {tab === "History" && <div className={card}>{table}</div>}

        {tab === "Methodology" && (
          <div className={card + " space-y-3 text-slate-600"}>
            <p><b>Saved = distance × (baseline factor − alternative factor)</b></p>
            <p>Factors in kg CO₂/km: petrol hatchback {CAR}, two-wheeler {TWO}, city bus 0.015161 per passenger. Source: India GHG Program road transport factors, 2015 version 1.0 (consultation draft).</p>
            <p>Walking and cycling count as zero direct emissions. Energy, food and waste actions earn points only until factors are sourced. Figures are estimates, not verified reductions.</p>
          </div>
        )}
        </>)}
      </main>

      {open && (
        <div className="fixed inset-0 z-20 flex justify-end bg-slate-900/40">
          <div className="bg-white w-full max-w-sm p-6 space-y-4 overflow-y-auto">
            <div className="flex justify-between"><h2 className="text-xl font-bold">{action.name}</h2><button aria-label="Close" onClick={() => setOpen(null)}><X /></button></div>
            {travel && (
              <>
                <label className="block text-sm">Distance (km)<input type="number" value={km} onChange={(e) => setKm(e.target.value)} className="mt-1 w-full border border-slate-200 rounded-xl p-3" /></label>
                <label className="block text-sm">Compared with
                  <select value={base} onChange={(e) => setBase(Number(e.target.value))} className="mt-1 w-full border border-slate-200 rounded-xl p-3">
                    <option value={CAR}>Petrol car</option>
                    <option value={TWO}>Petrol two-wheeler</option>
                  </select>
                </label>
                <div className="bg-emerald-50 rounded-xl p-4 text-emerald-800 font-bold">{preview.toFixed(2)} kg CO₂ saved</div>
              </>
            )}
            {travel && Number(km) > 30 && <p className="rounded-xl bg-amber-100 text-amber-800 p-3 text-sm">Over 30 km: held for moderator review. Points count after approval.</p>}
            {msg && <p className="text-sm text-red-600">{msg}</p>}
            <button className={btn + " w-full"} onClick={save}>Log action</button>
          </div>
        </div>
      )}
    </div>
  );
}

const field = "focus:outline-none focus:ring-2 focus:ring-emerald-500 mt-1 w-full border border-slate-200 rounded-xl p-3 bg-white";
function Fields({ form, set }) {
  return (
    <>
      <label className="block text-sm">Name<input required value={form.name} onChange={(e) => set({ ...form, name: e.target.value })} className={field} /></label>
      <label className="block text-sm">Department<select value={form.dept} onChange={(e) => set({ ...form, dept: e.target.value })} className={field}>{BOARDS.Departments.map(([d]) => <option key={d}>{d}</option>)}</select></label>
      <label className="block text-sm">Usual commute<select value={form.commute} onChange={(e) => set({ ...form, commute: e.target.value })} className={field}><option value="car">Petrol car</option><option value="two">Petrol two-wheeler</option></select></label>
    </>
  );
}
function Login({ onDone }) {
  const [signup, setSignup] = useState(false);
  const [form, set] = useState({ name: "", email: "", dept: "Computer Science", commute: "car" });
  const [pass, setPass] = useState("");
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const errors = {
    name: signup && form.name.trim().length < 2 ? "Enter your full name (at least 2 letters)." : "",
    email: /^[^\s@]+@([a-z0-9-]+\.)+(ac\.in|edu)$/i.test(form.email.trim()) ? "" : "Use a college email ending in .ac.in or .edu",
    pass: /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(pass) ? "" : "At least 8 characters, with a letter and a number.",
  };
  const err = (key) => tried && errors[key] && <span className="block text-red-600 text-xs mt-1">{errors[key]}</span>;

  function submit(e) {
    e.preventDefault();
    setTried(true);
    setNote("");
    if (Object.values(errors).some(Boolean)) return setNote("Please fix the highlighted fields.");
    const email = form.email.trim().toLowerCase();
    const isAdmin = email === "admin@ecopulse.ac.in";
    if (isAdmin && signup) return setNote("This email is reserved. Sign-up is for students only.");
    if (isAdmin && pass !== "Admin@123") return setNote("Wrong admin password.");
    setBusy(true);
    const name = form.name.trim() || (isAdmin ? "Campus Admin" : email.split("@")[0]);
    setTimeout(() => onDone({ ...form, name, email, remember, isAdmin }), 700);
  }
  return (
    <div className="min-h-screen grid md:grid-cols-2 bg-slate-100">
      <div className="hidden md:flex flex-col justify-center gap-6 p-12 text-white bg-gradient-to-br from-emerald-600 to-slate-900">
        <div className="flex items-center gap-2 text-2xl font-extrabold"><Leaf />EcoPulse</div>
        <h2 className="text-5xl font-black leading-tight">Climate action, made measurable.</h2>
        <p className="text-emerald-100">Small daily choices, counted together across your campus.</p>
        <div className="rounded-3xl bg-white/10 p-5"><p className="text-sm text-emerald-100">This semester's campus impact (sample)</p><p className="text-3xl font-bold">1,420 kg CO₂</p><p className="text-sm">320 students (illustrative)</p></div>
        <ul className="space-y-2">{["Log eco habits quickly", "Formula-based estimates", "Department challenges"].map((t) => <li key={t} className="rounded-full bg-white/10 px-4 py-2 text-sm">✓ {t}</li>)}</ul>
      </div>
      <div className="flex items-center justify-center p-4">
        <form noValidate onSubmit={submit} className={card + " w-full max-w-md space-y-3"}>
          <div className="flex items-center gap-2 font-extrabold text-emerald-700"><Leaf size={20} />EcoPulse</div>
          <h1 className="text-2xl font-extrabold">{signup ? "Create a campus account" : "Sign in to EcoPulse"}</h1>
          <p className="text-xs text-slate-500">Prototype: don't use a real password.</p>
          {note && <p role="alert" className="rounded-xl bg-red-50 text-red-700 text-sm p-3">{note}</p>}
          {signup && (<div><Fields form={form} set={set} />{err("name")}</div>)}
          <label className="block text-sm">College email<span className="relative block"><Mail size={16} className="absolute left-3 top-5 text-slate-400" /><input type="email" autoComplete="email" placeholder="rollnumber@college.ac.in" value={form.email} onChange={(e) => set({ ...form, email: e.target.value })} className={field + " pl-10"} /></span>{err("email")}</label>
          <label className="block text-sm">Password
            <span className="relative block">
              <Lock size={16} className="absolute left-3 top-5 text-slate-400" />
              <input type={show ? "text" : "password"} value={pass} onChange={(e) => setPass(e.target.value)} className={field + " pl-10 pr-16"} />
              <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-4 text-xs font-semibold text-emerald-700">{show ? "Hide" : "Show"}</button>
            </span>
            {err("pass")}
          </label>
          <div className="flex justify-between text-sm">
            <label className="flex items-center gap-2"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Remember me</label>
            <button type="button" className="text-emerald-700" onClick={() => setNote("Password reset needs the real backend. Not available in the demo.")}>Forgot password?</button>
          </div>
          <button disabled={busy} className={btn + " w-full disabled:opacity-60"}>{busy ? "Signing in..." : signup ? "Create account" : "Log in"}</button>
          
          <button type="button" className="text-sm text-emerald-700" onClick={() => { setSignup(!signup); setTried(false); setNote(""); }}>{signup ? "Already registered? Log in" : "New to EcoPulse? Create an account"}</button>
        </form>
      </div>
    </div>
  );
}
function Profile({ user, setUser }) {
  const [form, set] = useState(user);
  return (
    <form onSubmit={(e) => { e.preventDefault(); setUser(form); }} className={card + " max-w-md space-y-3"}>
      <p className="text-sm text-slate-500">{user.email}</p>
      <Fields form={form} set={set} />
      <button className={btn}>Save profile</button>
      <button type="button" className="ml-3 text-sm text-red-600" onClick={() => setUser(null)}>Sign out</button>
    </form>
  );
}
const MONTHS = [["Sep", 210], ["Oct", 260], ["Nov", 290], ["Dec", 345]];
function forecast() {
  const n = MONTHS.length, mx = (n - 1) / 2, my = MONTHS.reduce((a, m) => a + m[1], 0) / n;
  const slope = MONTHS.reduce((a, m, i) => a + (i - mx) * (m[1] - my), 0) / MONTHS.reduce((a, _, i) => a + (i - mx) ** 2, 0);
  const at = (i) => Math.round(my + slope * (i - mx));
  return [...MONTHS.map(([m, v], i) => ({ m, actual: v, predicted: i === n - 1 ? v : null })), { m: "Jan", predicted: at(n) }, { m: "Feb", predicted: at(n + 1) }];
}
function Box({ title, note, children }) {
  return <div className={card}><h2 className="font-bold">{title}</h2><p className="text-xs text-slate-500 mb-3">{note}</p>{children}</div>;
}
function Admin({ logs, setLogs }) {
  const groups = [{ name: "Eco-Champions", value: 24 }, { name: "Occasional", value: 48 }, { name: "Low participation", value: 28 }];
  const waste = [["Mon", 30], ["Tue", 28], ["Wed", 52], ["Thu", 33], ["Fri", 58]].map(([day, kg]) => ({ day, kg }));
  const [drive, setDrive] = useState(74);
  const flagged = logs.map((l, i) => ({ ...l, i })).filter((l) => l.status === "Flagged");
  const decide = (i, status) => setLogs(logs.map((l, j) => (j === i ? { ...l, status } : l)));
  return (
    <div className="grid lg:grid-cols-2 gap-4">
      <Box title="Behaviour groups" note="Sample data. K-Means planned.">
        <ResponsiveContainer width="100%" height={200}><PieChart><Pie data={groups} dataKey="value" innerRadius={50} outerRadius={80}>{["#059669", "#34d399", "#fbbf24"].map((c) => <Cell key={c} fill={c} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
        <p className="text-sm">{groups.map((g) => g.name + " " + g.value + "%").join(" · ")}</p>
      </Box>
      <Box title="CO₂ saved forecast (kg)" note="Linear regression on sample months.">
        <ResponsiveContainer width="100%" height={220}><LineChart data={forecast()}><XAxis dataKey="m" /><YAxis width={36} /><Tooltip /><Line dataKey="actual" stroke="#059669" strokeWidth={3} /><Line dataKey="predicted" stroke="#f59e0b" strokeWidth={3} strokeDasharray="6 4" /></LineChart></ResponsiveContainer>
      </Box>
      <Box title="Campaign turnout" note="Simulated values. Random Forest planned.">
        <p className="text-6xl font-black text-emerald-700">{drive}%</p>
        <select className={field} value={drive} onChange={(e) => setDrive(Number(e.target.value))}><option value={74}>Green Commute Week</option><option value={61}>Zero Waste Drive</option></select>
      </Box>
      <Box title="Waste by weekday (kg)" note="Sample data. Trend analysis planned.">
        <ResponsiveContainer width="100%" height={200}><BarChart data={waste}><XAxis dataKey="day" /><YAxis width={30} /><Tooltip /><Bar dataKey="kg" fill="#10b981" radius={[8, 8, 0, 0]} /></BarChart></ResponsiveContainer>
      </Box>
      <div className="lg:col-span-2">
        <Box title="Review queue" note="Rule: trips over 30 km. Isolation Forest planned.">
          {flagged.length === 0 && <p className="text-sm text-slate-500">Nothing to review. Log a 50 km trip as a student to test.</p>}
          {flagged.map((l) => (
            <div key={l.i} className="flex flex-wrap items-center gap-3 border-t border-slate-100 py-2 text-sm">
              <span className="flex-1">{find(l.id)?.name}, {l.km} km on {l.date}</span>
              <button className={btn} onClick={() => decide(l.i, "Accepted")}>Approve</button>
              <button className="text-red-600" onClick={() => decide(l.i, "Rejected")}>Reject</button>
            </div>
          ))}
        </Box>
      </div>
    </div>
  );
}
