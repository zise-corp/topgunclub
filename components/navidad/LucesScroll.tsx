'use client';
import { useEffect, useRef, useState } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// Guirnalda de luces colgando de la línea inferior del menú, solo en
// celulares/tablets (CSS `.xmas-scroll-luces`). Los teléfonos no dejan
// personalizar su barra de scroll, así que la guirnalda hace de indicador:
// los focos se encienden uno a uno, de izquierda a derecha, a medida que se baja.
// No se muestra sobre la portada del inicio (.hero) ni mientras el menú no
// tiene su línea (arriba del todo); aparece con un fundido al pasar.
// Los focos encendidos parpadean con las mismas variables --xl-* que la barra
// de escritorio (las alterna NavidadDecor).
// ─────────────────────────────────────────────────────────────────────────────

/** Ancho de cada tramo de cable con su foco, en px. */
const TRAMO = 34;
const ALTO = 24;
const COLORES = ['c1', 'c2', 'c3', 'c4'] as const;

export default function LucesScroll() {
  const ref = useRef<HTMLDivElement>(null);
  const [cantidad, setCantidad] = useState(0);

  // Cuántos focos entran a lo ancho de la pantalla.
  useEffect(() => {
    const medir = () => setCantidad(Math.ceil(window.innerWidth / TRAMO));
    medir();
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !cantidad) return;
    let frame = 0;

    const actualizar = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progreso = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;

      // Focos encendidos: proporcional a lo recorrido (todos al llegar al final).
      const encendidos = Math.ceil(progreso * cantidad);
      el.querySelectorAll('.xl-foco').forEach((foco, i) => {
        foco.classList.toggle('on', i < encendidos);
      });

      // Se buscan en cada cálculo porque cambian al navegar entre páginas y
      // al cerrar la cinta (el menú sube).
      const nav = document.querySelector('.nav');
      const hero = document.querySelector('.hero');
      if (nav) el.style.setProperty('--xl-top', `${nav.getBoundingClientRect().bottom}px`);
      const enHero = !!hero && hero.getBoundingClientRect().bottom > 0;
      const sinLinea = !nav?.classList.contains('scrolled');
      el.classList.toggle('oculta', max <= 0 || enHero || sinLinea);
    };
    const pedir = () => { if (!frame) frame = requestAnimationFrame(actualizar); };

    actualizar();
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    // El alto de la página cambia al cargar imágenes o abrir secciones.
    const ro = new ResizeObserver(pedir);
    ro.observe(document.body);
    // El menú cambia de clase (`scrolled`) y de posición (cinta cerrada).
    const nav = document.querySelector('.nav');
    const mo = new MutationObserver(pedir);
    if (nav) mo.observe(nav, { attributes: true, attributeFilter: ['class', 'style'] });

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', pedir);
      window.removeEventListener('resize', pedir);
      ro.disconnect();
      mo.disconnect();
    };
  }, [cantidad]);

  const ancho = cantidad * TRAMO;

  return (
    <div ref={ref} className="xmas-scroll-luces oculta" aria-hidden="true">
      <svg width={ancho} height={ALTO} viewBox={`0 0 ${ancho} ${ALTO}`}>
        <defs>
          <filter id="xl-difuso" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="2.6" />
          </filter>
        </defs>
        {Array.from({ length: cantidad }, (_, i) => {
          const x = i * TRAMO;
          const cx = x + TRAMO / 2;
          // los focos cuelgan alternando un poco la inclinación, como en una guirnalda real
          const giro = i % 2 ? 9 : -9;
          return (
            <g key={i} className={`xl-foco ${COLORES[i % 4]}`}>
              {/* tramo de cable que cae un poco entre dos puntos de la línea */}
              <path className="xl-cable" d={`M${x} 1 Q${cx} 8 ${x + TRAMO} 1`} />
              <g transform={`rotate(${giro} ${cx} 5.5)`}>
                <ellipse className="xl-halo" cx={cx} cy={14} rx={6.5} ry={8} filter="url(#xl-difuso)" />
                {/* casquillo */}
                <rect className="xl-casquillo" x={cx - 2.3} y={4.5} width={4.6} height={4.4} rx={1} />
                {/* foco: forma de gota/llama, más ancho abajo */}
                <path
                  className="xl-bulbo"
                  d={`M${cx - 2.2} 8.6
                      C${cx - 4.6} 11 ${cx - 4.4} 16.5 ${cx} 20.5
                      C${cx + 4.4} 16.5 ${cx + 4.6} 11 ${cx + 2.2} 8.6 Z`}
                />
                {/* reflejo */}
                <ellipse className="xl-reflejo" cx={cx - 1.3} cy={12.6} rx={0.8} ry={2} />
              </g>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
