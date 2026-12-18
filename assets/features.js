const paths = [
  "M3 8v8M6 5v14M18 5v14M21 8v8M6 12h12",
  "M3 12a9 9 0 1 0 3-6L3 9m0-6v6h6m3-2v6l4 2",
  "M4 20V4m0 16h17M8 15l4-6 4 3 5-7",
  "M9 4a3 3 0 1 0 6 0a3 3 0 1 0-6 0M3 9q9 4 18 0M9 11v4l-2 7m8-11v4l2 7",
  "M3 6h18M3 12h18M3 18h18M7 4v4m9 2v4m-6 2v4",
  "M5 12h14m-6-6 6 6-6 6",
  "M4 16 16 4l4 4-12 12H4zM13 7l4 4",
  "M6 6l12 12M6 18 18 6",
  "M5 4v16l14-8z",
];
function icon(i) {
  return `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${paths[i]}"/></svg>`;
}
function sheet(title, content) {
  let d = $("#sheet");
  d.innerHTML =
    row(`<h2>${esc(title)}</h2>`, btn("Close", "$('#sheet').close()", "bare")) +
    content;
  if (!d.open) d.showModal();
  d.scrollTop = 0;
}
function guideId(e) {
  return library.findIndex(
    (x) => x.name.toLowerCase() === e.name.toLowerCase(),
  );
}
function thumb(e) {
  let j = guideId(e);
  return j < 0
    ? `<span class=thumb>${icon(0)}</span>`
    : btn(
        `<img alt="View ${esc(e.name)} guide" src="${library[j].images[0]}">`,
        `guide(${j})`,
        "thumb",
      );
}
function guide(j, adding = false) {
  let m = library[j];
  sheet(
    m.name,
    `<small>${esc(m.muscle)} · ${esc(m.gear)}</small>
 ${m.images.map((src, k) => `<p>${k ? "Position B" : "Position A"}</p><img src="${src}" alt="${esc(m.name)} position ${k + 1}">`).join("")}
 ${adding ? btn("Add to workout", `choose(${j})`, "go") : ""}
 <h2>Technique</h2><ol>${m.steps.map((s) => `<li>${esc(s)}</li>`).join("")}</ol><small>Exercise guide · Free Exercise DB</small>`,
  );
}
function browse() {
  sheet(
    "Movement library",
    `<input type=search aria-label="Search library" placeholder="Search name, muscle or equipment" oninput="filterMoves(this.value)">${btn("＋ Create custom activity", "$('#sheet').close();edit()", "go")}<div id=matches></div>`,
  );
  filterMoves("");
}
function filterMoves(q) {
  $("#matches").innerHTML =
    library
      .map((m, j) =>
        [m.name, m.muscle, m.gear, types[m.type]]
          .join(" ")
          .toLowerCase()
          .includes(q.trim().toLowerCase())
          ? `<section class="row item">${btn(`<img alt="Preview ${m.name}" src="${m.images[0]}">`, `guide(${j},true)`, "thumb")}<div class=grow><h3>${m.name}</h3><small>${m.muscle} · ${m.gear}</small></div>${btn("Add", `choose(${j})`, "link")}</section>`
          : "",
      )
      .join("") || "<p>No matches. Create your own activity above.</p>";
}
function choose(j) {
  $("#sheet").close();
  edit();
  $("#title").value = library[j].name;
  $("#kind").value = library[j].type;
  $("#kind").onchange();
  if (library[j].type) $("#reps").value = library[j].type === 1 ? 5 : 15;
}
function weekOffset(days = 0) {
  let d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + days);
  return +d;
}
const goal = () =>
  Number.isInteger(db.goal) && db.goal >= 1 && db.goal <= 7 ? db.goal : 5;
function weekly() {
  let days = Array.from({ length: 7 }, (_, i) =>
    db.history.some(
      (h) => h.start >= weekOffset(i) && h.start < weekOffset(i + 1),
    ),
  );
  let n = days.filter(Boolean).length;
  return `<section class=week><div class=ring style="--pct:${Math.min(100, (n / goal()) * 100)}%"><span>${n}/${goal()}</span></div><div class=grow>${row(`<h3>${n >= goal() ? "Weekly goal reached" : "Training days"}</h3>`, btn("Set goal", "setGoal()", "link"))}<div class=weekdays>${days.map((hit, i) => `<span class="${hit ? "hit" : ""} ${i === (new Date().getDay() + 6) % 7 ? "today" : ""}">${"MTWTFSS"[i]}</span>`).join("")}</div></div></section>`;
}
function setGoal() {
  sheet(
    "Weekly training days",
    `<p>Each day with a finished session counts once. Weeks begin on Monday.</p><select id=goal>${Array.from({ length: 7 }, (_, i) => `<option value=${i + 1} ${i + 1 === goal() ? "selected" : ""}>${i + 1} days per week</option>`).join("")}</select>${btn("Save goal", "db.goal=+$('#goal').value;save();$('#sheet').close();draw()", "go")}`,
  );
}
function dashboard() {
  if (db.active) return session();
  let list = current(),
    d = db.day;
  return `<div class="row days">${db.names.map((_, i) => btn("Day " + (i + 1), `db.day=${i};save();draw()`, i === d ? "on" : "")).join("")}</div>
 <div class=hero><em>WORKOUT　0${d + 1} / 05</em><h1>${esc(db.names[d])}</h1>
 ${list.length} activities　·　${list.reduce((a, e) => a + (e.type ? 0 : e.n), 0)} working sets
 ${btn("Start workout " + icon(5), "start()")}</div>${weekly()}
 ${row("<h2>Routine</h2>", btn("Edit day", "organize()", "link"))}
 ${list.map((e, i) => `<section class="row item">${thumb(e)}<div class=grow><h3>${esc(e.name)}</h3><small>${e.type ? types[e.type] + " · " : ""}${e.n} × ${e.r} ${units(e)[0]}${e.rest ? " · " + e.rest + "s rest" : ""}</small></div><button class=bare aria-label="Edit ${esc(e.name)}" onclick="edit(${i})">${icon(6)}</button></section>`).join("")}
 ${btn("＋ Add activity", "browse()", "go")}`;
}
function organize() {
  sheet(
    "Edit day",
    `<label>Routine name<input maxlength=50 value="${esc(db.names[db.day])}" onchange="db.names[db.day]=this.value.trim()||db.names[db.day];save();draw()"></label>` +
      current()
        .map((e, i) =>
          row(
            `<p>${esc(e.name)}</p>`,
            (i ? btn("↑", `move(${i},-1)`) : "") +
              (i < current().length - 1 ? btn("↓", `move(${i},1)`) : ""),
          ),
        )
        .join(""),
  );
}
function move(i, n) {
  let list = current();
  list.splice(i + n, 0, ...list.splice(i, 1));
  save();
  draw();
  organize();
}
function coach(e, i) {
  if (e.type) return "";
  let past = db.history
    .map((h) => h.list.find((x) => x.name === e.name && !x.type))
    .filter((x) => x?.sets.length);
  if (!past.length) return "";
  let last = past[0].sets,
    load = last[0].b;
  let ready =
    (!load || stepKg() <= load * 0.1) &&
    past.length >= 2 &&
    past
      .slice(0, 2)
      .every(
        (x) =>
          x.sets.length >= e.n &&
          x.sets.slice(0, e.n).every((s) => s.a >= e.r && s.b === load),
      );
  let cue = ready
    ? load
      ? `You hit the target twice at ${load} kg. If form felt solid, try ${+(load + stepKg()).toFixed(2)} kg if that increment feels manageable.`
      : `Target hit twice. If comfortable, try one extra rep per set.`
    : `Repeat your last load and aim for ${e.r} controlled reps per set.`;
  return `<div class=coach>${cue} ${btn("Use previous loads", `copyLoad(${i})`, "link")}</div>`;
}
function copyLoad(i) {
  let e = db.active.list[i],
    last = db.history
      .flatMap((h) => h.list)
      .find((x) => x.name === e.name && !x.type && x.sets.length);
  e.sets.forEach((s, j) => {
    if (!s.done) s.b = last.sets[Math.min(j, last.sets.length - 1)].b;
  });
  save();
  draw();
}

let range = 8,
  metric = 0;
const sum = (list, fn) => list.reduce((a, x) => a + fn(x), 0);
const volume = (h) =>
  sum(h.list, (e) => (e.type ? 0 : sum(e.sets, (s) => s.a * s.b)));
const minutes = (h) =>
  sum(h.list, (e) => (e.type === 2 ? sum(e.sets, (s) => s.a) : 0));
const shortDate = (t) =>
  new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric" });
function chart(points, unit) {
  if (!points.length) return "<p>Log a matching entry to see your trend.</p>";
  let values = points.map((p) => p[1]),
    max = Math.max(...values),
    min = Math.min(...values),
    span = max - min || 1;
  let coords = values.map((v, i) => [
    points.length === 1 ? 150 : 22 + (256 * i) / (points.length - 1),
    max === min ? 62 : 105 - (82 * (v - min)) / span,
  ]);
  let last = points.length - 1,
    delta = +(values[last] - min - (values[0] - min)).toFixed(2);
  return `${row(`<span class=metric>${+values[last].toFixed(2)} ${unit}</span>`, last ? `<small>${delta > 0 ? "+" : ""}${delta} ${unit} since ${shortDate(points[0][0])}</small>` : "")}
 <svg class=chart viewBox="0 0 300 134" role=img aria-label="Trend in ${unit}">
 ${[23, 64, 105].map((y) => `<path stroke="#8885" stroke-dasharray="3 4" d="M0 ${y}H300"/>`).join("")}
 <polyline points="${coords.join(" ")}" stroke="var(--lime)" stroke-width="3" fill="none" stroke-linejoin="round"/>
 ${coords.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4" fill="var(--lime)"/><text x="${x}" y="${y - 10}" text-anchor="middle">${Intl.NumberFormat(undefined, { notation: "compact", maximumFractionDigits: 1 }).format(values[i])}</text>`).join("")}</svg>
 ${row(`<small>${shortDate(points[0][0])}</small>`, `<small>${shortDate(points[last][0])}</small>`)}`;
}
function progress() {
  let weeks = Array.from({ length: range }, (_, i) =>
    weekOffset((i + 1 - range) * 7),
  );
  let group = weeks.map((t) =>
    db.history.filter(
      (h) =>
        h.start >= t &&
        h.start < new Date(t).setDate(new Date(t).getDate() + 7),
    ),
  );
  let all = group.flat(),
    moves = [
      ...new Set(
        db.history.flatMap((h) =>
          h.list.filter((e) => !e.type).map((e) => e.name),
        ),
      ),
    ];
  return `<h1>Progress</h1>${weekly()}<div class="row days">${[4, 8].map((n) => btn(n + " weeks", `range=${n};draw()`, n === range ? "on" : "")).join("")}</div>
 <dl>${[
   ["Sessions", all.length],
   ["Volume • kg", Math.round(sum(all, volume))],
   ["Cardio • min", Math.round(sum(all, minutes))],
 ]
   .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
   .join("")}</dl>
 <section><h3>Weekly totals</h3><select aria-label="Weekly metric" onchange="metric=+this.value;draw()">${["Working volume", "Cardio minutes", "Sessions"].map((m, i) => `<option value=${i} ${metric === i ? "selected" : ""}>${m}</option>`).join("")}</select>
 ${chart(
   weeks.map((t, i) => [t, sum(group[i], [volume, minutes, () => 1][metric])]),
   ["kg", "min", "sessions"][metric],
 )}<p>Weeks start Monday. This week is still in progress.</p></section>
 <section><h3>Heaviest set per session</h3>${moves.length ? `<select aria-label="Exercise" onchange="$('#loads').innerHTML=loads(this.value)">${moves.map((n) => `<option>${esc(n)}</option>`).join("")}</select><div id=loads>${loads(moves[0])}</div>` : "<p>Complete a strength session to compare loads.</p>"}</section>`;
}
function loads(n) {
  return chart(
    db.history
      .flatMap((h) => {
        let values = h.list
          .filter((e) => !e.type && e.name === n)
          .flatMap((e) => e.sets.map((s) => s.b));
        return values.length ? [[h.start, Math.max(...values)]] : [];
      })
      .slice(0, 8)
      .reverse(),
    "kg",
  );
}
function bodyChart(i = 0) {
  return chart(
    db.body
      .filter((x) => x.values[i])
      .slice(0, 8)
      .reverse()
      .map((x) => [x.time, x.values[i]]),
    i ? "cm" : "kg",
  );
}
function preferences() {
  return `<h1>Settings</h1><section>${row("<h3>Appearance</h3>", btn(document.body.classList.contains("light") ? "Use dark" : "Use light", "localStorage.light=document.body.classList.toggle('light')?'1':'0';draw()"))}
 ${row("<h3>Weight increment</h3>", btn(stepKg() + " kg", "chooseStep()", "link"))}
 ${row("<h3>Rest sound</h3>", btn(localStorage.muted === "1" ? "Off" : "On", "localStorage.muted=localStorage.muted==='1'?'0':'1';draw()"))}
 ${row("<h3>Weekly goal</h3>", btn(goal() + " days", "setGoal()", "link"))}</section>
 <section><h2>Encrypted backup</h2><p>Save a snapshot to your device or select Google Drive in the system file picker. Keep the password safe. It cannot be recovered.</p>
 ${btn("Create encrypted backup", "passwordSheet()", "go")}
 ${btn("Restore a backup", "window.Device?Device.open():$('#file').click()")}
 <small>Includes routines, goals, history, measurements and any active workout. Restore replaces local records.</small></section>
 <section><h2>Spreadsheet export</h2><p>CSV includes completed sets, notes and measurements. This file is unencrypted.</p>${btn("Export CSV", "download(true)")}</section>
 <details><summary>About Forge · 2.0.1</summary><p>Offline by design. Exercise photos and instructions from Free Exercise DB. Barlow Condensed by Jeremy Tribby. Gym photography via Unsplash.</p></details>`;
}
const encode = (b) => {
  let s = "";
  for (let i = 0; i < b.length; i += 16384)
    s += String.fromCharCode(...b.subarray(i, i + 16384));
  return btoa(s);
};
const decode = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
async function backupKey(password, salt) {
  let material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
async function seal(raw, pw) {
  let salt = crypto.getRandomValues(new Uint8Array(16)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  let data = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    await backupKey(pw, salt),
    new TextEncoder().encode(raw),
  );
  return JSON.stringify({
    forgeEncrypted: 1,
    salt: encode(salt),
    iv: encode(iv),
    data: encode(new Uint8Array(data)),
  });
}
async function unlock(x, pw) {
  let bytes = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: decode(x.iv) },
    await backupKey(pw, decode(x.salt)),
    decode(x.data),
  );
  return new TextDecoder().decode(bytes);
}
function passwordSheet(x = null) {
  sheet(
    x ? "Unlock backup" : "Protect your backup",
    `<form id=protect><label>Password<input type=password required minlength=12 id=pw autocomplete=off></label>${x ? "" : "<small>Use at least 12 characters.</small><label>Repeat password<input type=password required id=repeat autocomplete=off></label>"}<p id=feedback role=alert></p><button class=go>${x ? "Unlock" : "Choose destination"}</button></form>`,
  );
  let form = $("#protect"),
    msg = $("#feedback"),
    button = form.querySelector("button");
  form.onsubmit = async (ev) => {
    ev.preventDefault();
    let pw = $("#pw").value;
    if (!x && pw !== $("#repeat").value) {
      msg.textContent = "Passwords differ.";
      return;
    }
    button.disabled = true;
    msg.textContent = "Working…";
    try {
      let result = x ? await unlock(x, pw) : await seal(JSON.stringify(db), pw);
      if (!form.isConnected || !$("#sheet").open) return;
      $("#sheet").close();
      form.reset();
      if (x) restore(result);
      else download(false, result);
    } catch {
      msg.textContent = x
        ? "Check the password and backup file."
        : "Encryption unavailable. Update Android System WebView.";
    } finally {
      button.disabled = false;
    }
  };
}

function timerControls(e, i) {
  if (!e.type) return "";
  let j = e.sets.findIndex((s) => !s.done),
    t = db.active.timer;
  if (j < 0) return "";
  if (t?.i === i && t.j === j)
    return `<div class="row stopwatch"><b id=interval></b>${btn(t.since ? "Pause" : "Resume", "pauseTimer()")}${btn("Log time", "logTime()", "on")}</div>`;
  return btn("Start timer", `startTimer(${i},${j})`, "link");
}
function startTimer(i, j) {
  let w = db.active;
  if (w.timer && !confirm("Replace the current activity timer?")) return;
  w.timer = { i, j, since: Date.now(), ms: 0 };
  save();
  draw();
}
function timed(t) {
  return t.ms + (t.since ? Math.max(0, Date.now() - t.since) : 0);
}
function pauseTimer() {
  let t = db.active.timer;
  t.ms = timed(t);
  t.since = t.since ? 0 : Date.now();
  save();
  draw();
}
function logTime() {
  let w = db.active,
    t = w.timer;
  w.list[t.i].sets[t.j].a = Math.max(0.01, Math.round(timed(t) / 600) / 100);
  toggleSet(t.i, t.j);
}
function updateClocks() {
  let w = db.active,
    t = w?.timer;
  if (t && $("#interval"))
    $("#interval").textContent = clock(Math.floor(timed(t) / 1000));
  if (w?.until && Date.now() >= w.until && w.alerted !== w.until) {
    w.alerted = w.until;
    if (
      Date.now() - w.until < 5000 &&
      window.Device &&
      localStorage.muted !== "1"
    )
      Device.chime();
    save();
  }
}
function workoutHeader(w) {
  let sets = w.list.flatMap((e) => e.sets),
    done = sets.filter((s) => s.done).length;
  return `<div class=sticky>${row(`<h3>${esc(w.name)}　<b id=elapsed></b></h3>`, btn("Finish", "finish()", "on"))}
 <small>${done} of ${sets.length} sets　·　${+volume({ ...w, list: w.list.map((e) => ({ ...e, sets: e.sets.filter((s) => s.done) })) }).toFixed(1)} kg lifted</small>
 <div class=track><div style="width:${(100 * done) / Math.max(1, sets.length)}%"></div></div></div>`;
}
function recap() {
  let h = db.history[0],
    prior = db.history.slice(1),
    records = [];
  for (let e of h.list.filter((e) => !e.type)) {
    let best = Math.max(...e.sets.map((s) => s.b));
    let past = prior
      .flatMap((x) => x.list)
      .filter((x) => !x.type && x.name === e.name)
      .flatMap((x) => x.sets.map((s) => s.b));
    if (past.length && best > Math.max(...past))
      records.push(`<p>${esc(e.name)} · ${best} kg</p>`);
  }
  let warm = sum(h.list, (e) => (e.type === 1 ? sum(e.sets, (s) => s.a) : 0));
  sheet(
    "Workout complete",
    `<article><em>${esc(h.name)}</em><h1>${clock(h.duration)}</h1>${sum(h.list, (e) => e.sets.length)} sets · ${+volume(h).toFixed(1)} kg lifted</article>
 ${warm || minutes(h) ? `<p>${+warm.toFixed(2)} min warm-up · ${+minutes(h).toFixed(2)} min cardio</p>` : ""}
 ${records.length ? "<h2>New personal bests</h2>" + records.join("") : ""}
 ${weekly().replace(btn("Set goal", "setGoal()", "link"), "")}
 <h3>Next up · ${esc(db.names[db.day])}</h3>
 ${btn("View history", "$('#sheet').close()", "go")}`,
  );
}
function editRecord(i) {
  let h = db.history[i],
    d = new Date(h.start);
  sheet(
    "Edit workout",
    `<form id=record>
 <label>Start time<input type=datetime-local required id=when value="${new Date(+d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)}"></label>
 <label>Duration in minutes<input id=duration type=number min=0 step=any required value="${+(h.duration / 60).toFixed(3)}"></label>
 ${h.list.map((e, j) => `<h3>${esc(e.name)}</h3>${e.sets.map((s, k) => `<div class=row>${["a", "b"].map((key, u) => `<label>${units(e)[u]}<input required type=number step="${!u && !e.type ? "1" : "any"}" min="${u ? 0 : e.type ? 0.000001 : 1}" id="r${j}_${k}_${key}" value="${s[key]}"></label>`).join("")}</div>`).join("")}`).join("")}
 <label>Notes<input id=notes value="${esc(h.note)}"></label><button class=go>Save changes</button></form>`,
  );
  $("#record").onsubmit = (ev) => {
    ev.preventDefault();
    let start = +new Date($("#when").value);
    if (!Number.isFinite(start) || start > Date.now())
      return alert("Choose a past start time");
    h.start = start;
    h.duration = Math.round(+$("#duration").value * 60);
    h.note = $("#notes").value;
    h.list.forEach((e, j) =>
      e.sets.forEach((s, k) =>
        ["a", "b"].forEach(
          (key) => (s[key] = +$("#r" + j + "_" + k + "_" + key).value),
        ),
      ),
    );
    db.history.sort((a, b) => b.start - a.start);
    $("#sheet").close();
    save();
    draw();
  };
}
function back() {
  if ($("#sheet").open) {
    $("#sheet").close();
    return true;
  }
  if (page !== 0 || $("#title")) {
    go(0);
    return true;
  }
  return false;
}

function stepKg() {
  return [0.5, 1, 1.25, 2, 2.5, 5].includes(db.step) ? db.step : 2.5;
}
function chooseStep() {
  sheet(
    "Weight increment",
    "<p>Choose the smallest increase in total weight available at your gym. Suggestions stay within a 10% increase.</p>" +
      [0.5, 1, 1.25, 2, 2.5, 5]
        .map((n) =>
          btn(
            n + " kg",
            `db.step=${n};save();$('#sheet').close();draw()`,
            n === stepKg() ? "go" : "",
          ),
        )
        .join(" "),
  );
}
