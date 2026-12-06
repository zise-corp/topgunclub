'use client';
import { useEffect, useRef } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// Tira de luces en el borde derecho, solo en celulares/tablets (CSS
// `.xmas-scroll-luces`). Los teléfonos no dejan personalizar su barra de
// scroll, así que esta tira hace de indicador: los focos se encienden de
// arriba hacia abajo a medida que se baja por la página.
// El parpadeo usa las mismas variables --xl-* que la barra de escritorio.
// ─────────────────────────────────────────────────────────────────────────────

export default function LucesScroll() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;

    const actualizar = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.setProperty('--xl-progreso', max > 0 ? String(Math.min(1, window.scrollY / max)) : '0');
      el.classList.toggle('sin-scroll', max <= 0);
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

  return (
    <div ref={ref} className="xmas-scroll-luces" aria-hidden="true">
      <div className="xmas-scroll-luces__on" />
    </div>
  );
}
