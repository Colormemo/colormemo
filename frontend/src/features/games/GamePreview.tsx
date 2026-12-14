import { useEffect, useRef } from 'react';
import type { GameType } from '@colormemo/shared';

import choice from './animations/color-choice.json';
import recall from './animations/color-recall.json';
import sequence from './animations/color-sequence.json';
import './GamePreview.css';

const previews = {
  COLOR_CHOICE: {
    animation: choice,
    description: 'Запомните образец и выберите этот цвет среди вариантов.',
  },
  COLOR_RECALL: {
    animation: recall,
    description: 'Запомните цвет, подберите оттенок на палитре и сравните с образцом.',
  },
  COLOR_SEQUENCE: {
    animation: sequence,
    description: 'Запомните порядок цветов, затем поменяйте карточки местами.',
  },
} satisfies Record<GameType, { animation: object; description: string }>;

export function GamePreview({
  gameType,
  instruction = false,
}: {
  gameType: GameType;
  instruction?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { animation, description } = previews[gameType];

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let disposed = false;
    let cleanup: (() => void) | undefined;

    void import('lottie-web/build/player/lottie_light')
      .then(({ default: lottie }) => {
        if (disposed) return;
        const player = lottie.loadAnimation({
          container,
          renderer: 'svg',
          loop: true,
          autoplay: false,
          animationData: structuredClone(animation),
        });
        let visible = false;

        function syncPlayback() {
          if (motion.matches) {
            player.goToAndStop(125, true);
          } else if (visible) {
            player.play();
          } else {
            player.pause();
          }
        }

        const observer = new IntersectionObserver(([entry]) => {
          visible = entry.isIntersecting;
          syncPlayback();
        });
        observer.observe(container);
        motion.addEventListener('change', syncPlayback);
        player.addEventListener('DOMLoaded', syncPlayback);

        cleanup = () => {
          observer.disconnect();
          motion.removeEventListener('change', syncPlayback);
          player.destroy();
        };
      })
      .catch(() => {
        // The surrounding instructions and links remain usable if the player fails to load.
      });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, [animation]);

  return (
    <div
      ref={containerRef}
      className={
        instruction ? 'game-preview game-preview--instruction' : 'game-preview card__thumb'
      }
      role={instruction ? 'img' : undefined}
      aria-label={instruction ? description : undefined}
      aria-hidden={instruction ? undefined : true}
    />
  );
}
