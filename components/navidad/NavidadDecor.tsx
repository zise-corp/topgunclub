'use client';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { CINTA_KEY, NIEVE_KEY, REGALOS_HREF, navidadActiva, temporada } from '@/lib/navidad';

// ─────────────────────────────────────────────────────────────────────────────
// Decoración navideña del sitio público: cinta superior (con enlace a Regalos),
// nieve ligera y su botón para apagarla. El gorro del logo y los acentos de
// color son puro CSS colgado de la clase `navidad` de <html> (ver el bloque
// NAVIDAD en globals.css). Fuera de temporada no pinta nada.
//
// La nieve va DETRÁS del contenido, como parte del fondo: un canvas fijo con
// z-index negativo para todo el sitio, y otro dentro de la portada (entre la
// foto y los textos), porque ahí la foto taparía al canvas de fondo.
// ─────────────────────────────────────────────────────────────────────────────

export function useNavidad() {
  const [activa, setActiva] = useState(false);
  useEffect(() => { setActiva(navidadActiva()); }, []);
  return activa;
}

// Estado compartido "nieve encendida": lo decide NavidadDecor y lo leen todos
// los canvas de nieve (el de fondo y el de la portada).
let nieveEncendida = false;
const suscriptores = new Set<() => void>();
function setNieveEncendida(valor: boolean) {
  nieveEncendida = valor;
  suscriptores.forEach((fn) => fn());
}
function useNieveEncendida() {
  return useSyncExternalStore(
    (fn) => { suscriptores.add(fn); return () => { suscriptores.delete(fn); }; },
    () => nieveEncendida,
    () => false,
  );
}

export default function NavidadDecor() {
  const [activa, setActiva] = useState(false);
  const [cinta, setCinta] = useState(false);
  const nieve = useNieveEncendida();
  const [nievePosible, setNievePosible] = useState(false);

  useEffect(() => {
    if (!navidadActiva()) return;
    const root = document.documentElement;
    let cintaVisible = true;
    let nieveOn = true;
    try {
      cintaVisible = localStorage.getItem(CINTA_KEY) !== temporada();
      nieveOn = localStorage.getItem(NIEVE_KEY) !== '1';
    } catch { /* modo privado: se muestra todo */ }

    // Sin nieve para quien pidió menos movimiento o en equipos muy modestos.
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const debil = (navigator.hardwareConcurrency ?? 4) <= 2;

    root.classList.add('navidad');
    root.classList.toggle('navidad-cinta', cintaVisible);
    setActiva(true);
    setCinta(cintaVisible);
    setNievePosible(!reduce && !debil);
    setNieveEncendida(!reduce && !debil && nieveOn);

    // Luces de la barra de scroll: Chrome no anima los pseudo-elementos
    // ::-webkit-scrollbar con CSS, así que el parpadeo se hace alternando una
    // clase en <html> (ver "Barra de scroll" en el bloque NAVIDAD de globals.css).
    const parpadeo = reduce
      ? undefined
      : setInterval(() => root.classList.toggle('navidad-luz-b'), 800);

    // Al salir hacia /admin (que no usa esta cabecera) se limpia todo.
    return () => {
      if (parpadeo) clearInterval(parpadeo);
      root.classList.remove('navidad', 'navidad-cinta', 'navidad-luz-b');
      setNieveEncendida(false);
    };
  }, []);

  if (!activa) return null;

  const cerrarCinta = () => {
    setCinta(false);
    document.documentElement.classList.remove('navidad-cinta');
    try { localStorage.setItem(CINTA_KEY, temporada()); } catch { /* sin persistencia */ }
  };

  const alternarNieve = () => {
    try { localStorage.setItem(NIEVE_KEY, nieve ? '1' : '0'); } catch { /* sin persistencia */ }
    setNieveEncendida(!nieve);
  };

  return (
    <>
      {cinta && (
        <div className="xmas-cinta" role="region" aria-label="Felices fiestas">
          <p>
            <span aria-hidden="true">🎄</span>
            <span className="xmas-cinta__largo">Felices fiestas · Regalá una experiencia de tiro</span>
            <span className="xmas-cinta__corto">Felices fiestas</span>
            <Link href={REGALOS_HREF} className="xmas-cinta__link">Ver regalos →</Link>
          </p>
          <button type="button" className="xmas-cinta__cerrar" onClick={cerrarCinta} aria-label="Cerrar aviso navideño">
            ×
          </button>
        </div>
      )}

      {nievePosible && (
        <>
          <Nieve />
          <button
            type="button"
            className={'xmas-nieve-toggle' + (nieve ? '' : ' off')}
            onClick={alternarNieve}
            aria-label={nieve ? 'Desactivar nieve' : 'Activar nieve'}
            title={nieve ? 'Desactivar nieve' : 'Activar nieve'}
          >
            ❄
          </button>
        </>
      )}
    </>
  );
}

// ── Nieve: canvas liviano, pocos copos, se pausa cuando no se ve ────────────
interface Copo { x: number; y: number; r: number; vy: number; vx: number; o: number; fase: number }

/**
 * Sin props: fondo fijo de todo el sitio (detrás del contenido).
 * `enPortada`: ocupa su contenedor (la portada) y va entre la foto y los textos.
 */
export function Nieve({ enPortada = false }: { enPortada?: boolean }) {
  const encendida = useNieveEncendida();
  if (!encendida) return null;
  return <CanvasNieve enPortada={enPortada} />;
}

function CanvasNieve({ enPortada }: { enPortada: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    const contenedor = canvas?.parentElement;
    if (!canvas || !ctx || !contenedor) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let last = performance.now();
    let copos: Copo[] = [];
    let enPantalla = true;

    const nuevo = (y?: number): Copo => ({
      x: Math.random() * w,
      y: y ?? Math.random() * h,
      r: 0.8 + Math.random() * 2.2,
      vy: 0.3 + Math.random() * 0.7,
      vx: (Math.random() - 0.5) * 0.3,
      o: 0.18 + Math.random() * 0.4,
      fase: Math.random() * Math.PI * 2,
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nuevoW = enPortada ? contenedor.clientWidth : window.innerWidth;
      const nuevoH = enPortada ? contenedor.clientHeight : window.innerHeight;
      const anchoCambio = nuevoW !== w;
      w = nuevoW;
      h = nuevoH;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // En celulares la barra del navegador cambia solo el alto al hacer
      // scroll: ahí se conservan los copos para que no "salten".
      if (anchoCambio) {
        const cantidad = Math.round(Math.min(80, w / 18));
        copos = Array.from({ length: cantidad }, () => nuevo());
      }
    };

    const tick = (t: number) => {
      const dt = Math.min(50, t - last) / 16.67;
      last = t;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      for (const c of copos) {
        c.fase += 0.012 * dt;
        c.y += c.vy * dt;
        c.x += (c.vx + Math.sin(c.fase) * 0.3) * dt;
        if (c.y > h + 6) Object.assign(c, nuevo(-6));
        if (c.x > w + 6) c.x = -6;
        else if (c.x < -6) c.x = w + 6;
        ctx.globalAlpha = c.o;
        ctx.beginPath();
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };

    // Anima solo si la pestaña está visible y (en la portada) si se ve en pantalla.
    const reanudar = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && enPantalla) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    resize();
    reanudar();
    document.addEventListener('visibilitychange', reanudar);

    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    if (enPortada) {
      ro = new ResizeObserver(resize);
      ro.observe(contenedor);
      io = new IntersectionObserver(([e]) => { enPantalla = e.isIntersecting; reanudar(); });
      io.observe(contenedor);
    } else {
      window.addEventListener('resize', resize);
    }

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', reanudar);
      window.removeEventListener('resize', resize);
      ro?.disconnect();
      io?.disconnect();
    };
  }, [enPortada]);

  return (
    <canvas
      ref={ref}
      className={'xmas-nieve' + (enPortada ? ' xmas-nieve--portada' : '')}
      aria-hidden="true"
    />
  );
}
