# PENDIENTE: quitar la decoración navideña (después del 6 de enero de 2027)

> **Nota para Claude:** si hoy es **7 de enero de 2027 o después** y este archivo
> todavía existe, avisá al usuario al empezar la sesión y ofrecé hacer esta
> limpieza. Al terminar, borrá este archivo y la línea que lo menciona en `CLAUDE.md`.

La decoración navideña (rama `Navidad`) se apaga sola por fecha, pero el código
sigue en el proyecto. Hay que quitarlo para volver a la normalidad.

## Qué QUITAR

1. **Borrar** la carpeta `components/navidad/` completa
   (`NavidadDecor.tsx`, `LucesColgantes.tsx`, `LucesScroll.tsx`).
2. **Borrar** `lib/navidad.ts`.
3. **`app/layout.tsx`**:
   - quitar `import { NAVIDAD_SCRIPT } from '@/lib/navidad';`
   - quitar `<script dangerouslySetInnerHTML={{ __html: NAVIDAD_SCRIPT }} />`
   - quitar `suppressHydrationWarning` del `<html>` y su comentario.
4. **`components/SiteChrome.tsx`**: quitar el import de `NavidadDecor` y dejar
   `SiteHeader` como antes: `return isAdmin ? null : <Navbar />;`
5. **`components/Hero.tsx`**: quitar el import de `Nieve`/`useNavidad`, la línea
   `const navidad = useNavidad();` y `{navidad && <Nieve enPortada />}`.
6. **`app/globals.css`**: borrar el bloque que empieza en el comentario
   `NAVIDAD — decoración temporal` (cerca del final) **hasta el final del
   archivo**. Incluye cinta, nieve, gorro del logo, `.xmas-luces` y las luces
   de la barra de scroll (`html.navidad::-webkit-scrollbar…`, `--xl-*`) y la
   guirnalda de luces bajo el menú en celular (`.xmas-scroll-luces`).

## Qué CONSERVAR (cambio permanente)

- **Barra de scroll verde siempre**, en la sección `/* Scrollbar */` al inicio de
  `app/globals.css` (no está dentro del bloque NAVIDAD):
  - `::-webkit-scrollbar-thumb` con `background: var(--green)`
  - `::-webkit-scrollbar-thumb:hover` con `background: var(--green-bright)`
  - el `@supports not selector(::-webkit-scrollbar)` con `scrollbar-color` para Firefox.
  - la barra verde de celular: `components/ScrollbarMovil.tsx`, su
    `<ScrollbarMovil />` en `app/layout.tsx` y los estilos `.scroll-movil`
    (con el ocultado de la barra nativa) en esa misma sección `/* Scrollbar */`.
    No depende de nada navideño: queda igual, pegada al borde derecho.
- Las mejoras de documentación en `CLAUDE.md` (comandos, rutas, delivery, deployment).

## Cómo verificar

- `npx tsc --noEmit` sin errores y `npm run build` correcto.
- `grep -ri "navidad\|xmas" app components lib` no debe devolver nada.
- En el navegador: sin cinta, sin nieve, sin gorro en el logo, y la barra de
  scroll verde lisa (sin focos).
