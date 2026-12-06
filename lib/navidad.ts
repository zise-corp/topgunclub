// ─────────────────────────────────────────────────────────────────────────────
// Temporada navideña: decoración temporal de la interfaz.
// Se activa sola del 1 de diciembre al 6 de enero (Reyes), con hora de Bolivia,
// y se apaga sola después. Para quitarla del todo: borrar este archivo,
// components/navidad/, el <script> de app/layout.tsx y el bloque
// "NAVIDAD" al final de globals.css.
// ─────────────────────────────────────────────────────────────────────────────

/** Bolivia no tiene horario de verano: siempre UTC-4. */
const BOLIVIA_OFFSET_MS = -4 * 60 * 60 * 1000;

/** Categoría de la tienda a la que lleva la cinta. Si el admin le cambia el slug, actualizar acá. */
export const REGALOS_HREF = '/tienda?cat=productos-accesorios-regalos';

export const CINTA_KEY = 'tgc_navidad_cinta_cerrada';
export const NIEVE_KEY = 'tgc_navidad_nieve_off';

function fechaBolivia(now: Date) {
  const d = new Date(now.getTime() + BOLIVIA_OFFSET_MS);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth(), day: d.getUTCDate() };
}

export function navidadActiva(now = new Date()): boolean {
  const { month, day } = fechaBolivia(now);
  return month === 11 || (month === 0 && day <= 6);
}

/** Año de la temporada (dic. 2026 y ene. 2027 → 2026): la cinta cerrada vuelve el año siguiente. */
export function temporada(now = new Date()): string {
  const { year, month } = fechaBolivia(now);
  return String(month === 0 ? year - 1 : year);
}

/**
 * Script inline para el <head>: aplica las clases antes del primer pintado,
 * así el espacio de la cinta queda reservado desde el inicio (sin saltos).
 * Repite la lógica de arriba en JS plano: si se cambian las fechas, cambiar ambas.
 */
export const NAVIDAD_SCRIPT = `(function(){try{
if(location.pathname.indexOf('/admin')===0)return;
var d=new Date(Date.now()${BOLIVIA_OFFSET_MS}),m=d.getUTCMonth(),n=d.getUTCDate();
if(!(m===11||(m===0&&n<=6)))return;
var t=String(m===0?d.getUTCFullYear()-1:d.getUTCFullYear());
var c=document.documentElement.classList;c.add('navidad');
if(localStorage.getItem('${CINTA_KEY}')!==t)c.add('navidad-cinta');
}catch(e){}})();`;
