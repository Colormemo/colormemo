import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { MAX_DIFFICULTY, type Difficulty } from '@colormemo/shared';

import { ROUTES } from '../../routes';
import './GameFrame.css';

const levels = Array.from({ length: MAX_DIFFICULTY }, (_, index) => (index + 1) as Difficulty);

interface Props {
  title: string;
  intro: boolean;
  children: ReactNode;
}

export function GameFrame({ title, intro, children }: Props) {
  return (
    <section className={intro ? 'game-frame game-frame--intro' : 'game-frame'}>
      <header className="game-frame__head">
        <h1>{title}</h1>
        <Link to={ROUTES.games} aria-label="В каталог игр">
          {intro ? <span className="game-frame__chevron" aria-hidden="true" /> : '×'}
        </Link>
      </header>
      {children}
    </section>
  );
}

interface GameLevelsProps {
  difficulty: Difficulty;
  setDifficulty: (level: Difficulty) => void;
}

export function GameLevels({ difficulty, setDifficulty }: GameLevelsProps) {
  return (
    <div className="levels" role="group" aria-label="Уровень сложности">
      {levels.map((level) => (
        <button
          key={level}
          type="button"
          className={level === difficulty ? 'levels__item levels__item--on' : 'levels__item'}
          aria-pressed={level === difficulty}
          onClick={() => setDifficulty(level)}
        >
          {level === 1 ? 'обычный' : level === 2 ? 'сложный' : level}
        </button>
      ))}
    </div>
  );
}
