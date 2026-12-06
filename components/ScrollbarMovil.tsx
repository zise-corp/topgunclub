'use client';
import { useEffect, useRef } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// Barra de scroll verde para celulares y tablets (permanente, todo el año).
// Los teléfonos no dejan pintar su barra nativa, así que se oculta (ver
// "Scrollbar" en globals.css) y se dibuja esta en su lugar. Es solo un
// indicador: no recibe toques, el scroll sigue siendo el nativo.
// En computadora no se muestra (ahí la barra nativa ya es verde).
// ─────────────────────────────────────────────────────────────────────────────

const MIN_ALTO = 40;

export default function ScrollbarMovil() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;

    const actualizar = () => {
      frame = 0;
      const vista = window.innerHeight;
      const total = document.documentElement.scrollHeight;
      const max = total - vista;
      el.classList.toggle('sin-scroll', max <= 0);
      if (max <= 0) return;
      const alto = Math.max(MIN_ALTO, (vista / total) * vista);
      const avance = Math.min(1, Math.max(0, window.scrollY / max));
      el.style.height = `${alto}px`;
      el.style.transform = `translateY(${avance * (vista - alto)}px)`;
    };
    const pedir = () => { if (!frame) frame = requestAnimationFrame(actualizar); };

    actualizar();
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    // El alto de la página cambia al cargar imágenes o abrir secciones.
    const ro = new ResizeObserver(pedir);
    ro.observe(document.body);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', pedir);
      window.removeEventListener('resize', pedir);
      ro.disconnect();
    };
  }, []);

  return <div ref={ref} className="scroll-movil" aria-hidden="true" />;
}
