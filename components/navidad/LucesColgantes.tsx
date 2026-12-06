'use client';
import { useEffect, useRef } from 'react';

// ─────────────────────────────────────────────────────────────────────────────
// Luces navideñas en las dos esquinas superiores de la portada: en cada
// esquina, UN solo cable cruzado, sujeto al borde de arriba y al borde del
// costado, que cuelga en curva por su peso.
//
// Animación "como de verdad": el cable se mece apenas (como con una brisa), los
// focos cuelgan del cable y se balancean con un pequeño retraso, y la luz hace
// un fundido lento por grupos de colores, como los controladores de luces
// navideñas. Se pausa si la portada no se ve o la pestaña está oculta, y queda
// quieta para quien pidió menos movimiento. La esquina derecha es la misma
// figura espejada por CSS, con otro ritmo para que no se vean idénticas.
// ─────────────────────────────────────────────────────────────────────────────

type P = [number, number];

// viewBox 0 0 300 160: el cable va del borde superior (300,0) al borde del costado (0,70)
const A: P = [300, 0];
const B: P = [0, 70];
const C: P = [140, 200]; // punto de control: cuánto cuelga el cable
const N_FOCOS = 13;
const COLORES = ['#ff4d4d', '#ffc861', '#4fd17a', '#fff1c9'];

function punto(c: P, t: number): P {
  const u = 1 - t;
  return [
    u * u * A[0] + 2 * u * t * c[0] + t * t * B[0],
    u * u * A[1] + 2 * u * t * c[1] + t * t * B[1],
  ];
}

const camino = (c: P) => `M${A[0]} ${A[1]} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${B[0]} ${B[1]}`;
const posFoco = (c: P, i: number) => punto(c, (i + 1) / (N_FOCOS + 1));

function Esquina({ lado, fase }: { lado: 'izq' | 'der'; fase: number }) {
  const svgRef = useRef<SVGSVGElement>(null);
  const cableRef = useRef<SVGPathElement>(null);
  const focosRef = useRef<(SVGGElement | null)[]>([]);
  const lucesRef = useRef<(SVGGElement | null)[]>([]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let raf = 0;
    let visible = true;
    const t0 = performance.now();

    const frame = (now: number) => {
      const t = (now - t0) / 1000 + fase;
      // brisa: dos ondas lentas superpuestas para que no se vea mecánico
      const mece = Math.sin(t * 0.8) * 0.7 + Math.sin(t * 1.9 + 1.3) * 0.3;
      const c: P = [C[0] + mece * 9, C[1] + Math.sin(t * 0.8 + 0.9) * 5];
      cableRef.current?.setAttribute('d', camino(c));

      for (let i = 0; i < N_FOCOS; i++) {
        const [x, y] = posFoco(c, i);
        // cada foco se balancea con un poco de retraso respecto del cable
        const giro = Math.sin(t * 0.8 - 0.6 - i * 0.08) * 6;
        focosRef.current[i]?.setAttribute(
          'transform',
          `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro.toFixed(2)})`,
        );
        // fundido lento por grupos de color (como un controlador real)
        const brillo = 0.55 + 0.45 * Math.max(0, Math.sin(t * 1.1 + (i % 4) * 1.57));
        lucesRef.current[i]?.setAttribute('opacity', brillo.toFixed(2));
      }
      raf = requestAnimationFrame(frame);
    };

    const reanudar = () => {
      cancelAnimationFrame(raf);
      if (visible && !document.hidden) raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; reanudar(); });
    io.observe(svg);
    document.addEventListener('visibilitychange', reanudar);
    reanudar();

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener('visibilitychange', reanudar);
    };
  }, [fase]);

  return (
    <svg
      ref={svgRef}
      className={`xmas-luces xmas-luces--${lado}`}
      viewBox="0 0 300 160"
      aria-hidden="true"
      focusable="false"
    >
      <path ref={cableRef} d={camino(C)} fill="none" stroke="rgba(210, 220, 214, .35)" strokeWidth="1.6" />
      {Array.from({ length: N_FOCOS }, (_, i) => {
        const [x, y] = posFoco(C, i);
        const color = COLORES[i % COLORES.length];
        return (
          <g key={i} ref={(el) => { focosRef.current[i] = el; }} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
            <rect x="-2" y="-1" width="4" height="4.5" rx="1" fill="#2a2e2c" />
            <g ref={(el) => { lucesRef.current[i] = el; }} style={{ color }}>
              <circle cx="0" cy="8" r="11" fill="currentColor" opacity=".2" />
              <ellipse cx="0" cy="8" rx="3.4" ry="4.6" fill="currentColor" />
              <ellipse cx="-1.1" cy="6.4" rx=".9" ry="1.5" fill="#fff" opacity=".55" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export default function LucesColgantes() {
  return (
    <>
      <Esquina lado="izq" fase={0} />
      <Esquina lado="der" fase={2.7} />
    </>
  );
}
