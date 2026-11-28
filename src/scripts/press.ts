// Hover "press" effect: a stack of receding, colored copies of the wordmark
// fans out toward a vanishing point opposite the pointer.
const REFLECTION_SCALE = 0.87;
const BASE_OPACITY = 0.26;
const OPACITY_FALLOFF = 0.88;

type Copy = { el: SVGSVGElement; scale: number; opacity: number };
type Request = { clientX: number; clientY: number; stationary: boolean };

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));

export function initPress() {
  const root = document.querySelector<HTMLElement>('.press-hero');
  const word = root?.querySelector<HTMLElement>('.press-word');
  const bed = root?.querySelector<HTMLElement>('.press-bed');
  const glyphs = root?.querySelector<SVGSVGElement>('.press-glyphs');
  if (!root || !word || !bed || !glyphs) return;

  const copies: Copy[] = [...word.querySelectorAll<SVGSVGElement>('.press-reflection')].map((el) => {
    const depth = Number(el.dataset.depth);
    return {
      el,
      scale: REFLECTION_SCALE ** depth,
      opacity: BASE_OPACITY * OPACITY_FALLOFF ** (depth - 1),
    };
  });

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const hoverPointer = matchMedia('(hover: hover) and (pointer: fine)');
  const viewBoxWidth = glyphs.viewBox.baseVal.width;

  let frame = 0;
  let settleTimer = 0;
  let pending: Request | null = null;
  let active = false;

  const retract = () => {
    for (const { el } of copies) {
      el.style.transform = 'translate(0px,0px) scale(1)';
      el.style.opacity = '0';
    }
  };

  const stop = () => {
    cancelAnimationFrame(frame);
    clearTimeout(settleTimer);
    frame = settleTimer = 0;
    pending = null;
    retract();
    active = false;
  };

  const draw = () => {
    frame = 0;
    const request = pending;
    pending = null;
    if (!request || !active) return;
    const { clientX, clientY, stationary } = request;
    const rect = word.getBoundingClientRect();
    const bedRect = bed.getBoundingClientRect();
    // One em of the wordmark in CSS pixels (outlines were drawn at 1000 units/em).
    const em = (rect.width / viewBoxWidth) * 1000;
    // Offset the stack toward the free space opposite the pointer, with a small
    // resting bias so a centered hover stays legible.
    const x = clamp(((clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    const y = clamp(((clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    const centerX = rect.left - bedRect.left + rect.width / 2;
    const centerY = rect.top - bedRect.top + rect.height / 2;
    const vanishX = clamp(centerX + em * (0.3 - x * 1.35), 20, bed.clientWidth - 20);
    const vanishY = clamp(centerY + em * (-0.35 - y * 1.15), 20, bed.clientHeight - 20);

    copies.forEach(({ el, scale, opacity }, index) => {
      if (stationary) {
        // Keyboard and reduced-motion input get a brief, stationary ink tint.
        el.style.transform = 'translate(0px,0px) scale(1)';
        el.style.opacity = index === 0 ? '.3' : '0';
      } else {
        const depth = 1 - scale;
        el.style.transform = `translate(${(vanishX - centerX) * depth}px,${(vanishY - centerY) * depth}px) scale(${scale})`;
        el.style.opacity = String(opacity);
      }
    });
  };

  const extend = (clientX: number, clientY: number, stationary = false) => {
    clearTimeout(settleTimer);
    settleTimer = 0;
    active = true;
    pending = { clientX, clientY, stationary };
    if (!frame) frame = requestAnimationFrame(draw);
  };

  root.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse' || !hoverPointer.matches || event.buttons) return;
    if (!word.contains(event.target as Node)) {
      stop();
      return;
    }
    // With reduced motion, show feedback once per entry, not on every movement.
    if (reducedMotion.matches) {
      if (active) return;
      extend(event.clientX, event.clientY, true);
      settleTimer = window.setTimeout(retract, 160);
    } else {
      extend(event.clientX, event.clientY);
    }
  });
  root.addEventListener('pointerleave', stop);
  root.addEventListener('pointercancel', stop);

  // Keyboard focus gets a brief stationary tint; touch leaves the mark still.
  word.addEventListener('focus', () => {
    if (!word.matches(':focus-visible')) return;
    const rect = word.getBoundingClientRect();
    extend(rect.left + rect.width / 2, rect.top + rect.height / 2, true);
    settleTimer = window.setTimeout(stop, 160);
  });

  window.addEventListener('resize', stop);
  window.addEventListener('blur', stop);
  reducedMotion.addEventListener('change', stop);
  hoverPointer.addEventListener('change', stop);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
  });
}
