import { EJERCICIOS, PLANTILLAS, GRUPOS, COMO } from './catalogo.js';
import * as M from './motor.js';

const { num, ymd } = M;
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const leerNum = (t) => { const n = parseFloat(String(t).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? Math.round(n * 100) / 100 : null; };
const entre = (n, a, b) => n !== null && n >= a && n <= b;

const COLORES = ['--rojo', '--azul', '--amarillo', '--verde'];
const color = (i) => COLORES[(i ?? 0) % 4];
const claro = (i) => (i ?? 0) % 4 === 2 ? 'claro' : '';
const LETRAS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const SEMANA = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];

// ---------- datos ----------
const CLAVE = 'gimnasio';
const VACIO = {
  v: 1, perfil: { cm: null, nacido: null, sexo: 'hombre', objetivo: 'volumen' },
  semana: [0, 1, 2], // 0 = lunes
  pesos: [], ejercicios: {}, rutina: [], sesiones: [], activa: null, copia: null,
  deportes: [], // { id, f, tipo, min }: fútbol, pádel... No cuentan como gimnasio ni mueven la rueda
};
const DEPORTES = ['Fútbol', 'Pádel', 'Correr', 'Bici', 'Natación', 'Otro deporte'];
let S = cargar();
function cargar() {
  try { const d = JSON.parse(localStorage.getItem(CLAVE)); if (d?.v === 1) return { ...structuredClone(VACIO), ...d }; } catch { /* datos ilegibles: empieza de cero */ }
  return structuredClone(VACIO);
}
function guardar() {
  try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { aviso('No se ha podido guardar. Haz una copia en Ajustes.'); }
}
const BASE = Object.fromEntries(EJERCICIOS.map((e) => [e.id, e]));
const ejs = () => ({ ...BASE, ...S.ejercicios });
const ej = (id) => S.ejercicios[id] || BASE[id] || { id, nombre: 'Ejercicio', grupo: '', tipo: 'maquina', inc: 2.5 };
const hist = (id) => M.historial(S.sesiones, id);
const hueco = (l, id) => l.find((p) => p.ej === id) || l.find((p) => p.alt?.includes(id));
const planDe = (id) => hueco(S.rutina.flatMap((d) => d.ejs), id) || { ej: id, series: 3, min: 8, max: 12, descanso: 120 };
const consejo = (p) => M.recomendar(ej(p.ej), p, hist(p.ej));
const pesoHoy = () => S.pesos.at(-1)?.kg ?? null;
const ordenadas = () => [...S.sesiones].sort((a, b) => b.f.localeCompare(a.f) || b.ini - a.ini);

const kgTxt = (e, kg) => kg === null ? 'por decidir' : e.tipo === 'corporal' ? (kg ? `+${num(kg)} kg` : 'tu peso') : `${num(kg)} kg`;
const serieTxt = (e, s) => e.tipo === 'corporal' ? `${s.kg ? `+${num(s.kg)} × ` : ''}${s.reps}` : `${num(s.kg)} × ${s.reps}`;
// Junta las series con el mismo peso: «70 × 8, 8, 7 · 60 × 10»
const seriesTxt = (e, sets) => sets.reduce((g, s) => { const u = g.at(-1); if (u?.kg === s.kg) u.r.push(s.reps); else g.push({ kg: s.kg, r: [s.reps] }); return g; }, [])
  .map((g) => `${e.tipo === 'corporal' ? (g.kg ? `+${num(g.kg)}\u00a0×\u00a0` : '') : `${num(g.kg)}\u00a0×\u00a0`}${g.r.join(',\u00a0')}`).join(' · ');
const fecha = (f, o = { day: 'numeric', month: 'short' }) => { const [a, m, d] = f.split('-').map(Number); return new Date(a, m - 1, d).toLocaleDateString('es-ES', o); };
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const plural = (n, uno, mas) => `${num(n)} ${n === 1 ? uno : mas}`;

const I = {
  hoy: '<path d="M6 7v10M3 9.5v5M18 7v10M21 9.5v5M6 12h12"/>',
  progreso: '<path d="M4 19V5M4 19h16M8 15l4-5 3 3 5-7"/>',
  cuerpo: '<rect x="3" y="4" width="18" height="16" rx="4"/><path d="M8 11a4.5 4.5 0 0 1 8 0zM12 11l1.5-2"/>',
  rutina: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
  ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  atras: '<path d="M15 5l-7 7 7 7"/>', sig: '<path d="M9 5l7 7-7 7"/>', mas: '<path d="M12 5v14M5 12h14"/>', lapiz: '<path d="M4 20l1-4L16 5l3 3L8 19z"/>',
};
const ico = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const flecha = { subir: '↑', bajar: '↓', mantener: '=', empezar: '?' };
const clase = { subir: 'sube', bajar: 'baja' };

// ---------- pantalla ----------
const ui = { tab: 'hoy', ejercicio: null, sesion: null, ajustes: false, dia: null, metrica: 0, mes: ymd().slice(0, 7), idx: 0, alta: { plantilla: 'musculos' }, resumen: null };
let grafs = {};

function pinta(arriba) {
  grafs = {};
  const entrenando = S.activa && ui.tab === 'entreno';
  let html;
  if (!S.rutina.length && !S.sesiones.length && !ui.sinRutina) html = vAlta();
  else if (entrenando) html = vEntreno();
  else if (ui.resumen) html = vResumen();
  else if (ui.ajustes) html = vAjustes();
  else if (ui.sesion) html = vSesion();
  else if (ui.ejercicio) html = vEjercicio();
  else html = { hoy: vHoy, progreso: vProgreso, cuerpo: vCuerpo, rutina: vRutina }[ui.tab]?.() ?? vHoy();
  $('#app').innerHTML = html;
  const nav = $('#nav');
  nav.hidden = !!entrenando || !!ui.resumen || (!S.rutina.length && !S.sesiones.length && !ui.sinRutina);
  nav.innerHTML = `<div>${[['hoy', 'Hoy'], ['progreso', 'Progreso'], ['cuerpo', 'Cuerpo'], ['rutina', 'Rutina']].map(([id, t]) => `<button data-a="tab" data-v="${id}" ${ui.tab === id ? 'aria-current="page"' : ''}>${ico(id)}${t}</button>`).join('')}</div>`;
  if (arriba) scrollTo(0, 0);
  if (entrenando) { document.querySelector('.barra-top .chip[aria-pressed="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  latido();
}

const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const avisoInstalar = () => instalada() ? '' : `<div class="pieza nota" style="margin-bottom:16px"><h3>Ponla antes en tu pantalla de inicio</h3>
  <p class="gris peq">En Safari: botón Compartir, «Añadir a pantalla de inicio». Ábrela desde el icono y apunta ahí: lo que guardes en Safari no pasa al icono.</p></div>`;

function vAlta() {
  return `${avisoInstalar()}<h1>Vamos a preparar tu gimnasio</h1>
  <p class="gris" style="margin-top:8px">Un minuto. Todo se puede cambiar después.</p>
  <h2>¿Qué días vas?</h2>${selectorDias()}
  <h2>Tú</h2>${camposPerfil(true)}
  <h2>¿Con qué rutina empiezas?</h2>
  ${PLANTILLAS.map((p) => `<button class="opcion" data-a="plantilla" data-v="${p.id}" aria-pressed="${ui.alta.plantilla === p.id}"><h3>${p.nombre}</h3><span class="gris peq">${p.texto}</span></button>`).join('')}
  <button class="opcion" data-a="plantilla" data-v="" aria-pressed="${ui.alta.plantilla === ''}"><h3>La mía</h3><span class="gris peq">Empiezo en blanco y meto mis ejercicios.</span></button>
  <button class="btn" data-a="altaFin" style="margin-top:22px">Empezar</button>
  <button class="btn sec" data-a="importar" style="margin-top:10px">Ya tengo una copia guardada</button>`;
}
const selectorDias = () => `<div class="dias">${LETRAS.map((l, i) => `<button data-a="diaSemana" data-v="${i}" aria-pressed="${S.semana.includes(i)}" aria-label="${SEMANA[i]}">${l}</button>`).join('')}</div>`;
function camposPerfil(conPeso) {
  const p = S.perfil, op = (v, t, a) => `<option value="${v}" ${a === v ? 'selected' : ''}>${t}</option>`;
  return `<div class="dos">
    ${conPeso ? `<label class="campo"><span>Peso (kg)</span><input data-p="kg" inputmode="decimal" value="${pesoHoy() ? num(pesoHoy()) : ''}" placeholder="75"></label>` : ''}
    <label class="campo"><span>Altura (cm)</span><input data-p="cm" inputmode="numeric" value="${p.cm ?? ''}" placeholder="178"></label>
    <label class="campo"><span>Año en que naciste</span><input data-p="nacido" inputmode="numeric" value="${p.nacido ?? ''}" placeholder="1998"></label>
    <label class="campo"><span>Sexo (para las calorías)</span><select data-p="sexo">${op('hombre', 'Hombre', p.sexo)}${op('mujer', 'Mujer', p.sexo)}</select></label>
  </div><label class="campo"><span>Qué buscas</span><select data-p="objetivo">${op('volumen', 'Ganar músculo', p.objetivo)}${op('mantener', 'Mantenerme', p.objetivo)}${op('definir', 'Perder grasa', p.objetivo)}</select></label>`;
}

// ---------- hoy ----------
function vHoy() {
  const hoy = ymd(), l = M.lunes(hoy), hoyIdx = M.diasEntre(l, hoy);
  const porDia = Object.fromEntries(S.sesiones.map((s) => [s.f, s]));
  const semana = LETRAS.map((x, i) => {
    const f = M.sumaDias(l, i), s = porDia[f], dep = S.deportes.some((y) => y.f === f);
    return `<div class="${f === hoy ? 'hoy' : ''}"><span>${x}</span><i class="${s ? `hecho ${claro(s.color)}` : S.semana.includes(i) ? 'plan' : ''} ${dep ? 'dep' : ''}" style="--c:var(${color(s?.color)})">${Number(f.slice(8))}</i></div>`;
  }).join('');
  const d = S.rutina.find((x) => x.id === ui.dia) || M.siguienteDia(S.rutina, S.sesiones);
  const hechoHoy = porDia[hoy];
  const prox = S.semana.length ? [...S.semana].sort((a, b) => a - b).find((i) => i > hoyIdx) ?? Math.min(...S.semana) : null;
  const cuando = hechoHoy ? `Hoy ya está hecho. ${prox !== null ? `El ${SEMANA[prox]} toca` : 'Lo siguiente es'}`
    : S.semana.includes(hoyIdx) ? 'Hoy toca' : prox !== null ? `Hoy descansas. El ${SEMANA[prox]} toca` : 'Lo siguiente es';
  const cab = `<div class="fila"><p class="crece gris">${mayus(fecha(hoy, { weekday: 'long', day: 'numeric', month: 'long' }))}</p><button class="ico" data-a="ajustes" aria-label="Ajustes">${ico('ajustes')}</button></div>
    <div class="semana">${semana}</div>`;
  if (S.activa) {
    return `${avisoInstalar()}${cab}<section class="toca" style="--c:var(${color(S.activa.color)})"><p class="gris">Tienes un entreno a medias</p><h1>${esc(S.activa.nombre)}</h1><button class="btn" data-a="seguir">Seguir entrenando</button></section>`;
  }
  if (!d) return `${cab}<div class="pieza"><h3>Aún no tienes rutina</h3><p class="gris peq" style="margin:4px 0 14px">Crea tu primer día y mete los ejercicios que haces.</p><button class="btn" data-a="tab" data-v="rutina">Crear mi rutina</button></div>`;

  const consejos = d.ejs.map((p) => ({ p, e: ej(p.ej), r: consejo(p) }));
  const suben = S.rutina.filter((x) => x.id !== d.id).flatMap((x) => x.ejs).map((p) => ({ p, e: ej(p.ej), r: consejo(p) })).filter((x) => x.r.accion === 'subir');
  const ultPeso = S.pesos.at(-1);
  const pesarse = !ultPeso || M.diasEntre(ultPeso.f, hoy) >= 7;
  const copiar = S.sesiones.length >= 4 && (!S.copia || M.diasEntre(S.copia, hoy) > 30);
  return `${avisoInstalar()}${cab}
  <section class="toca" style="--c:var(${color(d.color)})"><p class="gris">${cuando}</p><h1>${esc(d.nombre)}</h1>
    ${d.ejs.length ? `<ul>${consejos.map(({ e, r }) => `<li><span>${esc(e.nombre)}</span><span class="din ${clase[r.accion] || ''}">${r.accion === 'empezar' ? '<span class="gris peq">nuevo</span>' : `${kgTxt(e, r.kg)}${clase[r.accion] ? ` ${flecha[r.accion]}` : ''}`}</span></li>`).join('')}</ul>
    <button class="btn" data-a="empezar" data-v="${esc(d.id)}">Empezar</button>` : `<button class="btn sec" data-a="tab" data-v="rutina">Añadir ejercicios</button>`}
  </section>
  ${S.rutina.length > 1 ? `<h2>¿Haces otro día?</h2><div class="partes">${S.rutina.map((x) => `<button class="chip" data-a="elegirDia" data-v="${esc(x.id)}" aria-pressed="${x.id === d.id}"><span class="disco" style="--c:var(${color(x.color)})"></span>${esc(x.nombre)}</button>`).join('')}</div>` : ''}
  <button class="btn sec" style="margin-top:14px" data-a="deporte">Apuntar fútbol, pádel u otro deporte</button>
  ${suben.length ? `<h2>También subes en los otros días</h2><div class="lista">${suben.map(({ e, r }) => `<button data-a="verEj" data-v="${esc(e.id)}"><span class="crece">${esc(e.nombre)}</span><span class="din sube">${kgTxt(e, r.kg)} ↑</span></button>`).join('')}</div>` : ''}
  ${pesarse ? `<div class="pieza fila" style="margin-top:24px"><p class="crece">${ultPeso ? `Hace ${M.diasEntre(ultPeso.f, hoy)} días que no te pesas.` : 'Apunta tu peso para calcular tus calorías.'}</p><button class="enlace" data-a="pesar">Apuntar</button></div>` : ''}
  ${copiar ? `<div class="pieza fila" style="margin-top:12px"><p class="crece">Guarda una copia: si pierdes el móvil, pierdes los datos.</p><button class="enlace" data-a="exportar">Guardar</button></div>` : ''}`;
}

// ---------- entreno ----------
function nuevoEj(p) {
  const r = consejo(p);
  return { ...p, rec: r, cur: { kg: r.kg ?? (ej(p.ej).tipo === 'corporal' ? 0 : null), reps: r.reps[0] }, sets: [], sens: null };
}
function dibujoDiscos(kg, e) {
  if (kg === null) return '';
  const { lado, resto } = M.discos(kg, e.barra ?? 20);
  if (resto < 0) return `<p class="gris peq" style="margin-top:10px">La barra sola ya pesa ${num(e.barra ?? 20)} kg.</p>`;
  const T = { 25: [104, 24, '--rojo'], 20: [104, 24, '--azul'], 15: [94, 24, '--amarillo'], 10: [80, 24, '--verde'], 5: [58, 20, '#e8e4da'], 2.5: [46, 13, '--rojo'], 1.25: [36, 11, '#9aa0a6'] };
  const fill = (c) => (c[0] === '#' ? c : `var(${c})`);
  let x = 96;
  const w = 340, cy = 57;
  const ds = lado.map((p) => { const [h, a, c] = T[p]; const g = `<rect x="${x}" y="${cy - h / 2}" width="${a}" height="${h}" rx="4" fill="${fill(c)}"/>${a >= 20 ? `<text x="${x + a / 2}" y="${cy + 5}" fill="${p === 15 || p === 5 ? '#1b1503' : '#fff'}">${p}</text>` : ''}`; x += a + 3; return g; }).join('');
  const ancho = Math.max(w, x + 40);
  return `<svg class="discos" viewBox="0 0 ${ancho} 114" role="img" aria-label="Discos por lado"><rect x="0" y="${cy - 4}" width="84" height="8" fill="#8b9197"/><rect x="84" y="${cy - 15}" width="9" height="30" rx="2" fill="#b9bec3"/><rect x="93" y="${cy - 7}" width="${ancho - 97}" height="14" rx="3" fill="#b9bec3"/>${ds}</svg>
  <p class="peq" style="text-align:center">${lado.length ? `Cada lado: <b>${lado.map((p) => num(p)).join(' + ')}</b>` : 'Solo la barra'}${resto > 0 ? `<span class="gris"> (sobran ${num(resto)} kg por lado sin disco)</span>` : ''}</p>`;
}
const antesTxt = (e, id) => { const u = hist(id)[0]; return u ? `La última vez, ${fecha(u.f)}: ${seriesTxt(e, u.sets)}` : ''; };

function vEntreno() {
  const A = S.activa;
  ui.idx = Math.min(ui.idx, A.ejs.length - 1);
  const x = A.ejs[ui.idx];
  const chips = `<div class="barra-top"><div class="fila"><button class="ico" data-a="salirEntreno" aria-label="Volver sin terminar">${ico('atras')}</button><p class="crece"><b>${esc(A.nombre)}</b> <span class="gris din" id="crono"></span></p><button class="enlace" data-a="terminar">Terminar</button></div>
    <div class="chips">${A.ejs.map((y, i) => `<button class="chip ${y.sets.length >= y.series ? 'fin' : ''}" data-a="irEj" data-v="${i}" aria-pressed="${i === ui.idx}">${y.sets.length >= y.series ? '✓ ' : ''}${esc(ej(y.ej).nombre)}${y.sets.length && y.sets.length < y.series ? ` ${y.sets.length}/${y.series}` : ''}</button>`).join('')}<button class="chip" data-a="anadirEntreno" aria-label="Añadir ejercicio">+ Añadir</button></div></div>`;
  if (!x) return `${chips}<p class="gris">Añade un ejercicio para empezar.</p>`;
  const e = ej(x.ej), hecho = x.sets.length >= x.series && !x.extra, r = x.rec;
  const frase = { subir: `Sube a ${kgTxt(e, r.kg)}`, bajar: `Baja a ${kgTxt(e, r.kg)}`, mantener: e.tipo === 'corporal' && !r.kg ? 'Sigue con tu peso' : `Sigue con ${kgTxt(e, r.kg)}`, empezar: 'Busca tu peso' }[r.accion];
  const lista = x.sets.length ? `<div class="lista series">${x.sets.map((s, i) => `<button data-a="editarSerie" data-v="${i}"><span class="gris">Serie ${i + 1}</span><span class="crece din" style="text-align:right">${serieTxt(e, s)}${e.tipo === 'corporal' ? ' reps' : ''}</span><span class="gris">${ico('lapiz').replace('class="i"', 'class="i" width="18" height="18"')}</span></button>`).join('')}</div>` : '';
  const queda = A.ejs.findIndex((y, i) => i !== ui.idx && y.sets.length < y.series);
  return `${chips}<section class="serie-grande"><h1>${esc(e.nombre)}</h1>
    ${x.sets.length ? '' : `<button class="enlace" data-a="ocupada">¿Ocupada? Cambiar</button>`}
    <div class="orden ${r.accion}"><b class="din">${flecha[r.accion]}</b><p><strong>${frase}</strong><span class="gris peq">${esc(r.motivo)}</span></p></div>
    ${hecho ? `${lista}<h3>¿Cómo ha ido?</h3><div class="sens">${[['facil', 'Fácil'], ['justo', 'Justo'], ['limite', 'Al límite']].map(([v, t]) => `<button class="chip" data-a="sens" data-v="${v}" aria-pressed="${x.sens === v}">${t}</button>`).join('')}</div>
      <button class="btn" data-a="${queda >= 0 ? 'irEj' : 'terminar'}" data-v="${queda}">${queda >= 0 ? `Siguiente: ${esc(ej(A.ejs[queda].ej).nombre)}` : 'Terminar entreno'}</button>
      <button class="btn sec" data-a="otraSerie" style="margin-top:10px">Hacer otra serie</button>`
    : `<div id="discos">${e.tipo === 'barra' ? dibujoDiscos(x.cur.kg, e) : ''}</div>
      <div class="mando"><button data-a="paso" data-c="kg" data-v="-1" aria-label="Menos peso">−</button><label>${e.tipo === 'corporal' ? 'kg de lastre' : e.tipo === 'mancuerna' ? 'kg cada mancuerna' : e.tipo === 'barra' ? 'kg con la barra' : e.tipo === 'discos' ? 'kg por lado' : 'kg'}<input id="kg" data-cur="kg" inputmode="decimal" autocomplete="off" placeholder="0" value="${x.cur.kg === null ? '' : num(x.cur.kg)}"></label><button data-a="paso" data-c="kg" data-v="1" aria-label="Más peso">+</button></div>
      <div class="mando"><button data-a="paso" data-c="reps" data-v="-1" aria-label="Menos repeticiones">−</button><label>repeticiones (de ${x.min} a ${x.max})<input id="reps" data-cur="reps" inputmode="numeric" autocomplete="off" value="${x.cur.reps}"></label><button data-a="paso" data-c="reps" data-v="1" aria-label="Más repeticiones">+</button></div>
      <button class="btn" data-a="serieHecha" style="margin-top:14px">Serie ${x.sets.length + 1}${x.sets.length < x.series ? ` de ${x.series}` : ''} hecha</button>
      ${lista}${!x.sets.length ? `<p class="gris peq" style="margin-top:14px">${antesTxt(e, x.ej) || 'Las series de calentar no las apuntes.'}</p>` : ''}`}
    ${COMO[x.ej] ? `<details class="como"><summary>Cómo se hace</summary><p class="gris peq">${COMO[x.ej]}</p></details>` : ''}
  </section>
  <div class="descanso" id="descanso" hidden><div><span class="din" id="resta"></span><button data-a="masDescanso">+30 s</button><button data-a="finDescanso">Saltar</button></div></div>`;
}

let audio;
function pita() {
  if (!audio) return;
  for (const t of [0, .25, .5]) { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; g.gain.value = .25; o.connect(g).connect(audio.destination); o.start(audio.currentTime + t); o.stop(audio.currentTime + t + .14); }
  navigator.vibrate?.([200, 100, 200]);
}
function latido() {
  const A = S.activa;
  if (!A || ui.tab !== 'entreno') return;
  const c = $('#crono'); if (c) c.textContent = `${Math.max(0, Math.floor((Date.now() - A.ini) / 60000))} min`;
  const b = $('#descanso'); if (!b) return;
  const q = A.descanso ? (A.descanso - Date.now()) / 1000 : null;
  if (q === null || q < -90) { b.hidden = true; return; }
  b.hidden = false; b.classList.toggle('ya', q <= 0);
  $('#resta').textContent = q > 0 ? mmss(Math.ceil(q)) : '¡Dale!';
  if (q <= 0 && !A.pitado) { A.pitado = true; guardar(); if (q > -3) pita(); }
}
setInterval(latido, 400);

let candado;
async function despierta() {
  try {
    if (S.activa && ui.tab === 'entreno' && document.visibilityState === 'visible') { if (!candado || candado.released) candado = await navigator.wakeLock?.request('screen'); }
    else { await candado?.release(); candado = null; }
  } catch { /* sin permiso o sin batería: la pantalla se apagará como siempre */ }
}
document.addEventListener('visibilitychange', () => { despierta(); latido(); });

function vResumen() {
  const s = S.sesiones.find((x) => x.id === ui.resumen);
  if (!s) { ui.resumen = null; return vHoy(); }
  const otras = S.sesiones.filter((x) => x.id !== s.id && x.f <= s.f);
  const rec = M.recordsDeSesion(s, otras, ejs());
  return `<h1 style="margin-top:20px">${esc(s.nombre)}, hecho</h1><p class="gris" style="margin:6px 0 18px">${mayus(fecha(s.f, { weekday: 'long', day: 'numeric', month: 'long' }))}</p>
  ${cifrasSesion(s)}
  ${rec.length ? `<h2>Récords de hoy</h2><div class="lista">${rec.map((r) => `<div><span class="crece">${esc(ej(r.ej).nombre)}<br><span class="gris peq">${{ peso: 'Más peso que nunca', rm: 'Mejor máximo estimado', reps: 'Más repeticiones que nunca' }[r.tipo]}</span></span><span class="din sube">${num(r.v, 1)}${r.tipo === 'reps' ? '' : ' kg'}</span></div>`).join('')}</div>` : ''}
  <h2>La próxima vez</h2><div class="lista">${s.ejs.map((x) => { const e = ej(x.ej), r = consejo({ ...(hueco(S.rutina.find((d) => d.id === s.dia)?.ejs || [], x.ej) || planDe(x.ej)), ej: x.ej }); return `<div><span class="crece">${esc(e.nombre)}<br><span class="gris peq">${esc(r.motivo)}</span></span><span class="din ${clase[r.accion] || ''}">${kgTxt(e, r.kg)} ${flecha[r.accion]}</span></div>`; }).join('')}</div>
  <button class="btn" data-a="cerrarResumen" style="margin-top:22px">Listo</button>`;
}
function cifrasSesion(s) {
  const series = s.ejs.reduce((n, x) => n + x.sets.length, 0), vol = s.ejs.reduce((n, x) => n + M.volumen(x.sets, ej(x.ej)), 0);
  return `<div class="cifras"><div><b>${Math.max(1, Math.round((s.fin - s.ini) / 60000))} min</b><small>de entreno</small></div><div><b>${series}</b><small>${series === 1 ? 'serie' : 'series'}</small></div><div style="grid-column:1/-1"><b>${num(vol, 0)} kg</b><small>levantados en total</small></div></div>`;
}

// ---------- gráficas ----------
function linea(id, pts, unidad) {
  if (pts.length < 2) return `<p class="gris peq">${pts.length ? 'Con dos apuntes más ya verás la gráfica.'.replace('dos apuntes', 'un apunte') : 'Aún no hay datos.'}</p>`;
  const W = 340, H = 180, L = 38, R = 14, T = 30, B = 24;
  const vs = pts.map((p) => p.v); let lo = Math.min(...vs), hi = Math.max(...vs);
  const bruto = Math.max(hi - lo, hi * 0.02, 0.5) / 3, pot = 10 ** Math.floor(Math.log10(bruto));
  const paso = [1, 2, 2.5, 5, 10].map((k) => k * pot).find((k) => k >= bruto);
  lo = Math.max(0, Math.floor(lo / paso) * paso); hi = Math.ceil(hi / paso) * paso; if (hi === lo) hi = lo + paso;
  const span = Math.max(1, M.diasEntre(pts[0].f, pts.at(-1).f));
  const X = (p) => L + (M.diasEntre(pts[0].f, p.f) / span) * (W - L - R), Y = (v) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const q = pts.map((p) => ({ x: X(p), y: Y(p.v), t: `${fecha(p.f)}: ${num(p.v, 1)}${unidad}` }));
  grafs[id] = { q, W };
  let rej = ''; for (let v = lo; v <= hi + paso / 100; v += paso) rej += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--linea)"/><text x="${L - 7}" y="${Y(v) + 4}" text-anchor="end">${num(v, 1)}</text>`;
  const u = q.at(-1);
  return `<div class="graf" data-g="${id}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolución: de ${num(vs[0], 1)} a ${num(vs.at(-1), 1)}${unidad}">${rej}
    <text x="${L}" y="${H - 6}">${fecha(pts[0].f)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${fecha(pts.at(-1).f)}</text>
    <polyline points="${q.map((p) => `${p.x},${p.y}`).join(' ')}" fill="none" stroke="var(--amarillo)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <line class="guia" y1="${T}" y2="${H - B}" stroke="var(--gris)" visibility="hidden"/>
    <circle class="punto" cx="${u.x}" cy="${u.y}" r="5" fill="var(--amarillo)" stroke="var(--pieza)" stroke-width="2"/>
    <text class="fin" x="${W - R}" y="${Math.max(14, u.y - 11)}" text-anchor="end">${num(vs.at(-1), 1)}${unidad}</text></svg><div class="globo" hidden></div></div>`;
}
function tocaGraf(e) {
  const g = e.target.closest?.('.graf'); if (!g) return;
  const d = grafs[g.dataset.g], c = g.getBoundingClientRect(); if (!d) return;
  const x = ((e.clientX - c.left) / c.width) * d.W, p = d.q.reduce((a, b) => (Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a));
  const gu = g.querySelector('.guia'), pu = g.querySelector('.punto'), gl = g.querySelector('.globo');
  gu.setAttribute('x1', p.x); gu.setAttribute('x2', p.x); gu.setAttribute('visibility', 'visible'); pu.setAttribute('cx', p.x); pu.setAttribute('cy', p.y);
  g.querySelector('.fin').setAttribute('visibility', 'hidden');
  gl.hidden = false; gl.textContent = p.t; const m = gl.offsetWidth / 2; gl.style.left = `${Math.min(c.width - m, Math.max(m, (p.x / d.W) * c.width))}px`;
}
document.addEventListener('pointerdown', tocaGraf); document.addEventListener('pointermove', tocaGraf);

// ---------- progreso ----------
function vCalendario() {
  const hoy = ymd(), primero = `${ui.mes}-01`, hueco = M.diasEntre(M.lunes(primero), primero), [a, m] = ui.mes.split('-').map(Number), nd = new Date(a, m, 0).getDate();
  const porDia = Object.fromEntries(S.sesiones.map((s) => [s.f, s])), deps = Object.fromEntries(S.deportes.map((x) => [x.f, x]));
  const celdas = Array.from({ length: nd }, (_, i) => {
    const f = `${ui.mes}-${String(i + 1).padStart(2, '0')}`, s = porDia[f], x = deps[f];
    if (s) return `<button class="${claro(s.color)} ${x ? 'dep' : ''}" style="--c:var(${color(s.color)})" data-a="verSesion" data-v="${esc(s.id)}" aria-label="${fecha(f)}: ${esc(s.nombre)}${x ? ` y ${esc(x.tipo)}` : ''}">${i + 1}</button>`;
    if (x) return `<button class="dep solo" data-a="deporte" data-v="${esc(x.id)}" aria-label="${fecha(f)}: ${esc(x.tipo)}">${i + 1}</button>`;
    return `<span class="${f === hoy ? 'hoy' : ''}">${i + 1}</span>`;
  }).join('');
  const delMes = S.deportes.filter((x) => x.f.startsWith(ui.mes)).reverse();
  return `<h2>Calendario</h2><div class="pieza"><div class="fila" style="margin-bottom:8px"><button class="ico" data-a="mes" data-v="-1" aria-label="Mes anterior">${ico('atras')}</button><p class="crece" style="text-align:center"><b>${mayus(fecha(primero, { month: 'long', year: 'numeric' }))}</b></p><button class="ico" data-a="mes" data-v="1" aria-label="Mes siguiente">${ico('sig')}</button></div>
    <div class="mes">${LETRAS.map((x) => `<span class="cab">${x}</span>`).join('')}${'<span></span>'.repeat(hueco)}${celdas}</div>${delMes.length ? '<p class="gris peq" style="margin-top:10px">El punto es otro deporte. No cuenta como día de gimnasio.</p>' : ''}</div>
  <h2>Otros deportes este mes</h2><div class="lista">${delMes.map((x) => `<button data-a="deporte" data-v="${esc(x.id)}"><span class="crece">${esc(x.tipo)}<br><span class="gris peq">${mayus(fecha(x.f, { weekday: 'long', day: 'numeric', month: 'short' }))}</span></span><span class="din">${num(x.min)} min</span></button>`).join('')}<button class="enlace" style="padding-left:16px" data-a="deporte">+ Apuntar deporte</button></div>`;
}
function vProgreso() {
  const hoy = ymd(), meta = S.semana.length || 1, l = M.lunes(hoy);
  if (!S.sesiones.length) return `<h1>Progreso</h1><div class="pieza" style="margin-top:16px"><h3>Aquí verás cómo subes</h3><p class="gris peq">Cuando termines tu primer entreno saldrán tus pesos y tus récords.</p></div>${vCalendario()}`;
  const vol = S.sesiones.filter((s) => M.lunes(s.f) === l).reduce((n, s) => n + s.ejs.reduce((m, x) => m + M.volumen(x.sets, ej(x.ej)), 0), 0);
  const r = M.racha(S.sesiones, meta), g = M.seriesPorGrupo(S.sesiones, ejs());
  const usados = [...new Set(ordenadas().flatMap((s) => s.ejs.map((x) => x.ej)))];
  return `<h1>Progreso</h1><div class="cifras" style="margin-top:16px">
    <div><b>${M.diasEstaSemana(S.sesiones)} de ${meta}</b><small>días esta semana</small></div><div><b>${plural(r, 'semana', 'semanas')}</b><small>seguidas cumpliendo</small></div>
    <div><b>${num(vol, 0)} kg</b><small>levantados esta semana</small></div><div><b>${num(S.sesiones.length)}</b><small>${S.sesiones.length === 1 ? 'entreno' : 'entrenos'} en total</small></div></div>
  <h2>Tus ejercicios</h2><div class="lista">${usados.map((id) => { const e = ej(id), h = hist(id), top = (v) => Math.max(...v.sets.map((s) => s.kg)), t = top(h[0]), dif = t - top(h.at(-1)); return `<button data-a="verEj" data-v="${esc(id)}"><span class="crece">${esc(e.nombre)}<br><span class="gris peq">${dif > 0 ? `+${num(dif)} kg desde que empezaste` : plural(h.length, 'vez', 'veces')}</span></span><span class="din">${kgTxt(e, t)}</span></button>`; }).join('')}</div>
  <h2>Series por músculo esta semana</h2><div class="pieza">${Object.keys(g).length ? `<div class="grupos">${GRUPOS.filter((x) => g[x]).map((x) => `<span>${x}</span><span class="pista"><i style="width:${Math.min(100, g[x] * 5)}%"></i></span><span class="din">${g[x]}</span>`).join('')}</div><p class="gris peq" style="margin-top:14px">La raya marca 10 series semanales, una buena base para que un músculo crezca.</p>` : '<p class="gris peq">Aún no has entrenado esta semana.</p>'}</div>
  ${vCalendario()}`;
}
const atras = (t) => `<div class="fila" style="margin-left:-10px"><button class="ico" data-a="atras" aria-label="Volver">${ico('atras')}</button><p class="gris">${t}</p></div>`;

function vEjercicio() {
  const id = ui.ejercicio, e = ej(id), h = hist(id), p = planDe(id), r = M.recomendar(e, p, h), rec = M.records(h, e), kg = pesoHoy();
  const antiguo = [...h].reverse(), max = (v, f) => Math.max(...v.sets.map(f));
  const mets = e.tipo === 'corporal'
    ? [['Repeticiones', (v) => v.sets.reduce((n, s) => n + s.reps, 0), ''], ['Lastre', (v) => max(v, (s) => s.kg), ' kg']]
    : [['Peso', (v) => max(v, (s) => s.kg), ' kg'], ['Máximo estimado', (v) => max(v, (s) => M.rm1(s.kg, s.reps)), ' kg'], ['Total levantado', (v) => M.volumen(v.sets, e), ' kg']];
  const met = mets[ui.metrica] || mets[0];
  return `${atras(esc(e.grupo))}<div class="fila"><h1 class="crece">${esc(e.nombre)}</h1><button class="ico" data-a="editarEj" data-v="${esc(id)}" aria-label="Editar ejercicio">${ico('lapiz')}</button></div>
  <div class="orden ${r.accion}" style="margin:14px 0 18px"><b class="din">${flecha[r.accion]}</b><p><strong>La próxima: ${kgTxt(e, r.kg)}, ${p.series} series de ${p.min} a ${p.max}</strong><span class="gris peq">${esc(r.motivo)}</span></p></div>
  <div class="chips">${mets.map((x, i) => `<button class="chip" data-a="metrica" data-v="${i}" aria-pressed="${x === met}">${x[0]}</button>`).join('')}</div>
  <div class="pieza" style="margin-top:10px">${linea('ej', antiguo.map((v) => ({ f: v.f, v: met[1](v) })), met[2])}</div>
  ${rec.rm ? `<h2>Tus récords</h2><div class="cifras"><div><b>${num(rec.peso.v)} kg</b><small>más peso, ${rec.peso.reps} reps, ${fecha(rec.peso.f)}</small></div><div><b>${num(rec.rm.v, 1)} kg</b><small>a una sola repetición (estimado)</small></div>${kg && e.tipo === 'barra' ? `<div style="grid-column:1/-1"><b>${num(rec.rm.v / kg, 2)} veces</b><small>tu propio peso, a una repetición</small></div>` : ''}</div>`
    : rec.reps ? `<h2>Tus récords</h2><div class="cifras"><div><b>${rec.reps.v} reps</b><small>en una serie, ${fecha(rec.reps.f)}</small></div>${rec.peso ? `<div><b>+${num(rec.peso.v)} kg</b><small>de lastre</small></div>` : ''}</div>` : ''}
  ${h.length ? `<h2>Todas las veces</h2><div class="lista">${h.map((v) => `<button data-a="verSesion" data-v="${esc(v.sesion)}"><span class="gris" style="min-width:56px">${fecha(v.f)}</span><span class="crece" style="text-align:right">${seriesTxt(e, v.sets)}</span></button>`).join('')}</div>` : ''}`;
}
function vSesion() {
  const s = S.sesiones.find((x) => x.id === ui.sesion);
  if (!s) { ui.sesion = null; return vProgreso(); }
  return `${atras('Entreno')}<h1>${esc(s.nombre)}</h1>
  <label class="campo" style="margin-bottom:16px"><span>Día</span><input type="date" data-fecha="${esc(s.id)}" value="${s.f}" max="${ymd()}"></label>${cifrasSesion(s)}
  <h2>Lo que hiciste</h2><div class="lista">${s.ejs.map((x) => `<button data-a="verEj" data-v="${esc(x.ej)}"><span class="crece">${esc(ej(x.ej).nombre)}<br><span class="gris peq">${seriesTxt(ej(x.ej), x.sets)}</span></span></button>`).join('')}</div>
  <button class="btn mal" data-a="borrarSesion" style="margin-top:18px">Borrar este entreno</button>`;
}

// ---------- cuerpo ----------
function vCuerpo() {
  const kg = pesoHoy(), p = S.perfil, edad = p.nacido ? new Date().getFullYear() - p.nacido : null;
  const t = M.tendencia(S.pesos), im = kg && p.cm ? M.imc(kg, p.cm) : null;
  const c = kg && p.cm && edad ? M.calorias({ kg, cm: p.cm, edad, sexo: p.sexo, dias: S.semana.length, objetivo: p.objetivo }) : null;
  const metaTxt = { volumen: 'al día para ganar músculo', definir: 'al día para perder grasa', mantener: 'al día para mantenerte' }[p.objetivo];
  return `<h1>Cuerpo</h1><div class="pieza" style="margin-top:16px"><div class="fila" style="margin-bottom:12px"><div class="crece"><b class="din" style="font-size:46px;line-height:1">${kg ? `${num(kg)} kg` : 'Sin peso'}</b>${kg ? `<p class="gris peq">el ${fecha(S.pesos.at(-1).f)}</p>` : ''}</div><button class="btn" style="width:auto" data-a="pesar">Apuntar peso</button></div>
    ${linea('peso', S.pesos.map((x) => ({ f: x.f, v: x.kg })), ' kg')}</div>
  ${t !== null ? `<div class="pieza"><h3>${Math.abs(t) < 0.05 ? 'Estás igual' : `${t > 0 ? 'Subes' : 'Bajas'} ${num(Math.abs(t), 2)} kg por semana`}</h3><p class="gris peq">${M.consejoPeso(t, kg, p.objetivo)}</p></div>` : kg ? `<p class="gris peq" style="margin-top:12px">Pésate una vez por semana, en ayunas. A partir de tres pesos te digo si vas a buen ritmo.</p>` : ''}
  ${c || im ? `<h2>Tus números</h2><div class="cifras">${c ? `<div style="grid-column:1/-1"><b>${num(c.meta)} kcal</b><small>${metaTxt}</small></div><div><b>${num(c.mantener)}</b><small>kcal para no cambiar de peso</small></div><div><b>${num(c.basal)}</b><small>kcal que gastas en reposo</small></div><div><b>${c.proteina[0]}-${c.proteina[1]} g</b><small>de proteína al día</small></div>` : ''}${im ? `<div><b>${num(im, 1)}</b><small>IMC (lo sano: 18,5 a 25)</small></div>` : ''}</div>
    <p class="gris peq" style="margin-top:10px">Son estimaciones con fórmulas estándar. El IMC no distingue músculo de grasa: si estás fuerte, sale alto.</p>` : ''}
  <h2>Tus datos</h2><div class="pieza" style="padding-top:2px">${camposPerfil(false)}${!c ? '<p class="gris peq" style="margin-top:12px">Con tu peso, altura y año calculo tus calorías.</p>' : ''}</div>
  ${S.pesos.length ? `<h2>Pesos apuntados</h2><div class="lista">${[...S.pesos].reverse().slice(0, 30).map((x) => `<button data-a="pesar" data-v="${x.f}"><span class="crece">${mayus(fecha(x.f, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }))}</span><span class="din">${num(x.kg)} kg</span></button>`).join('')}</div>` : ''}`;
}

// ---------- rutina ----------
function vRutina() {
  return `<h1>Rutina</h1><h2 style="margin-top:18px">Días que vas</h2>${selectorDias()}
  ${S.rutina.map((d) => `<div class="fila" style="margin-top:26px"><span class="disco" style="--c:var(${color(d.color)})"></span><h2 class="crece" style="margin:0">${esc(d.nombre)}${d.extra ? '<br><span class="gris peq">Solo si te sobra un día</span>' : ''}</h2><button class="ico" data-a="editarDia" data-v="${esc(d.id)}" aria-label="Editar ${esc(d.nombre)}">${ico('lapiz')}</button></div>
    <div class="lista" style="margin-top:6px">${d.ejs.map((p, i) => `<button data-a="editarPlan" data-v="${esc(d.id)}" data-i="${i}"><span class="crece">${esc(ej(p.ej).nombre)}${p.alt?.length ? `<br><span class="gris peq">o ${p.alt.map((a) => esc(ej(a).nombre)).join(', ')}</span>` : ''}</span><span class="gris" style="white-space:nowrap">${p.series} × ${p.min}-${p.max}</span></button>`).join('')}<button class="enlace" style="padding-left:16px" data-a="anadirPlan" data-v="${esc(d.id)}">+ Añadir ejercicio</button></div>`).join('')}
  <button class="btn sec" style="margin-top:22px" data-a="nuevoDia">Añadir un día</button><button class="btn sec" style="margin-top:10px" data-a="cambiarRutina">Cambiar de rutina</button>`;
}

function vAjustes() {
  return `${atras('Ajustes')}<h1>Copia de tus datos</h1><p class="gris" style="margin:8px 0 16px">Todo vive solo en este móvil. Guarda una copia de vez en cuando en Archivos o iCloud.</p>
  <p class="peq" style="margin-bottom:12px">${S.copia ? `Última copia: ${fecha(S.copia, { day: 'numeric', month: 'long', year: 'numeric' })}` : 'Todavía no has hecho ninguna.'}</p>
  <button class="btn" data-a="exportar">Guardar una copia</button><button class="btn sec" style="margin-top:10px" data-a="importar">Recuperar una copia</button>
  <h2 style="margin-top:44px">Empezar de cero</h2><p class="gris peq">Borra entrenos, pesos y rutina de este móvil.</p><button class="btn mal" data-a="borrarTodo">Borrar todo</button>`;
}

// ---------- ventanas ----------
const dlg = $('#dlg'); let alCerrar = null;
function abrir(html) { dlg.innerHTML = html; if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0; }
// El aviso de cierre llega tarde: si ya se ha abierto otra ventana, no es para ella.
dlg.addEventListener('close', () => { if (dlg.open) return; const f = alCerrar; alCerrar = null; f?.(false); });
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
const pregunta = (titulo, texto, si) => new Promise((ok) => {
  abrir(`<h2>${titulo}</h2><p class="gris">${texto}</p><button class="btn" data-a="siSeguro">${si}</button><button class="btn sec" data-a="cerrar">Cancelar</button>`); alCerrar = ok;
});
let tAviso; function aviso(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('ver'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('ver'), 2600); }

const campo = (n, t, v, modo = 'numeric', extra = '') => `<label class="campo"><span>${t}</span><input name="${n}" value="${esc(v)}" ${modo ? `inputmode="${modo}"` : ''} autocomplete="off" ${extra}></label>`;
const lista = (n, t, ops, v) => `<label class="campo"><span>${t}</span><select name="${n}">${ops.map(([a, b]) => `<option value="${esc(a)}" ${a === v ? 'selected' : ''}>${esc(b)}</option>`).join('')}</select></label>`;

const casillaExtra = (d) => lista('extra', 'Cuándo toca', [['', 'Siempre, en orden'], ['1', 'Solo si me sobra un día']], d?.extra ? '1' : '');
let elegido; // qué hacer con el ejercicio que se escoja
function escoger(fn) {
  elegido = fn;
  abrir(`<h2>Elige un ejercicio</h2><label class="campo"><span>Buscar</span><input id="busca" autocomplete="off"></label><div id="halla"></div>`); pintaBusca('');
}
const llano = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function pintaBusca(q) {
  const todos = Object.values(ejs()).filter((e) => llano(`${e.nombre} ${e.grupo}`).includes(llano(q.trim())));
  $('#halla').innerHTML = GRUPOS.map((g) => { const x = todos.filter((e) => e.grupo === g); return x.length ? `<p class="titulo-grupo">${g}</p><div class="lista">${x.map((e) => `<button data-a="escogido" data-v="${esc(e.id)}">${esc(e.nombre)}</button>`).join('')}</div>` : ''; }).join('')
    + `<button class="btn sec" data-a="crearEj" data-v="${esc(q.trim())}">Crear ${q.trim() ? `«${esc(q.trim())}»` : 'uno nuevo'}</button>`;
}
function fichaEj(e, nuevo) {
  abrir(`<form data-f="ej" data-v="${esc(e.id)}" ${nuevo ? 'data-nuevo="1"' : ''}><h2>${nuevo ? 'Ejercicio nuevo' : 'Editar ejercicio'}</h2>${campo('nombre', 'Nombre', e.nombre, '', 'maxlength="60"')}
  <div class="dos">${lista('grupo', 'Músculo', GRUPOS.map((g) => [g, g]), e.grupo)}${lista('tipo', 'Se hace con', [['barra', 'Barra'], ['mancuerna', 'Mancuernas'], ['maquina', 'Máquina o polea'], ['discos', 'Máquina de discos (kg por lado)'], ['corporal', 'Tu peso']], e.tipo)}
  ${campo('inc', 'Subir de cuánto en cuánto (kg)', num(e.inc), 'decimal')}${campo('barra', 'Lo que pesa la barra (kg)', num(e.barra ?? 20), 'decimal')}</div>
  <button class="btn">Guardar</button></form>`);
}

// ---------- acciones ----------
const dia = (id) => S.rutina.find((d) => d.id === id);
const actual = () => S.activa?.ejs[ui.idx];
const limpia = () => Object.assign(ui, { ejercicio: null, sesion: null, ajustes: false, resumen: null, metrica: 0 });
const creaDia = (nombre, ej = [], extra = false) => ({ id: uid(), nombre, extra: !!extra, color: [0, 1, 2, 3].find((c) => !S.rutina.some((d) => d.color === c)) ?? S.rutina.length % 4, ejs: ej });
function ponDiscos() { const x = actual(), e = x && ej(x.ej), h = $('#discos'); if (h) h.innerHTML = e.tipo === 'barra' ? dibujoDiscos(x.cur.kg, e) : ''; }

const A = {
  tab(v) { limpia(); ui.tab = v; ui.dia = null; pinta(true); },
  atras() { if (ui.sesion) ui.sesion = null; else if (ui.ejercicio) { ui.ejercicio = null; ui.metrica = 0; } else ui.ajustes = false; pinta(true); },
  ajustes() { ui.ajustes = true; pinta(true); },
  verEj(v) { ui.sesion = null; ui.ejercicio = v; ui.metrica = 0; pinta(true); },
  verSesion(v) { ui.sesion = v; pinta(true); },
  metrica(v) { ui.metrica = +v; pinta(); },
  mes(v) { const [a, m] = ui.mes.split('-').map(Number); ui.mes = ymd(new Date(a, m - 1 + +v, 1)).slice(0, 7); pinta(); },
  elegirDia(v) { ui.dia = v; pinta(true); },
  cerrar() { dlg.close(); },
  siSeguro() { const f = alCerrar; alCerrar = null; dlg.close(); f?.(true); },

  // alta
  plantilla(v) { ui.alta.plantilla = v; pinta(); },
  diaSemana(v) { const n = +v; S.semana = S.semana.includes(n) ? S.semana.filter((x) => x !== n) : [...S.semana, n]; guardar(); pinta(); },
  altaFin() {
    const p = PLANTILLAS.find((x) => x.id === ui.alta.plantilla);
    if (p) for (const d of p.dias) S.rutina.push(creaDia(d.nombre, structuredClone(d.ejs), d.extra));
    else { ui.sinRutina = true; ui.tab = 'rutina'; }
    guardar(); navigator.storage?.persist?.(); pinta(true);
  },

  // entreno
  empezar(v) {
    const d = dia(v); if (!d || S.activa) return;
    S.activa = { id: uid(), f: ymd(), ini: Date.now(), dia: d.id, nombre: d.nombre, color: d.color, ejs: d.ejs.map(nuevoEj), descanso: null };
    ui.idx = 0; ui.tab = 'entreno'; guardar(); pinta(true); despierta();
  },
  seguir() { const i = S.activa.ejs.findIndex((x) => x.sets.length < x.series); ui.idx = Math.max(0, i); ui.tab = 'entreno'; pinta(true); despierta(); },
  salirEntreno() { ui.tab = 'hoy'; pinta(true); despierta(); },
  irEj(v) { ui.idx = +v; pinta(true); },
  paso(v, b) {
    const x = actual(), e = ej(x.ej), c = b.dataset.c;
    if (c === 'kg') x.cur.kg = x.cur.kg === null ? (e.tipo === 'barra' ? e.barra ?? 20 : M.salta(e, 0, 1)) : M.salta(e, x.cur.kg, +v);
    else x.cur.reps = Math.max(1, (x.cur.reps || 0) + +v);
    $(`#${c}`).value = num(x.cur[c]); guardar(); ponDiscos();
  },
  serieHecha() {
    const x = actual(), e = ej(x.ej);
    if (x.cur.kg === null || (x.cur.kg === 0 && e.tipo !== 'corporal')) return aviso('Pon primero el peso');
    if (!entre(x.cur.reps, 1, 200)) return aviso('Pon las repeticiones');
    try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { /* sin sonido */ }
    x.sets.push({ kg: x.cur.kg, reps: x.cur.reps, t: Date.now() });
    x.extra = false; x.cur.reps = x.rec.reps[x.sets.length] ?? x.cur.reps;
    const acabado = S.activa.ejs.every((y) => y.sets.length >= y.series);
    S.activa.descanso = acabado ? null : Date.now() + (x.descanso || 120) * 1000; S.activa.pitado = false;
    guardar(); pinta(x.sets.length >= x.series);
  },
  ocupada() {
    const x = actual(), otros = x.alt || [];
    abrir(`<h2>${otros.length ? 'Haz esto en su lugar' : 'Cambiar ejercicio'}</h2><div class="lista">${otros.map((id) => { const e = ej(id), r = consejo({ ...x, ej: id }); return `<button data-a="usar" data-v="${esc(id)}"><span class="crece">${esc(e.nombre)}</span><span class="din ${clase[r.accion] || ''}">${r.accion === 'empezar' ? '<span class="gris peq">nuevo</span>' : kgTxt(e, r.kg)}</span></button>`; }).join('')}<button class="enlace" style="padding-left:16px" data-a="usarOtro">Buscar otro ejercicio</button></div><button class="btn sec" data-a="cerrar">Seguir con este</button>`);
  },
  usar(v) { M.cambiaMaquina(S.activa.ejs, ui.idx, v, nuevoEj); guardar(); dlg.close(); pinta(true); },
  usarOtro() { escoger((id) => A.usar(id)); },
  otraSerie() { actual().extra = true; guardar(); pinta(); },
  sens(v) { const x = actual(); x.sens = x.sens === v ? null : v; guardar(); pinta(); },
  masDescanso() { S.activa.descanso = Math.max(Date.now(), S.activa.descanso) + 30000; S.activa.pitado = false; guardar(); latido(); },
  finDescanso() { S.activa.descanso = null; guardar(); latido(); },
  editarSerie(v) { const s = actual().sets[v]; abrir(`<form data-f="serie" data-v="${v}"><h2>Serie ${+v + 1}</h2><div class="dos">${campo('kg', 'Peso (kg)', num(s.kg), 'decimal')}${campo('reps', 'Repeticiones', s.reps)}</div><button class="btn">Guardar</button><button type="button" class="btn mal" data-a="borrarSerie" data-v="${v}">Borrar serie</button></form>`); },
  borrarSerie(v) { actual().sets.splice(v, 1); guardar(); dlg.close(); pinta(); },
  anadirEntreno() { escoger((id) => { S.activa.ejs.push(nuevoEj({ ...planDe(id), ej: id, alt: [] })); ui.idx = S.activa.ejs.length - 1; guardar(); dlg.close(); pinta(true); }); },
  async terminar() {
    const a = S.activa, hechos = a.ejs.filter((x) => x.sets.length);
    if (!hechos.length) { if (await pregunta('No has apuntado nada', 'Si sales ahora, este entreno no se guarda.', 'Descartar entreno')) { S.activa = null; guardar(); A.tab('hoy'); despierta(); } return; }
    if (a.ejs.some((x) => x.sets.length < x.series) && !(await pregunta('¿Terminar ya?', 'Te quedan series por hacer. Se guarda lo que llevas.', 'Terminar'))) return;
    S.sesiones.push({ id: a.id, f: a.f, ini: a.ini, fin: Math.max(...hechos.flatMap((x) => x.sets.map((s) => s.t))), dia: a.dia, nombre: a.nombre, color: a.color, ejs: hechos.map((x) => ({ ej: x.ej, sens: x.sens, sets: x.sets.map(({ kg, reps }) => ({ kg, reps })) })) });
    S.activa = null; limpia(); ui.tab = 'hoy'; ui.dia = null; ui.resumen = a.id; guardar(); pinta(true); despierta();
  },
  cerrarResumen() { A.tab('hoy'); },
  async borrarSesion() { const id = ui.sesion; if (await pregunta('¿Borrar este entreno?', 'No se puede recuperar.', 'Borrar')) { S.sesiones = S.sesiones.filter((s) => s.id !== id); ui.sesion = null; if (ui.ejercicio && !hist(ui.ejercicio).length) ui.ejercicio = null; guardar(); pinta(true); } },

  // otros deportes
  deporte(v) {
    const x = S.deportes.find((y) => y.id === v), tipos = x && !DEPORTES.includes(x.tipo) ? [...DEPORTES, x.tipo] : DEPORTES;
    abrir(`<form data-f="deporte" data-v="${esc(x?.id)}"><h2>${x ? 'Cambiar deporte' : 'Apuntar deporte'}</h2>${lista('tipo', 'Qué has hecho', tipos.map((t) => [t, t]), x?.tipo)}<div class="dos"><label class="campo"><span>Día</span><input type="date" name="f" value="${esc(x?.f || ymd())}" max="${ymd()}"></label>${campo('min', 'Minutos', x?.min ?? 60)}</div><button class="btn">Guardar</button>${x ? `<button type="button" class="btn mal" data-a="borrarDeporte" data-v="${esc(x.id)}">Borrar</button>` : ''}</form>`);
  },
  borrarDeporte(v) { S.deportes = S.deportes.filter((x) => x.id !== v); guardar(); dlg.close(); pinta(); },

  // cuerpo
  pesar(v) {
    const x = S.pesos.find((p) => p.f === v);
    abrir(`<form data-f="peso" data-v="${esc(v)}"><h2>${x ? 'Cambiar peso' : 'Tu peso'}</h2>${campo('kg', 'Peso (kg)', x ? num(x.kg) : pesoHoy() ? num(pesoHoy()) : '', 'decimal')}<label class="campo"><span>Día</span><input type="date" name="f" value="${x?.f || ymd()}" max="${ymd()}"></label><button class="btn">Guardar</button>${x ? `<button type="button" class="btn mal" data-a="borrarPeso" data-v="${x.f}">Borrar</button>` : ''}</form>`);
  },
  borrarPeso(v) { S.pesos = S.pesos.filter((p) => p.f !== v); guardar(); dlg.close(); pinta(); },

  // rutina
  nuevoDia() { abrir(`<form data-f="dia" data-v=""><h2>Día nuevo</h2>${campo('nombre', 'Nombre', '', '', 'maxlength="30" placeholder="Pecho y tríceps"')}${casillaExtra()}<button class="btn">Crear</button></form>`); },
  editarDia(v) { abrir(`<form data-f="dia" data-v="${esc(v)}"><h2>Editar día</h2>${campo('nombre', 'Nombre', dia(v).nombre, '', 'maxlength="30"')}${casillaExtra(dia(v))}<button class="btn">Guardar</button><button type="button" class="btn mal" data-a="borrarDia" data-v="${esc(v)}">Quitar este día</button></form>`); },
  async borrarDia(v) { dlg.close(); if (await pregunta('¿Quitar este día?', 'Los entrenos que ya hiciste se quedan guardados.', 'Quitar')) { S.rutina = S.rutina.filter((d) => d.id !== v); if (!S.rutina.length) ui.sinRutina = true; guardar(); pinta(); } },
  anadirPlan(v) { escoger((id) => { const { alt, ...p } = planDe(id); dia(v).ejs.push({ ...p, ej: id }); guardar(); dlg.close(); pinta(); }); },
  editarPlan(v, b) {
    const i = +b.dataset.i, d = dia(v), p = d.ejs[i];
    abrir(`<form data-f="plan" data-v="${esc(v)}" data-i="${i}"><h2>${esc(ej(p.ej).nombre)}</h2><div class="dos">${campo('series', 'Series', p.series)}${campo('descanso', 'Descanso (segundos)', p.descanso)}${campo('min', 'Repeticiones, mínimo', p.min)}${campo('max', 'Repeticiones, máximo', p.max)}</div>
    <p class="gris peq" style="margin-top:10px">Cuando hagas el máximo en todas las series, te diré que subas.</p><button class="btn">Guardar</button>
    <h3 style="margin-top:22px">Si está ocupada</h3><div class="lista">${(p.alt || []).map((a) => `<button type="button" data-a="quitarAlt" data-v="${esc(v)}" data-i="${i}" data-e="${esc(a)}"><span class="crece">${esc(ej(a).nombre)}</span><span class="gris peq">Quitar</span></button>`).join('')}<button type="button" class="enlace" style="padding-left:16px" data-a="anadirAlt" data-v="${esc(v)}" data-i="${i}">+ Añadir otra opción</button></div>
    <div class="dos"><button type="button" class="btn sec" data-a="mover" data-v="${esc(v)}" data-i="${i}" data-d="-1" ${i ? '' : 'hidden'}>Mover arriba</button><button type="button" class="btn sec" data-a="mover" data-v="${esc(v)}" data-i="${i}" data-d="1" ${i < d.ejs.length - 1 ? '' : 'hidden'}>Mover abajo</button></div>
    <button type="button" class="btn sec" data-a="editarEj" data-v="${esc(p.ej)}">Editar ejercicio</button><button type="button" class="btn mal" data-a="quitarPlan" data-v="${esc(v)}" data-i="${i}">Quitar de este día</button></form>`);
  },
  mover(v, b) { const l = dia(v).ejs, i = +b.dataset.i, j = i + +b.dataset.d; [l[i], l[j]] = [l[j], l[i]]; guardar(); dlg.close(); pinta(); },
  quitarPlan(v, b) { dia(v).ejs.splice(+b.dataset.i, 1); guardar(); dlg.close(); pinta(); },
  anadirAlt(v, b) { const p = dia(v).ejs[+b.dataset.i]; escoger((id) => { if (id !== p.ej) p.alt = [...new Set([...(p.alt || []), id])]; guardar(); dlg.close(); pinta(); }); },
  quitarAlt(v, b) { const p = dia(v).ejs[+b.dataset.i]; p.alt = p.alt.filter((a) => a !== b.dataset.e); guardar(); pinta(); A.editarPlan(v, b); },
  cambiarRutina() { abrir(`<h2>Cambiar de rutina</h2><p class="gris">Tus entrenos y tus pesos se quedan. Los cambios que hayas hecho en la rutina de ahora se pierden.</p><div class="lista">${PLANTILLAS.map((p) => `<button data-a="ponRutina" data-v="${p.id}"><span class="crece">${p.nombre}<br><span class="gris peq">${p.texto}</span></span></button>`).join('')}</div><button class="btn sec" data-a="cerrar">Cancelar</button>`); },
  ponRutina(v) { const p = PLANTILLAS.find((x) => x.id === v), vieja = S.rutina; S.rutina = []; for (const d of p.dias) S.rutina.push(creaDia(d.nombre, structuredClone(d.ejs), d.extra)); S.rutina = M.mezclaRutina(vieja, S.rutina); ui.dia = null; guardar(); dlg.close(); pinta(true); aviso('Rutina cambiada'); },
  editarEj(v) { elegido = null; fichaEj(ej(v)); },
  crearEj(v) { fichaEj({ id: `mio-${uid()}`, nombre: v, grupo: 'Pecho', tipo: 'maquina', inc: 5 }, true); },
  escogido(v) { elegido?.(v); },

  // copia
  async exportar() {
    const nombre = `gimnasio-${ymd()}.json`, fichero = new File([JSON.stringify({ ...S, activa: null, copia: ymd() })], nombre, { type: 'application/json' });
    try {
      if (navigator.canShare?.({ files: [fichero] })) await navigator.share({ files: [fichero] });
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(fichero); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
      S.copia = ymd(); guardar(); pinta(); aviso('Copia guardada');
    } catch (e) { if (e.name !== 'AbortError') aviso('No se ha podido guardar la copia'); }
  },
  importar() {
    const i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json';
    i.onchange = async () => {
      let d; try { d = JSON.parse(await i.files[0].text()); } catch { /* se avisa abajo */ }
      if (d?.v !== 1 || !['sesiones', 'pesos', 'rutina', 'semana'].every((k) => Array.isArray(d[k]))) return aviso('Ese archivo no es una copia de la app');
      if (S.sesiones.length && !(await pregunta('¿Recuperar esta copia?', `Tiene ${plural(d.sesiones.length, 'entreno', 'entrenos')}. Sustituye a los ${S.sesiones.length} que hay ahora en el móvil.`, 'Recuperar'))) return;
      S = { ...structuredClone(VACIO), ...d }; guardar(); A.tab('hoy'); aviso('Copia recuperada');
    };
    i.click();
  },
  async borrarTodo() { if (await pregunta('¿Borrar todo?', 'Se pierden todos tus entrenos y pesos. Haz antes una copia.', 'Borrar todo')) { S = structuredClone(VACIO); ui.sinRutina = false; guardar(); A.tab('hoy'); } },
};

const F = {
  serie(d, f) { const kg = leerNum(d.kg), r = Math.round(leerNum(d.reps) ?? 0), x = actual(); if (kg === null || (kg === 0 && ej(x.ej).tipo !== 'corporal') || !entre(r, 1, 200)) return aviso('Revisa los números'); Object.assign(x.sets[f.dataset.v], { kg, reps: r }); return true; },
  peso(d, f) { const kg = leerNum(d.kg); if (!entre(kg, 25, 350) || !d.f || d.f > ymd()) return aviso('Revisa el peso y el día'); S.pesos = [...S.pesos.filter((p) => p.f !== d.f && p.f !== f.dataset.v), { f: d.f, kg }].sort((a, b) => a.f.localeCompare(b.f)); return true; },
  deporte(d, f) {
    const min = Math.round(leerNum(d.min) ?? 0), id = f.dataset.v || uid();
    if (!d.f || d.f > ymd() || !entre(min, 1, 600)) return aviso('Revisa el día y los minutos');
    S.deportes = [...S.deportes.filter((x) => x.id !== id), { id, f: d.f, tipo: d.tipo, min }].sort((a, b) => a.f.localeCompare(b.f)); aviso('Deporte apuntado'); return true;
  },
  dia(d, f) { const n = d.nombre.trim(); if (!n) return aviso('Ponle un nombre'); if (f.dataset.v) Object.assign(dia(f.dataset.v), { nombre: n, extra: !!d.extra }); else S.rutina.push(creaDia(n, [], d.extra)); return true; },
  plan(d, f) {
    const [s, a, b, t] = ['series', 'min', 'max', 'descanso'].map((k) => Math.round(leerNum(d[k]) ?? 0));
    if (!entre(s, 1, 12) || !entre(a, 1, 100) || !entre(b, 1, 100) || !entre(t, 5, 900)) return aviso('Revisa los números');
    if (a >= b) return aviso('El mínimo tiene que ser menor que el máximo');
    Object.assign(dia(f.dataset.v).ejs[f.dataset.i], { series: s, min: a, max: b, descanso: t }); return true;
  },
  ej(d, f) {
    const inc = leerNum(d.inc), barra = leerNum(d.barra), n = d.nombre.trim(), id = f.dataset.v;
    if (!n || !entre(inc, 0.25, 50) || !entre(barra, 0, 60)) return aviso('Revisa el nombre y los kilos');
    const placas = d.tipo === 'maquina' && ej(id).placas && inc === ej(id).inc; // si cambia el salto, ya no son las placas de serie
    S.ejercicios[id] = { id, nombre: n, grupo: d.grupo, tipo: d.tipo, inc, ...(d.tipo === 'barra' ? { barra } : {}), ...(placas ? { placas } : {}) };
    if (f.dataset.nuevo && elegido) { elegido(id); return false; }
    return true;
  },
};

document.addEventListener('click', (e) => { const b = e.target.closest('[data-a]'); if (b) A[b.dataset.a]?.(b.dataset.v, b); });
document.addEventListener('submit', (e) => { e.preventDefault(); const f = e.target; if (F[f.dataset.f]?.(Object.fromEntries(new FormData(f)), f)) { guardar(); dlg.close(); pinta(); } });
document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.id === 'busca') pintaBusca(t.value);
  if (t.dataset.cur) { const n = leerNum(t.value), x = actual(); x.cur[t.dataset.cur] = t.dataset.cur === 'reps' && n !== null ? Math.round(n) : n; guardar(); if (t.dataset.cur === 'kg') ponDiscos(); }
});
document.addEventListener('focusin', (e) => { if (e.target.dataset?.cur) e.target.select(); });
document.addEventListener('change', (e) => {
  const t = e.target, c = t.dataset.p;
  if (t.dataset.fecha) { const s = S.sesiones.find((x) => x.id === t.dataset.fecha); if (t.value && t.value <= ymd()) { s.f = t.value; guardar(); aviso('Fecha cambiada'); } else t.value = s.f; return; }
  if (!c) return;
  const n = leerNum(t.value), vacio = t.value.trim() === '';
  if (c === 'kg') { if (entre(n, 25, 350)) S.pesos = [...S.pesos.filter((p) => p.f !== ymd()), { f: ymd(), kg: n }]; else if (!vacio) return aviso('Revisa el peso'); }
  else if (c === 'cm') { const cm = n && n < 3 ? Math.round(n * 100) : n; if (!vacio && !entre(cm, 100, 250)) return aviso('Pon la altura en centímetros'); S.perfil.cm = vacio ? null : cm; }
  else if (c === 'nacido') { if (!vacio && !entre(n, 1920, new Date().getFullYear() - 10)) return aviso('Revisa el año'); S.perfil.nacido = vacio ? null : n; }
  else S.perfil[c] = t.value;
  guardar();
  if (ui.tab === 'cuerpo') setTimeout(() => { if (!document.activeElement?.dataset?.p) pinta(); }, 0);
});

if (S.activa && S.activa.f === ymd()) A.seguir(); else pinta();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => {});
