const $ = (s) => document.querySelector(s),
  esc = (x) =>
    String(x)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll('"', "&quot;");
const btn = (t, a, c = "") =>
  `<button class="${c}" onclick="${a}">${t}</button>`;
const types = ["Strength", "Warm-up", "Cardio"],
  fields = [
    "Weight (kg)",
    "Height (cm)",
    "Waist (cm)",
    "Chest (cm)",
    "Hips (cm)",
    "Arm (cm)",
    "Thigh (cm)",
  ];
const names = ["Push", "Pull", "Legs", "Upper body", "Lower body"];
const plans = [
  "Bench press,Overhead press,Incline dumbbell press,Lateral raise,Triceps pushdown",
  "Lat pulldown,Seated row,Face pull,Hammer curl",
  "Squat,Romanian deadlift,Leg press,Calf raise",
  "Dumbbell press,Pull-up,Cable row,Biceps curl",
  "Front squat,Hip thrust,Leg curl,Reverse lunge",
].map((s, i) => [
  { name: "Easy walk", type: 1, n: 1, r: 5, rest: 0 },
  ...s.split(",").map((name) => ({ name, type: 0, n: 3, r: 10, rest: 90 })),
  ...(i == 4 ? [{ name: "Bike", type: 2, n: 1, r: 15, rest: 0 }] : []),
]);
let db = JSON.parse(localStorage.getItem("forge")) || {
  v: 1,
  plans,
  names,
  history: [],
  body: [],
  day: 0,
  active: null,
};
let page = 0;
function save() {
  try {
    localStorage.setItem("forge", JSON.stringify(db));
  } catch {
    alert("Storage full. Back up your data now. Changes may not persist.");
  }
}
const dateOf = (t) =>
  new Date(t).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const clock = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
const elapsed = (t) => Math.max(0, Math.floor((Date.now() - t) / 1000));
const units = (e) => (e.type ? ["min", "km"] : ["reps", "kg"]);
const row = (a, b) => `<div class=row><div class=grow>${a}</div>${b}</div>`;
const current = () => db.plans[db.day];
function go(p) {
  page = p;
  draw();
  scrollTo(0, 0);
}
function draw() {
  $("#date").textContent = dateOf(Date.now());
  $("nav").innerHTML = ["Train", "History", "Body", "Data"]
    .map((t, i) => btn(t, `go(${i})`, page === i ? "on" : ""))
    .join("");
  $("main").innerHTML = [home, historyView, bodyView, dataView][page]();
  tick();
}
function home() {
  if (db.active) return session();
  let d = db.day,
    list = current();
  return `<div class="row days">${db.names.map((_, i) => btn("Day " + (i + 1), `db.day=${i};save();draw()`, i === d ? "on" : "")).join("")}</div>
 <article><svg width="200" height="260" fill="none" stroke="#abcF43">${Array.from({ length: 25 }, (_, i) => `<ellipse cx="116" cy="125" rx="${16 + i * 3}" ry="${50 + i * 4}" transform="rotate(${i * 3} 116 125)"/>`).join("")}</svg>
 <em>DAY 0${d + 1} / 05</em><h1>${esc(db.names[d])}</h1><div>${list.length} activities · ${list.reduce((n, e) => n + (e.type ? 0 : e.n), 0)} working sets</div>
 ${btn("Start workout　↗", "start()")}</article>
 ${row("<h2>Routine</h2>", btn("Rename day", "renameDay()", "link"))}
 ${list.map((e, i) => `<section class=row><span class=num>0${i + 1}</span><div class=grow><h3>${esc(e.name)}</h3><small>${e.type ? types[e.type] + " · " : ""}${e.n} × ${e.r} ${units(e)[0]}${e.rest ? " · " + e.rest + "s rest" : ""}</small></div>${btn("Edit", `edit(${i})`)}</section>`).join("")}
 ${btn("＋ Add exercise, warm-up or cardio", "edit()", "go")}`;
}
function renameDay() {
  let n = prompt("Day name", db.names[db.day])?.trim();
  if (n) {
    db.names[db.day] = n;
    save();
    draw();
  }
}
function entry(e) {
  return {
    ...e,
    sets: Array.from({ length: e.n }, () => ({ a: e.r, b: 0, done: false })),
  };
}
function edit(i = -1) {
  let e = current()[i] || { name: "", type: 0, n: 3, r: 10, rest: 90 };
  $("main").innerHTML =
    `<h1>${i < 0 ? "Add activity" : "Edit activity"}</h1><form>
 <label>Name<input id=title required maxlength=80 value="${esc(e.name)}"></label>
 <label>Type<select id=kind onchange="$('#target').textContent=this.value==0?'Reps':'Minutes';$('#count').value=this.value==0?3:1;$('#rest').value=this.value==0?90:0">${types.map((t, j) => `<option value=${j} ${j === e.type ? "selected" : ""}>${t}</option>`).join("")}</select></label>
 <div class=row><label>Sets<input type=number required min=1 max=50 id=count value=${e.n}></label><label><span id=target>${units(e)[0]}</span><input type=number required min=1 max=999 id=reps value=${e.r}></label></div>
 <label>Rest in seconds<input required type=number min=0 max=3600 id=rest value=${e.rest}></label>
 <button class=go>Save ${db.active ? "to this session" : "to routine"}</button></form>
 ${row(btn("Cancel", "go(0)"), i < 0 ? "" : btn("Remove", `if(confirm('Remove activity?')){current().splice(${i},1);save();go(0)}`, "danger"))}`;
  $("form").onsubmit = (ev) => {
    ev.preventDefault();
    let name = $("#title").value.trim();
    if (!name) return alert("Enter a name");
    let item = {
      name,
      type: +$("#kind").value,
      n: +$("#count").value,
      r: +$("#reps").value,
      rest: +$("#rest").value,
    };
    if (db.active) db.active.list.push(entry(item));
    else current()[i < 0 ? current().length : i] = item;
    save();
    go(0);
  };
  scrollTo(0, 0);
}
function start() {
  if (!current().length) return alert("Add an activity first");
  db.active = {
    name: db.names[db.day],
    start: Date.now(),
    note: "",
    list: current().map(entry),
    until: 0,
  };
  save();
  go(0);
}
function tick() {
  let w = db.active,
    t = $("#timer");
  if ($("#elapsed") && w) $("#elapsed").textContent = clock(elapsed(w.start));
  t.hidden = !w?.until;
  if (t.hidden) return;
  let s = Math.ceil((w.until - Date.now()) / 1000);
  t.innerHTML = `<b>${s > 0 ? "Rest " + clock(s) : "Rest complete"}</b>　${btn("+15s", "db.active.until=Math.max(Date.now(),db.active.until)+15000;save();tick()")} ${btn(s > 0 ? "Skip" : "OK", "db.active.until=0;save();tick()")}`;
}
setInterval(tick, 1000);
function session() {
  let w = db.active;
  return (
    row(
      `<h2>${esc(w.name)} · <b id=elapsed></b></h2>`,
      btn("Finish", "finish()", "on"),
    ) +
    w.list
      .map((e, i) => {
        let last = db.history
          .flatMap((h) => h.list)
          .find((x) => x.name === e.name && x.type === e.type);
        return `<section><small>${types[e.type]} · ${e.rest}s rest</small><h2>${esc(e.name)}</h2>${last ? `<p>Last time · ${summary(last)}</p>` : ""}
 <small class=line><span>#</span><span>${units(e)[0]}</span><span>${units(e)[1]}</span><span>Done</span></small>
 ${e.sets.map((s, j) => `<div class=line>${j + 1}${["a", "b"].map((k) => `<input aria-label="${units(e)[k]}" type=number min=0 step=any value="${s[k] ?? ""}" ${s.done ? "disabled" : ""} oninput="db.active.list[${i}].sets[${j}].${k}=this.value===''?null:+this.value;save()">`).join("")}${btn("✓", `toggleSet(${i},${j})`, s.done ? "on" : "")}</div>`).join("")}
 ${btn("＋ Set", `db.active.list[${i}].sets.push({a:${e.r},b:0,done:false});save();draw()`, "link")}</section>`;
      })
      .join("") +
    btn("＋ Add activity", "edit()") +
    `<label>Session notes<input value="${esc(w.note)}" oninput="db.active.note=this.value;save()"></label>` +
    btn("Finish workout", "finish()", "go") +
    btn(
      "Discard",
      "if(confirm('Discard session?')){db.active=null;save();go(0)}",
      "danger",
    )
  );
}
function toggleSet(i, j) {
  let w = db.active,
    e = w.list[i],
    s = e.sets[j];
  if (!(s.a > 0) || (!e.type && !Number.isInteger(s.a)) || s.b < 0)
    return alert("Check reps or minutes and load or distance");
  s.b = s.b || 0;
  s.done = !s.done;
  w.until = s.done && e.rest ? Date.now() + 1000 * e.rest : 0;
  save();
  draw();
}
function finish() {
  let w = db.active,
    list = w.list
      .map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) }))
      .filter((e) => e.sets.length);
  if (!list.length) return alert("Check a completed set first");
  if (!confirm("Save only checked sets and finish?")) return;
  db.history.unshift({ ...w, list, duration: elapsed(w.start), until: 0 });
  db.active = null;
  db.day = (db.day + 1) % 5;
  save();
  go(1);
}

function summary(e) {
  return e.sets
    .map(
      (s) =>
        `${s.a} ${units(e)[0]}${s.b ? " × " + s.b + " " + units(e)[1] : ""}`,
    )
    .join(" · ");
}
const removeBtn = (key, i) =>
  btn(
    "Delete",
    `if(confirm('Delete this entry?')){db.${key}.splice(${i},1);save();draw()}`,
    "danger",
  );
function historyView() {
  let best = new Map();
  for (let h of db.history)
    for (let e of h.list)
      if (!e.type)
        for (let s of e.sets)
          if (s.b > (best.get(e.name) || 0)) best.set(e.name, s.b);
  return (
    `<h1>History</h1><p>${db.history.length} sessions · ${db.history.filter((h) => elapsed(h.start) < 604800).length} in the last 7 days</p>` +
    (best.size
      ? `<details><summary>Personal bests · heaviest load</summary>${[...best].map(([n, b]) => row(esc(n), b + " kg")).join("")}</details>`
      : "") +
    (db.history
      .map(
        (
          h,
          i,
        ) => `<details ${i ? "" : "open"}><summary>${esc(h.name)} · ${dateOf(h.start)}</summary>
 <p>${clock(h.duration)} elapsed · ${+h.list.reduce((v, e) => v + (e.type ? 0 : e.sets.reduce((a, s) => a + s.a * s.b, 0)), 0).toFixed(1)} kg volume</p>
 ${h.list.map((e) => `<h3>${esc(e.name)} · ${types[e.type]}</h3><p>${summary(e)}</p>`).join("")}
 <p>${esc(h.note)}</p>${removeBtn("history", i)}</details>`,
      )
      .join("") ||
      "<section>Finish a workout to see your sets and personal bests here.</section>")
  );
}
function bodyView() {
  let weights = db.body.map((x) => x.values[0]).filter(Boolean);
  return (
    `<h1>Measurements</h1>${weights.length ? `<article><em>LATEST WEIGHT</em><h1>${weights[0]} kg</h1>${weights.length > 1 ? `${+(weights[0] - weights[1]).toFixed(2)} kg since previous weigh-in` : ""}</article>` : ""}
 <form onsubmit="measure(event)"><section>${fields.map((f) => `<label class=row>${f}<input style="width:45%" type=number min=0.01 step=any max=2000></label>`).join("")}
 <button class=go>Save measurements</button></section></form>` +
    db.body
      .map(
        (x, i) =>
          `<section>${row(`<b>${dateOf(x.time)}</b>`, removeBtn("body", i))}${x.values.map((v, j) => (v ? row(fields[j], v) : "")).join("")}</section>`,
      )
      .join("")
  );
}
function measure(ev) {
  ev.preventDefault();
  let values = [...document.querySelectorAll("form input")].map(
    (el) => +el.value || null,
  );
  if (!values.some(Boolean)) return alert("Enter at least one measurement");
  db.body.unshift({ time: Date.now(), values });
  save();
  go(2);
}
function dataView() {
  return `<h1>Your data</h1><section><h2>Backup & restore</h2><p>Records stay on this device. Save a private copy before uninstalling or changing phones. Files are unencrypted.</p>
 ${btn("Save full backup", "download(false)", "go")}${btn("Restore from file", "window.Device?Device.open():$('#file').click()")}</section>
 <section><h2>Spreadsheet</h2><p>Completed sets, notes and body measurements.</p>${btn("Export CSV", "download(true)")}</section>`;
}
function csvText() {
  let rows = [
    [
      "Time",
      "Workout",
      "Elapsed seconds",
      "Activity",
      "Type",
      "Set",
      "Reps",
      "kg",
      "Minutes",
      "km",
      "Rest target seconds",
      "Notes",
      ...fields,
    ],
  ];
  for (let h of db.history)
    for (let e of h.list)
      e.sets.forEach((s, i) =>
        rows.push([
          new Date(h.start).toISOString(),
          h.name,
          h.duration,
          e.name,
          types[e.type],
          i + 1,
          ...(e.type ? ["", "", s.a, s.b] : [s.a, s.b, "", ""]),
          e.rest,
          h.note,
          ...fields.map(() => ""),
        ]),
      );
  for (let x of db.body)
    rows.push([
      new Date(x.time).toISOString(),
      "Body",
      ...Array(10).fill(""),
      ...x.values,
    ]);
  return rows
    .map((r) =>
      r
        .map(
          (v) =>
            '"' +
            String(v ?? "")
              .replace(/^\s*[=+@-]/, "'$&")
              .replaceAll('"', '""') +
            '"',
        )
        .join(","),
    )
    .join("\r\n");
}
function download(csv) {
  let data = csv ? csvText() : JSON.stringify(db);
  if (window.Device) return Device.save(data, csv);
  let a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data]));
  a.download = csv ? "Forge.csv" : "Forge-backup.json";
  a.click();
}
function restore(raw) {
  try {
    let x = JSON.parse(raw);
    const num = (n) => Number.isFinite(n) && Math.abs(n) < 1e15,
      str = (s) => typeof s === "string",
      arr = (a, f) => Array.isArray(a) && a.every(f);
    const exercise = (e) =>
      str(e.name) &&
      [0, 1, 2].includes(e.type) &&
      Number.isInteger(e.n) &&
      e.n > 0 &&
      e.n <= 50 &&
      num(e.r) &&
      num(e.rest);
    const workout = (h) =>
      str(h.name) &&
      str(h.note) &&
      num(h.start) &&
      num(h.until) &&
      arr(
        h.list,
        (e) =>
          exercise(e) &&
          arr(
            e.sets,
            (s) =>
              typeof s.done === "boolean" &&
              [s.a, s.b].every((v) => num(v) || (!s.done && v === null)),
          ),
      );
    if (
      !(
        x.v === 1 &&
        [0, 1, 2, 3, 4].includes(x.day) &&
        arr(x.names, str) &&
        x.names.length === 5 &&
        arr(x.plans, (p) => arr(p, exercise)) &&
        x.plans.length === 5 &&
        arr(x.history, (h) => workout(h) && num(h.duration)) &&
        (x.active === null || workout(x.active)) &&
        arr(
          x.body,
          (b) =>
            num(b.time) &&
            arr(b.values, (v) => v === null || num(v)) &&
            b.values.length === fields.length,
        )
      )
    )
      throw Error();
    if (
      confirm(
        `Replace all data with ${x.history.length} workouts and ${x.body.length} measurements plus the backed-up plan?`,
      )
    ) {
      localStorage.setItem("forge", JSON.stringify(x));
      db = x;
      go(0);
    }
  } catch {
    alert("Cannot restore file. Check backup format and available storage.");
  }
}
draw();
