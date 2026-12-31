/* Verano: plan del 1 ene al 14 feb 2027. Módulo aparte para Libreta.
   Se activa con <script src="verano.js"></script> antes de </body>. Usa su propia llave "verano-v1". */
(function () {
"use strict";
const KEY = "verano-v1", INI = "2027-01-01", FIN = "2027-02-14", REPOSO = 1650;
const META = { gym: { k: 2100, p: 140, c: 250, g: 60 }, off: { k: 1900, p: 140, c: 200, g: 60 } };

const RUTINA = { 1: "Press banca, press inclinado, aperturas, tríceps", 2: "Jalón, remo, pájaros, bíceps",
  3: "Pierna SOLO lo que autorice el fisio + core", 4: "Press militar, elevaciones laterales, fondos, remo",
  5: "Pecho y espalda ligeros, brazos, antebrazo" };

const iso = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const fecha = s => new Date(s + "T12:00:00");
const mas = (s, n) => { const d = fecha(s); d.setDate(d.getDate() + n); return iso(d); };
const entre = (a, b) => Math.round((fecha(b) - fecha(a)) / 864e5);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const num = v => { const n = parseFloat(String(v).replace(",", ".")); return isFinite(n) && n >= 0 ? n : 0; };
const sueno = s => s <= "2026-12-31" ? ["1:00 am", "9:00"] : s === "2027-01-01" ? ["12:00 am", "8:00"] :
  s === "2027-01-02" ? ["11:30 pm", "7:30"] : ["11:00 pm", "7:00"];

let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
S = Object.assign({ days: {}, weeks: {}, goal: {}, base: {} }, S || {});
let ver = iso(new Date()), pest = "hoy", aviso = "";
const guardar = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { aviso = "No se pudo guardar en el celular"; } };
const gymPorDefecto = s => s >= "2027-01-04" && [1, 2, 3, 4, 5].includes(fecha(s).getDay());
const dia = s => S.days[s] || {};
const editar = s => S.days[s] || (S.days[s] = {});
const esGym = s => dia(s).type ? dia(s).type === "gym" : gymPorDefecto(s);

const total = s => Object.assign({ k: 0, p: 0, c: 0, g: 0 }, dia(s).ov);
const enPlan = s => { const t = total(s), m = META[esGym(s) ? "gym" : "off"]; return Math.abs(t.k - m.k) <= 150 && t.p >= m.p - 10; };

const css = `nav.tabs.vr-open button:not(#vr-tab){color:var(--muted)}

nav.tabs{grid-template-columns:none!important;grid-auto-flow:column;grid-auto-columns:1fr}
#vr{position:fixed;top:0;left:0;right:0;bottom:calc(70px + env(safe-area-inset-bottom,0px));z-index:35;background:var(--bg,#0a0f1c);color:var(--ink,#e9eefc);overflow-y:auto;font-family:var(--font,system-ui);
 padding:env(safe-area-inset-top,0) 0 calc(24px + env(safe-area-inset-bottom,0))}
#vr *{box-sizing:border-box}
#vr .w{max-width:680px;margin:0 auto;padding:14px 16px;display:grid;gap:12px}
#vr .c{background:var(--card,#121a2e);border-radius:18px;padding:16px;display:grid;gap:10px;min-width:0}
#vr .hero{background:linear-gradient(135deg,#1d4ed8,#0f766e)}
#vr h1{margin:0;font-size:28px}#vr h2{margin:0;font-size:16px}
#vr .s{font-size:13px;color:var(--muted,#8c9bbd)}#vr .hero .s{color:#dbeafe}
#vr .r{display:flex;gap:8px;align-items:center}#vr .b{justify-content:space-between}
#vr button{font:800 14px var(--font,system-ui);border:1px solid var(--line,#1e2a47);background:transparent;color:inherit;border-radius:12px;min-height:44px;padding:8px 14px}
#vr button.on{background:#2dd4bf;border-color:#2dd4bf;color:#04201d}
#vr button.p{background:var(--accent,#3b82f6);border-color:var(--accent,#3b82f6);color:#04101f}
#vr label{display:grid;gap:4px;min-width:0}
#vr input,#vr select,#vr textarea{font:16px var(--font,system-ui);width:100%;min-width:0;min-height:44px;padding:10px;border-radius:12px;border:1px solid var(--line,#1e2a47);background:var(--bg,#0a0f1c);color:var(--ink,#e9eefc)}
#vr .g4{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#vr .g3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
#vr .ring{aspect-ratio:1;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--col) calc(var(--v)*1%),rgba(255,255,255,.18) 0)}
#vr .ring div{width:86%;aspect-ratio:1;border-radius:50%;background:#10233f;display:grid;place-content:center;text-align:center;font-size:10px;line-height:1.15;color:#dbeafe}
#vr .ring b{font-size:15px;color:#fff}
#vr .m{display:flex;gap:12px;text-align:left;width:100%;align-items:center}
#vr .m.on{background:#0f2f33;border-color:#2dd4bf;color:inherit}
#vr .m i{flex:none;width:26px;height:26px;border-radius:8px;border:2px solid var(--muted,#8c9bbd);display:grid;place-items:center;font-style:normal}
#vr .m.on i{background:#2dd4bf;border-color:#2dd4bf;color:#04201d}
#vr .m span{flex:1;font-weight:600}
#vr .cal{display:grid;grid-template-columns:repeat(9,1fr);gap:5px}
#vr .cal button{min-height:32px;padding:0;font-size:11px}
#vr .cal .ok{background:#2dd4bf;color:#04201d}#vr .cal .no{background:#352b12;color:#ffc561}
@media (prefers-reduced-motion:no-preference){#vr .ring,#vr button{transition:background .25s,transform .1s}#vr button:active{transform:scale(.97)}}`;

const ring = (v, m, l, col) => `<div class="ring" style="--v:${Math.min(100, v / m * 100)};--col:${col}"><div><b>${v}</b>/${m}<br>${l}</div></div>`;
const chk = (on, act, txt, extra) => `<button class="m ${on ? "on" : ""}" data-vr="${act}" aria-pressed="${!!on}"><i>${on ? "✓" : ""}</i><span>${txt}</span>${extra || ""}</button>`;

function vistaHoy() {
  const d = dia(ver), gym = esGym(ver), m = META[gym ? "gym" : "off"], t = total(ver), [acost, lev] = sueno(ver);
  const n = entre(INI, ver) + 1, falta = m.k - t.k;
  let v = t.k === 0 ? "Anota lo que comiste 👇" : Math.abs(falta) <= 150 ? "✅ Calorías en plan" : falta > 0 ? `Te faltan ${falta} kcal` : `⚠️ Te pasaste por ${-falta} kcal`;
  if (t.k) v += t.p >= m.p - 10 ? " · proteína ✅" : ` · faltan ${m.p - t.p} g de proteína`;
  let bal = "";
  if (d.active && t.k) {
    const def = REPOSO + d.active - t.k;
    bal = `<div class="s">Gasto aprox. ${REPOSO + d.active} kcal · ${def >= 0 ? "déficit" : "superávit"} de ${Math.abs(def)} kcal${def > 800 ? " · ⚠️ muy poca comida para lo que gastaste" : ""}</div>`;
  }
  return `
  <section class="c hero">
   <div class="r b"><button data-vr="dia:-1" aria-label="Día anterior">‹</button>
     <div style="text-align:center"><h2>${n < 1 ? "Previo al plan" : n > 45 ? "Plan terminado" : "Día " + n + " de 45"}</h2>
     <div class="s">${fecha(ver).toLocaleDateString("es-PE", { weekday: "long", day: "numeric", month: "short" })}</div></div>
     <button data-vr="dia:1" aria-label="Día siguiente">›</button></div>
   <div class="g4">${ring(t.k, m.k, "kcal", "#2dd4bf")}${ring(t.p, m.p, "g prot", "#60a5fa")}${ring(t.c, m.c, "g carb", "#fbbf24")}${ring(t.g, m.g, "g grasa", "#f472b6")}</div>
   <div style="font-weight:800;text-align:center">${v}</div>
  </section>
  <div class="g3" style="grid-template-columns:1fr 1fr">
   <button class="${gym ? "on" : ""}" data-vr="tipo:gym">Día de gym</button><button class="${gym ? "" : "on"}" data-vr="tipo:off">Descanso</button></div>
  <section class="c"><h2>Sí o sí</h2>
   ${gym ? chk(d.gym, "tog:gym", "Gym 7:30 a 8:45") : ""}
   ${chk(d.crea, "tog:crea", "Creatina 5 g")}
   ${chk(d.sleep, "tog:sleep", `Acostarme ${acost} y levantarme ${lev}`)}
   ${gym ? `<div class="s">Rutina: ${RUTINA[fecha(ver).getDay()] || "elige una del plan"} · 3 a 4 series de 8 a 12</div>` : `<div class="s">Caminata suave solo si la pierna no duele.</div>`}
  </section>
  <section class="c"><h2>Lo que comí hoy</h2>
   <div class="g4">${[["k", "kcal"], ["p", "prot g"], ["c", "carb g"], ["g", "grasa g"]].map(([id, l]) => `<label class="s">${l}<input id="vr-${id}" inputmode="decimal" value="${d.ov && d.ov[id] || ""}"></label>`).join("")}</div>
   <label class="s">Calorías activas (Apple Watch)<input id="vr-act" inputmode="numeric" value="${d.active || ""}"></label>${bal}
   <button class="p" data-vr="guardar">Guardar</button>
  </section>`;
}

// Puntos del día: parte cumplida de lo que toca (0 a 1)
function puntos(s) {
  const d = dia(s), metas = [d.crea, d.sleep, enPlan(s)].concat(esGym(s) ? [d.gym] : []);
  return metas.filter(Boolean).length / metas.length;
}

function grafico() {
  const hoyIso = iso(new Date()), X = i => 30 + i / 45 * 300, Y = v => 150 - v / 45 * 135;
  let ac = 0; const pts = [`${X(0)},${Y(0)}`];
  for (let i = 0; i < 45 && mas(INI, i) <= hoyIso; i++) { ac += puntos(mas(INI, i)); pts.push(`${X(i + 1).toFixed(1)},${Y(ac).toFixed(1)}`); }
  const [ux, uy] = pts[pts.length - 1].split(",");
  return `<section class="c"><div class="r b"><h2>Mi avance</h2><span class="s">${+ac.toFixed(1)} de 45 puntos</span></div>
   <svg viewBox="0 0 340 170" width="100%" role="img" aria-label="Avance acumulado: ${+ac.toFixed(1)} de 45 puntos">
    ${[0, 15, 30, 45].map(v => `<line x1="30" x2="330" y1="${Y(v)}" y2="${Y(v)}" stroke="#1e2a47"/><text x="24" y="${Y(v) + 3}" text-anchor="end" font-size="9" fill="#8c9bbd">${v}</text>`).join("")}
    <line x1="${X(0)}" y1="${Y(0)}" x2="${X(45)}" y2="${Y(45)}" stroke="#8c9bbd" stroke-dasharray="4 4"/>
    <polyline points="${pts.join(" ")}" fill="none" stroke="#2dd4bf" stroke-width="3" stroke-linejoin="round"/><circle cx="${ux}" cy="${uy}" r="4" fill="#2dd4bf"/>
    <text x="30" y="165" font-size="9" fill="#8c9bbd">1 ene</text><text x="330" y="165" text-anchor="end" font-size="9" fill="#8c9bbd">14 feb</text></svg>
   <div class="s">Línea punteada: día perfecto todos los días. La turquesa sube con cada check.</div></section>`;
}

function parametros() {
  const semanas = Object.keys(S.weeks).sort();
  const actual = k => { const w = semanas.filter(x => S.weeks[x][k]).pop(); return w ? S.weeks[w][k] : null; };
  if (!S.base.cintura) return `<section class="c"><h2>Punto de partida y meta</h2><div class="s">Pega una sola vez la línea INICIO que te dio Claude.</div>
   <textarea id="vr-ini" rows="3" placeholder="INICIO peso=… cintura=… grasa=… meta_peso=… meta_cintura=… meta_grasa=…"></textarea><button class="p" data-vr="inicio">Cargar</button></section>`;
  const fila = (n, k, u) => `<div class="g4"><span class="s">${n}</span><span>${S.base[k] || "–"} ${u}</span><b>${actual(k) || "–"}</b><span style="color:#2dd4bf">${S.goal[k] || "–"} ${u}</span></div>`;
  const c = actual("cintura"), av = c ? Math.max(0, Math.min(100, (S.base.cintura - c) / (S.base.cintura - S.goal.cintura) * 100)) : 0;
  return `<section class="c"><h2>Punto de partida y meta</h2>
   <div class="g4 s"><span></span><span>Inicio</span><span>Hoy</span><span>Meta</span></div>
   ${fila("Peso", "peso", "kg")}${fila("Cintura", "cintura", "cm")}${fila("Grasa", "grasa", "%")}
   <div style="height:10px;border-radius:9px;background:#1e2a47"><div style="height:10px;border-radius:9px;background:#2dd4bf;width:${av}%"></div></div>
   <div class="s">Camino a la meta de cintura: ${Math.round(av)} %</div></section>`;
}

function vistaAvance() {
  const semanas = Object.keys(S.weeks).sort(), ult = S.weeks[semanas[semanas.length - 1]], ant = S.weeks[semanas[semanas.length - 2]];
  let consejo = "Pésate y mídete cada lunes, en ayunas.";
  if (ult && ant && ult.peso && ant.peso) {
    const sem = Math.max(1, entre(semanas[semanas.length - 2], semanas[semanas.length - 1]) / 7), baja = (ant.peso - ult.peso) / sem;
    consejo = baja > 0.7 ? "Bajas más de 0.7 kg por semana: suma 150 kcal. Avísale a Claude." : "Ritmo de peso dentro de lo previsto.";
    const hace2 = semanas.filter(k => entre(k, semanas[semanas.length - 1]) >= 14).pop();
    if (hace2 && ult.cintura && S.weeks[hace2].cintura && ult.cintura >= S.weeks[hace2].cintura) consejo = "La cintura no baja en 2 semanas: resta 150 kcal. Avísale a Claude.";
  }
  const dias = Array.from({ length: 45 }, (_, i) => mas(INI, i)), hoyIso = iso(new Date());
  return `${grafico()}${parametros()}
  <section class="c hero"><h2>Del 1 ene al 14 feb</h2><div style="font-size:30px;font-weight:800">${dias.filter(enPlan).length === 1 ? "1 día" : dias.filter(enPlan).length + " días"} en plan</div>
   <div class="s">Verde = calorías (±150) y proteína cumplidas. Gym hechos: ${dias.filter(s => dia(s).gym).length}.</div></section>
  <section class="c"><div class="cal">${dias.map((s, i) => `<button class="${enPlan(s) ? "ok" : s < hoyIso ? "no" : ""}" data-vr="ir:${s}" title="${s}">${i + 1}</button>`).join("")}</div></section>
  <section class="c"><h2>Control semanal</h2><div class="s">${consejo}</div>
   <div class="g3"><input id="vr-peso" inputmode="decimal" placeholder="Peso kg"><input id="vr-cin" inputmode="decimal" placeholder="Cintura cm"><button class="p" data-vr="medir">Guardar</button></div>
   ${semanas.slice().reverse().map(k => `<div class="r b"><span class="s">${k}</span><span>${S.weeks[k].peso || "–"} kg · ${S.weeks[k].cintura || "–"} cm</span></div>`).join("")}
  </section>
  <section class="c"><h2>Copia de Verano</h2><div class="s">La copia de Libreta no incluye esta sección.</div>
   <button data-vr="exportar">Copiar mi copia</button><textarea id="vr-res" rows="2" placeholder="Pega aquí una copia para restaurarla"></textarea><button data-vr="restaurar">Restaurar</button></section>`;
}

function pintar() {
  const el = document.getElementById("vr"); if (!el) return;
  const y = el.scrollTop;
  el.innerHTML = `<div class="w"><div class="r b"><h1>Verano ☀️</h1></div>
   <div class="g3" style="grid-template-columns:1fr 1fr"><button class="${pest === "hoy" ? "p" : ""}" data-vr="pest:hoy">Hoy</button><button class="${pest === "av" ? "p" : ""}" data-vr="pest:av">Avance</button></div>
   ${aviso ? `<div role="status" style="color:#ffc561;font-weight:800">${esc(aviso)}</div>` : ""}${pest === "hoy" ? vistaHoy() : vistaAvance()}</div>`;
  el.scrollTop = y; aviso = "";
}

async function copiar(txt, ok) {
  try { await navigator.clipboard.writeText(txt); aviso = ok; } catch (e) { prompt("Copia este texto:", txt); }
  pintar();
}

function accion(a, arg) {
  const v = id => (document.getElementById(id) || {}).value || "";
  if (a === "cerrar") return document.getElementById("vr").remove();
  if (a === "pest") pest = arg;
  if (a === "dia") ver = mas(ver, +arg);
  if (a === "ir") { ver = arg; pest = "hoy"; }
  if (a === "tipo") editar(ver).type = arg;
  if (a === "tog") editar(ver)[arg] = !dia(ver)[arg];
  if (a === "inicio") {
    const txt = v("vr-ini"), get = k => { const m = txt.match(new RegExp("\\b" + k + "\\s*=\\s*(\\d+(?:[.,]\\d+)?)", "i")); return m ? num(m[1]) : null; };
    if (!get("cintura") || !get("meta_cintura")) aviso = "No encontré cintura y meta_cintura en el texto";
    else {
      S.base = { peso: get("peso"), cintura: get("cintura"), grasa: get("grasa") };
      S.goal = { peso: get("meta_peso"), cintura: get("meta_cintura"), grasa: get("meta_grasa") };
      aviso = "Cargado";
    }
  }
  if (a === "medir") {
    const p = num(v("vr-peso")), c = num(v("vr-cin"));
    if (p || c) S.weeks[iso(new Date())] = { peso: p || null, cintura: c || null };
  }
  if (a === "restaurar") {
    try { const o = JSON.parse(v("vr-res")); if (!o.days || !o.weeks) throw 0;
      if (confirm("Esto reemplaza tus datos de Verano. ¿Seguir?")) S = Object.assign({ goal: {}, base: {} }, o); }
    catch (e) { aviso = "Ese texto no es una copia de Verano"; }
  }
  guardar();
  if (a === "exportar") return copiar(JSON.stringify(S), "Copia en el portapapeles: guárdala en Notas");
  pintar();
}

function abrir() {
  if (document.getElementById("vr")) return;
  ver = iso(new Date());
  const el = document.createElement("div"); el.id = "vr";
  el.addEventListener("click", e => {
    e.stopPropagation();
    const b = e.target.closest("[data-vr]"); if (!b) return;
    const [a, ...r] = b.dataset.vr.split(":"); accion(a, r.join(":"));
  });
  el.addEventListener("change", e => {
    e.stopPropagation();
    const id = e.target.id.slice(3), val = num(e.target.value);
    if (id === "act") editar(ver).active = val;
    else if (["k", "p", "c", "g"].includes(id)) { const d = editar(ver); d.ov = Object.assign({ k: 0, p: 0, c: 0, g: 0 }, d.ov, { [id]: Math.round(val) }); }
    else return;
    guardar();
  });
  el.addEventListener("input", e => e.stopPropagation());
  const barra = document.getElementById("tabs"); if (barra) el.style.bottom = barra.offsetHeight + "px";
  document.body.appendChild(el); pintar(); marcar();
}

// Marca la pestaña Verano mientras está abierta
function marcar() {
  const nav = document.getElementById("tabs"), abierta = !!document.getElementById("vr");
  if (!nav) return;
  nav.classList.toggle("vr-open", abierta);
  const b = document.getElementById("vr-tab"); if (b) b.classList.toggle("on", abierta);
}

function boton() {
  const nav = document.getElementById("tabs");
  if (!nav || document.getElementById("vr-tab")) return;
  const b = document.createElement("button"); b.id = "vr-tab";
  b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M2 8c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1M2 15c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5-1"/></svg><span>Verano</span>`;
  b.addEventListener("click", e => { e.stopPropagation(); abrir(); });
  nav.appendChild(b);
}

const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
const nav = document.getElementById("tabs");
// Tocar otra pestaña cierra Verano
if (nav) nav.addEventListener("click", e => {
  if (e.target.closest("button:not(#vr-tab)")) { const el = document.getElementById("vr"); if (el) el.remove(); marcar(); }
}, true);
if (nav) new MutationObserver(boton).observe(nav, { childList: true });
boton();
})();
