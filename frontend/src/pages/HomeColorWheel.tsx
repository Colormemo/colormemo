import { useEffect, useRef, type PointerEvent } from 'react';

const sectorSize = 15;
const sectorCount = 360 / sectorSize;
const rings = [86, 77, 68, 57, 47, 38, 29, 22, 16, 11];

function point(radius: number, angle: number) {
  const radians = (angle * Math.PI) / 180;
  return [100 + radius * Math.cos(radians), 100 + radius * Math.sin(radians)].join(' ');
}

function hueAt(angle: number) {
  return 60 - angle;
}

const slices = rings.flatMap((lightness, ring) => {
  const radius = 100 - ring * 9.3;
  return Array.from({ length: sectorCount }, (_, index) => {
    const start = index * sectorSize;
    const end = start + sectorSize;
    return {
      path: `M 100 100 L ${point(radius, start)} A ${radius} ${radius} 0 0 1 ${point(radius, end)} Z`,
      color: `hsl(${hueAt(start + sectorSize / 2)} 63% ${lightness}%)`,
    };
  });
});

export function HomeColorWheel() {
  const section = useRef<HTMLElement>(null);
  const manualRotation = useRef(0);
  const requestUpdate = useRef<() => void>(() => {});
  const drag = useRef<{ pointerId: number; angle: number } | null>(null);

  useEffect(() => {
    const block = section.current;
    if (!block) return;

    const games = document.getElementById('home-games');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    function update() {
      frame = 0;
      if (!block) return;
      const bounds = block.getBoundingClientRect();
      const viewport = window.innerHeight;
      const entered = Math.max(0, Math.min(1, 1 - bounds.top / viewport));
      const entrance = reducedMotion.matches ? 1 : entered * entered * (3 - 2 * entered);
      const progress = Math.max(0, Math.min(1, -bounds.top / bounds.height));
      const gamesTop = games?.getBoundingClientRect().top ?? bounds.bottom;
      const leaving = Math.max(0, Math.min(1, (viewport - gamesTop) / (viewport * 0.6)));
      const collapse = reducedMotion.matches ? Number(leaving === 1) : leaving ** 2;
      const scrollRotation = reducedMotion.matches ? 0 : (entrance - 1) * 120 + progress * 360;
      const rotation = manualRotation.current + scrollRotation;

      block.style.setProperty(
        '--wheel-scale',
        String((0.42 + entrance * 0.58) * (1 - 0.85 * collapse)),
      );
      block.style.setProperty('--wheel-opacity', String(entrance * (1 - collapse)));
      block.style.setProperty('--wheel-visibility', leaving === 1 ? 'hidden' : 'visible');
      block.style.setProperty('--wheel-rotation', `${rotation}deg`);
      block.style.setProperty('--wheel-hue-start', String(hueAt(-145 - rotation)));
      block.style.setProperty('--wheel-hue-end', String(hueAt(-104 - rotation)));
    }

    function scheduleUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    requestUpdate.current = scheduleUpdate;
    update();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    reducedMotion.addEventListener('change', scheduleUpdate);

    return () => {
      requestUpdate.current = () => {};
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      reducedMotion.removeEventListener('change', scheduleUpdate);
    };
  }, []);

  function rotateBy(degrees: number) {
    manualRotation.current = (manualRotation.current + degrees) % 360;
    requestUpdate.current();
  }

  function pointerAngle(event: PointerEvent<HTMLButtonElement>) {
    const { left, top, width, height } = event.currentTarget.getBoundingClientRect();
    return Math.atan2(event.clientY - top - height / 2, event.clientX - left - width / 2);
  }

  function startDrag(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0 || drag.current) return;
    drag.current = { pointerId: event.pointerId, angle: pointerAngle(event) };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    const angle = pointerAngle(event);
    rotateBy(((angle - drag.current.angle) * 180) / Math.PI);
    drag.current.angle = angle;
  }

  function endDrag(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.pointerId === event.pointerId) drag.current = null;
  }

  return (
    <section className="home-colors" id="home-colors" ref={section}>
      <div className="home-colors__copy">
        <h2 className="home-colors__title">
          <strong>2 млн</strong> <span>оттенков</span>
        </h2>
        <p>способен различать человек*</p>
        <small className="home-colors__source">
          *<a href="https://doi.org/10.1002/col.21980">Color Research &amp; Application, 2016</a>
        </small>
      </div>
      <button
        type="button"
        className="home-colors__wheel"
        aria-label="Повернуть цветовой круг"
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onLostPointerCapture={endDrag}
        onClick={(event) => {
          if (event.detail === 0) rotateBy(sectorSize);
        }}
      >
        <svg viewBox="0 0 200 200" aria-hidden="true">
          {slices.map(({ path, color }) => (
            <path key={path} d={path} fill={color} stroke={color} strokeWidth="0.22" />
          ))}
        </svg>
      </button>
    </section>
  );
}
