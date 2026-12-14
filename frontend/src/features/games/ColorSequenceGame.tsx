import { Link } from 'react-router-dom';
import { SEQUENCE_LEVELS, type Difficulty, type Hex } from '@colormemo/shared';
import { ROUTES } from '../../routes';
import { GameFrame, GameLevels } from './GameFrame';
import { GamePreview } from './GamePreview';
import { SequenceCards } from './SequenceCards';
import type { GameSession } from './useGameSession';
import './ColorSequenceGame.css';

const titles = {
  idle: 'Повторите последовательность',
  loading: 'Загрузка…',
  showing: 'Запомните последовательность',
  answering: 'Повторите последовательность',
  result: 'Результат',
  finished: 'Итоговый счёт',
};

interface Props {
  session: GameSession;
  difficulty: Difficulty;
  setDifficulty: (level: Difficulty) => void;
}

export function ColorSequenceGame({ session, difficulty, setDifficulty }: Props) {
  const { phase, task, round, lastResult, totalRounds } = session;
  const intro = phase === 'idle';
  const score = session.results.filter((result) => result.accuracy === 100).length;
  return (
    <GameFrame title={titles[phase]} intro={intro}>
      {session.error && <p role="alert">{session.error}</p>}
      {intro ? (
        <>
          <GameLevels difficulty={difficulty} setDifficulty={setDifficulty} />
          <p>
            Появится последовательность из {SEQUENCE_LEVELS[difficulty].length} цветов.
            <br />
            Восстановите её, меняя карточки местами.
          </p>
          <GamePreview gameType="COLOR_SEQUENCE" instruction />
          <small>{totalRounds} раундов. За точный порядок — один балл.</small>
          <button className="button" onClick={session.start}>
            Начать
          </button>
        </>
      ) : phase === 'finished' ? (
        <div className="game-panel">
          <h2>{score >= 3 ? 'Поздравляем!' : 'Попробуйте ещё раз!'}</h2>
          <strong className="sequence-total">
            {score} из {totalRounds}
          </strong>
          <div className="summary__actions">
            <Link className="button button--quiet" to={ROUTES.games}>
              К списку игр
            </Link>
            <button className="button" onClick={session.start}>
              Пройти ещё раз
            </button>
          </div>
        </div>
      ) : (
        phase !== 'loading' &&
        task?.gameType === 'COLOR_SEQUENCE' && (
          <>
            <span className="game-pill">Счёт: {score}</span>
            <div className="game-panel">
              <span
                className={
                  'game-pill game-round ' +
                  (phase === 'result'
                    ? lastResult?.accuracy === 100
                      ? 'sequence-verdict--success'
                      : 'sequence-verdict--error'
                    : '')
                }
              >
                Раунд {round}
                {phase === 'result' && (lastResult?.accuracy === 100 ? ': Верно!' : ': Неверно')}
              </span>
              {phase === 'showing' && (
                <>
                  <SequenceStrip colors={task.sequence} />
                  <progress
                    aria-label="Оставшееся время"
                    max={task.showTimeMs}
                    value={session.msLeft}
                  />
                </>
              )}
              {phase === 'answering' && (
                <SequenceCards
                  key={task.attemptId}
                  sequence={task.sequence}
                  onAnswer={(pickedSequence) => session.answer({ pickedSequence })}
                />
              )}
              {phase === 'result' && lastResult && (
                <>
                  <div className="sequence-comparison">
                    <figure>
                      <figcaption>Исходная последовательность</figcaption>
                      <SequenceStrip colors={task.sequence} />
                    </figure>
                    <figure>
                      <figcaption>Ваша последовательность</figcaption>
                      <SequenceStrip colors={lastResult.given.sequence ?? []} />
                    </figure>
                  </div>
                  <button className="button" onClick={session.next}>
                    {round === totalRounds ? 'Итоги' : 'Раунд ' + (round + 1)}
                  </button>
                </>
              )}
            </div>
          </>
        )
      )}
    </GameFrame>
  );
}
function SequenceStrip({ colors }: { colors: readonly Hex[] }) {
  return (
    <div className="sequence-strip" role="img" aria-label="Последовательность цветов">
      {colors.map((color, index) => (
        <div key={index} className="sequence-strip__color" style={{ backgroundColor: color }} />
      ))}
    </div>
  );
}
