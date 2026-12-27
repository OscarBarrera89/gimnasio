// El «entrenador»: solo cuentas, sin pantalla. Se prueba con `node --test`.

const r2 = (n) => Math.round(n * 100) / 100;
export const num = (n, dec = 2) => Number(n).toLocaleString('es-ES', { maximumFractionDigits: dec, useGrouping: 'always' });

// ---------- fechas (texto AAAA-MM-DD, hora local) ----------
export const ymd = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const dia0 = (f) => { const [a, m, d] = f.split('-').map(Number); return Date.UTC(a, m - 1, d) / 864e5; };
export const diasEntre = (a, b) => dia0(b) - dia0(a);
export const sumaDias = (f, n) => new Date((dia0(f) + n) * 864e5).toISOString().slice(0, 10);
export const lunes = (f) => sumaDias(f, -((new Date(dia0(f) * 864e5).getUTCDay() + 6) % 7));

// ---------- fuerza ----------
// 1RM estimado (Epley): lo que podrías levantar una sola vez.
export const rm1 = (kg, reps) => (reps < 1 || kg <= 0 ? 0 : reps === 1 ? kg : kg * (1 + Math.min(reps, 15) / 30));

export const volumen = (sets, ej) => sets.reduce((s, x) => s + x.kg * x.reps, 0) * (ej?.tipo === 'mancuerna' || ej?.tipo === 'discos' ? 2 : 1);

export function discos(kg, barra = 20) {
  let resto = r2((kg - barra) / 2);
  const lado = [];
  if (resto < 0) return { lado, resto };
  for (const p of [25, 20, 15, 10, 5, 2.5, 1.25]) while (resto >= p) { lado.push(p); resto = r2(resto - p); }
  return { lado, resto };
}

// Todas las veces que se hizo un ejercicio, de la más nueva a la más antigua.
export function historial(sesiones, ejId) {
  return sesiones
    .flatMap((s) => s.ejs.filter((x) => x.ej === ejId && x.sets.length).map((x) => ({ f: s.f, ini: s.ini, sets: x.sets, sens: x.sens, sesion: s.id })))
    .sort((a, b) => b.f.localeCompare(a.f) || (b.ini || 0) - (a.ini || 0));
}

function leer(vez, plan) {
  const top = Math.max(...vez.sets.map((s) => s.kg));
  const altas = vez.sets.filter((s) => s.kg === top);
  const ultimaAlta = vez.sets.findLastIndex((s) => s.kg === top);
  const cedio = ultimaAlta < vez.sets.length - 1; // tuvo que quitar peso para acabar
  const media = altas.reduce((t, s) => t + s.reps, 0) / altas.length;
  return {
    top, altas, cedio,
    completo: vez.sets.length >= plan.series,
    total: altas.reduce((t, s) => t + s.reps, 0),
    logrado: vez.sets.length >= plan.series && !cedio && altas.every((s) => s.reps >= plan.max),
    fallo: media < plan.min,
  };
}

// Sube o baja n saltos. En las de placas cae siempre en un número de la etiqueta (41, 43, 45...).
export function salta(ej, kg, n) {
  const inc = ej.inc || 2.5;
  return Math.max(0, ej.placas ? Math.round((Math.round(kg / inc) + n) * inc) : r2(kg + n * inc));
}
// Baja cerca de un 10 %, siempre en saltos que existan en tu gimnasio.
const bajar = (ej, kg) => salta(ej, kg, -Math.max(1, Math.round((kg * 0.1) / (ej.inc || 2.5))));

/**
 * Doble progresión: primero llegas al máximo de repeticiones en todas las
 * series; entonces sube el peso y vuelves al mínimo.
 * Devuelve { accion, kg, reps[], motivo }.
 */
export function recomendar(ej, plan, veces, hoy = ymd()) {
  const inc = ej.inc || 2.5;
  const todas = (n) => Array(plan.series).fill(n);
  const corporal = ej.tipo === 'corporal';
  if (!veces.length) {
    return {
      accion: 'empezar', kg: null, reps: todas(corporal ? plan.min : plan.max),
      motivo: corporal
        ? `Primera vez. Haz las que puedas sin llegar al límite. Lastre 0 = solo tu cuerpo.`
        : `Primera vez. Elige un peso con el que hagas ${plan.max} y te sobren 1 o 2.`,
    };
  }
  const u = leer(veces[0], plan);
  const parado = diasEntre(veces[0].f, hoy);

  if (parado >= 21 && u.top > 0) {
    return { accion: 'bajar', kg: bajar(ej, u.top), reps: todas(plan.min), motivo: `Llevas ${parado} días sin hacerlo. Vuelve con algo menos y en dos sesiones lo recuperas.` };
  }
  if (u.logrado) {
    const doble = veces[0].sens === 'facil' && inc * 2 <= u.top * 0.1;
    const kg = salta(ej, u.top, doble ? 2 : 1);
    if (corporal && u.top === 0) return { accion: 'subir', kg, reps: todas(plan.min), motivo: `Ya haces ${plan.max} en todas con tu peso. Añade ${num(inc)} kg de lastre.` };
    return { accion: 'subir', kg, reps: todas(plan.min), motivo: `Hiciste ${plan.max} o más en todas las series${doble ? ' y te resultó fácil: sube el doble' : ''}. Toca subir.` };
  }

  const p = veces[1] && leer(veces[1], plan);
  const p2 = veces[2] && leer(veces[2], plan);
  if (u.fallo && p?.fallo && p.top <= u.top && u.top > 0) {
    return { accion: 'bajar', kg: bajar(ej, u.top), reps: todas(plan.max), motivo: `Dos veces seguidas sin llegar a ${plan.min}. Baja un poco, coge ritmo y vuelve a subir.` };
  }
  if (u.fallo) {
    return { accion: 'mantener', kg: u.top, reps: todas(plan.min), motivo: `Te quedaste por debajo de ${plan.min}. Repite el peso; un mal día lo tiene cualquiera.` };
  }
  if (p && p2 && u.top > 0 && u.completo && u.top === p.top && p.top === p2.top && u.total <= p2.total && p.total <= p2.total) {
    return { accion: 'bajar', kg: bajar(ej, u.top), reps: todas(plan.max), motivo: `Tres sesiones clavado en ${num(u.top)} kg. Baja un poco una semana para romper el atasco.` };
  }

  // Mismo peso: repetir lo de la última vez con una repetición más en la serie más floja.
  const reps = todas(plan.min).map((m, i) => Math.min(plan.max, Math.max(m, u.altas[i]?.reps ?? m)));
  const floja = reps.lastIndexOf(Math.min(...reps));
  reps[floja] = Math.min(plan.max, reps[floja] + 1);
  const peso = corporal && u.top === 0 ? 'Mismo ejercicio' : 'Mismo peso';
  const motivo = !u.completo ? `${peso}. La última vez te faltaron series.`
    : u.cedio ? `Aguanta ${num(u.top)} kg hasta la última serie. Cuando llegues a ${plan.max} en todas, subes.`
      : `${peso}, una repetición más. Cuando llegues a ${plan.max} en todas, subes.`;
  return { accion: 'mantener', kg: u.top, reps, motivo };
}

// ---------- récords ----------
export function records(veces, ej) {
  let peso = null, rm = null, reps = null;
  for (const v of [...veces].reverse()) for (const s of v.sets) {
    if (s.kg > 0 && (!peso || s.kg > peso.v)) peso = { v: s.kg, reps: s.reps, f: v.f };
    const x = ej.tipo === 'corporal' ? 0 : rm1(s.kg, s.reps);
    if (x > 0 && (!rm || x > rm.v + 0.01)) rm = { v: x, kg: s.kg, reps: s.reps, f: v.f };
    if (!reps || s.reps > reps.v) reps = { v: s.reps, kg: s.kg, f: v.f };
  }
  return { peso, rm, reps };
}

// Qué récords bate una sesión frente a todo lo anterior.
export function recordsDeSesion(sesion, anteriores, ejercicios) {
  const out = [];
  for (const x of sesion.ejs) {
    const ej = ejercicios[x.ej];
    const antes = historial(anteriores, x.ej);
    if (!ej || !x.sets.length || !antes.length) continue;
    const a = records(antes, ej), b = records([{ f: sesion.f, sets: x.sets }], ej);
    if (b.peso && b.peso.v > (a.peso?.v ?? 0)) out.push({ ej: x.ej, tipo: 'peso', v: b.peso.v });
    else if (b.rm && b.rm.v > (a.rm?.v ?? 0) + 0.01) out.push({ ej: x.ej, tipo: 'rm', v: b.rm.v });
    else if (ej.tipo === 'corporal' && !b.peso && b.reps.v > a.reps.v) out.push({ ej: x.ej, tipo: 'reps', v: b.reps.v });
  }
  return out;
}

// ---------- constancia ----------
const diasPorSemana = (sesiones) => {
  const m = new Map();
  for (const s of sesiones) { const l = lunes(s.f); m.set(l, (m.get(l) || new Set()).add(s.f)); }
  return m;
};
export const diasEstaSemana = (sesiones, hoy = ymd()) => diasPorSemana(sesiones).get(lunes(hoy))?.size ?? 0;

// Semanas seguidas cumpliendo. La semana en curso suma si ya cumple, y si no, no rompe.
export function racha(sesiones, meta, hoy = ymd()) {
  const m = diasPorSemana(sesiones);
  let l = lunes(hoy), n = 0;
  if ((m.get(l)?.size ?? 0) >= meta) n++;
  for (l = sumaDias(l, -7); (m.get(l)?.size ?? 0) >= meta; l = sumaDias(l, -7)) n++;
  return n;
}

export function seriesPorGrupo(sesiones, ejercicios, hoy = ymd()) {
  const l = lunes(hoy), out = {};
  for (const s of sesiones) if (lunes(s.f) === l) for (const x of s.ejs) {
    const g = ejercicios[x.ej]?.grupo;
    if (g && x.sets.length) out[g] = (out[g] || 0) + x.sets.length;
  }
  return out;
}

// Día de rutina que toca: el siguiente al último que hiciste. Los días extra no
// cuentan: ni tocan nunca solos ni mueven la rueda.
export function siguienteDia(todos, sesiones) {
  if (!todos.length) return null;
  const fijos = todos.filter((d) => !d.extra), rutina = fijos.length ? fijos : todos;
  const orden = [...sesiones].sort((a, b) => b.f.localeCompare(a.f) || (b.ini || 0) - (a.ini || 0));
  for (const s of orden) {
    const i = rutina.findIndex((d) => d.id === s.dia);
    if (i >= 0) return rutina[(i + 1) % rutina.length];
  }
  return rutina[0];
}

// ---------- máquina ocupada ----------
// Cambia el ejercicio i por otro. Si ese otro iba más tarde y sigue sin empezar, se intercambian los turnos.
// nuevo(plan) monta el hueco. No toca nada si ya hay series apuntadas.
export function cambiaMaquina(ejs, i, id, nuevo) {
  const x = ejs[i];
  if (!x || x.sets.length || x.ej === id) return false;
  const otros = (h, sale, entra) => [...new Set([sale, ...(h.alt || [])])].filter((a) => a !== entra);
  const j = ejs.findIndex((y, k) => k > i && y.ej === id && !y.sets.length);
  if (j >= 0) ejs[j] = nuevo(planDeHueco(ejs[j], x.ej, otros(ejs[j], id, x.ej)));
  ejs[i] = nuevo(planDeHueco(x, id, otros(x, x.ej, id)));
  return true;
}
const planDeHueco = ({ series, min, max, descanso }, ej, alt) => ({ ej, series, min, max, descanso, alt });

// Cambia de rutina. Un día que se llame igual conserva su identidad, para no perder por dónde ibas.
export function mezclaRutina(vieja, nueva) {
  return nueva.map((d) => { const v = vieja.find((x) => x.nombre === d.nombre); return v ? { ...d, id: v.id, color: v.color } : d; });
}

// ---------- cuerpo ----------
export const imc = (kg, cm) => kg / (cm / 100) ** 2;

export function calorias({ kg, cm, edad, sexo, dias, objetivo }) {
  const basal = 10 * kg + 6.25 * cm - 5 * edad + (sexo === 'mujer' ? -161 : 5); // Mifflin-St Jeor
  const factor = dias <= 0 ? 1.2 : dias <= 3 ? 1.375 : dias <= 5 ? 1.55 : 1.725;
  const mantener = basal * factor;
  const meta = mantener * (objetivo === 'volumen' ? 1.1 : objetivo === 'definir' ? 0.85 : 1);
  const diez = (n) => Math.round(n / 10) * 10;
  return { basal: diez(basal), mantener: diez(mantener), meta: diez(meta), proteina: [Math.round(kg * 1.6), Math.round(kg * 2.2)] };
}

// kg por semana en los últimos 28 días (recta que mejor encaja). null si hay pocos datos.
export function tendencia(pesos, hoy = ymd()) {
  const p = pesos.filter((x) => { const n = diasEntre(x.f, hoy); return n >= 0 && n <= 28; }).map((x) => [-diasEntre(x.f, hoy), x.kg]);
  if (p.length < 3) return null;
  const xs = p.map((q) => q[0]);
  if (Math.max(...xs) - Math.min(...xs) < 10) return null;
  const mx = xs.reduce((a, b) => a + b) / p.length, my = p.reduce((a, q) => a + q[1], 0) / p.length;
  const den = p.reduce((a, q) => a + (q[0] - mx) ** 2, 0);
  return (p.reduce((a, q) => a + (q[0] - mx) * (q[1] - my), 0) / den) * 7;
}

export function consejoPeso(kgSemana, kg, objetivo) {
  const pct = (kgSemana / kg) * 100;
  if (objetivo === 'volumen') {
    if (pct < 0.1) return 'Para ganar músculo te falta comer algo más: prueba con 150-200 kcal extra al día.';
    if (pct > 0.5) return 'Subes rápido, y parte será grasa. Quita unas 150-200 kcal al día.';
    return 'Buen ritmo para ganar músculo. Sigue así.';
  }
  if (objetivo === 'definir') {
    if (pct > -0.2) return 'Casi no bajas. Quita unas 150-200 kcal al día o anda más.';
    if (pct < -1) return 'Bajas demasiado rápido y puedes perder músculo. Come algo más.';
    return 'Buen ritmo para perder grasa sin perder fuerza.';
  }
  return Math.abs(pct) <= 0.2 ? 'Te mantienes estable, que es lo que buscas.' : pct > 0 ? 'Estás subiendo poco a poco.' : 'Estás bajando poco a poco.';
}
