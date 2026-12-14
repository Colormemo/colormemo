/**
 * Каркас игрового экрана: всё, что одинаково у любой игры.
 *
 * Здесь живут счётчик раундов, обратный отсчёт показа, разбор раунда,
 * итоги серии и обработка ошибок. Конкретная игра приносит только три
 * куска разметки: чем показываем задание, чем на него отвечают и как
 * выглядит сравнение «было / выбрали».
 *
 * Разделение именно такое, потому что при добавлении третьей игры
 * («Воспроизведи последовательность» из плана-максимум) переписывать
 * цикл не придётся — достаточно принести свои три куска.
 */

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { GAME_TITLES, type GameResult, type GameTask, type GameType } from '@colormemo/shared';

import { useAuth } from '../../auth/AuthContext';
import { ROUTES } from '../../routes';
import { GamePreview } from './GamePreview';
import type { AnswerPayload, GameSession } from './useGameSession';

interface Props {
  session: GameSession;
  gameType: GameType;
  /** Короткое объяснение правил, видно до начала серии. */
  rules: string;
  answerHint: string;
  renderStimulus: (task: GameTask) => ReactNode;
  renderAnswerForm: (task: GameTask, answer: (payload: AnswerPayload) => void) => ReactNode;
  renderComparison: (result: GameResult) => ReactNode;
}

export function GameScreen({
  session,
  gameType,
  rules,
  answerHint,
  renderStimulus,
  renderAnswerForm,
  renderComparison,
}: Props) {
  const { user } = useAuth();
  const { phase, task, lastResult } = session;

  const inRound = phase === 'showing' || phase === 'answering' || phase === 'result';

  return (
    <>
      {inRound && <span className="game-pill">Счёт: {session.totalScore}</span>}

      {session.error && <p className="notice notice--error">{session.error}</p>}

      {phase === 'idle' && (
        <div className="play__intro">
          <p className="play__rules">{rules}</p>
          <GamePreview gameType={gameType} instruction />
          <p className="play__meta">
            {session.totalRounds} заданий подряд, в конце — средняя точность за серию.
            {!user && ' Результаты сохраняются только у вошедших в аккаунт.'}
          </p>
          <button type="button" className="button" onClick={session.start}>
            Начать
          </button>
        </div>
      )}

      {phase === 'showing' && task && (
        <div className="game-panel">
          <span className="game-pill game-round">
            Раунд {session.round} из {session.totalRounds}
          </span>
          {renderStimulus(task)}
          <Countdown msLeft={session.msLeft} totalMs={task.showTimeMs} />
        </div>
      )}

      {phase === 'answering' && task && (
        <div className="game-panel">
          <span className="game-pill game-round">
            Раунд {session.round} из {session.totalRounds}
          </span>
          <p className="play__hint">{answerHint}</p>
          {renderAnswerForm(task, session.answer)}
        </div>
      )}

      {phase === 'result' && lastResult && (
        <div className="game-panel">
          <span className="game-pill game-round">
            Раунд {session.round} из {session.totalRounds}
          </span>
          <div className="verdict">
            <span className="verdict__value">{lastResult.accuracy}%</span>
            <span className="verdict__label">
              точность · {lastResult.score} очков
              {lastResult.isRecord && ' · личный рекорд'}
            </span>
          </div>

          {renderComparison(lastResult)}

          <button type="button" className="button" onClick={session.next}>
            {session.round >= session.totalRounds ? 'Итоги' : 'Раунд ' + (session.round + 1)}
          </button>
        </div>
      )}

      {phase === 'finished' && (
        <div className="game-panel">
          <Summary session={session} />
        </div>
      )}
    </>
  );
}

/** Обратный отсчёт показа: полоса плюс цифры. */
function Countdown({ msLeft, totalMs }: { msLeft: number; totalMs: number }) {
  const left = totalMs === 0 ? 0 : Math.max(0, Math.min(1, msLeft / totalMs));

  return (
    <div className="countdown">
      <div className="countdown__track">
        <div className="countdown__bar" style={{ transform: `scaleX(${left})` }} />
      </div>
      <span className="countdown__value">{(msLeft / 1000).toFixed(1)} с</span>
    </div>
  );
}

/** Итоги серии. */
function Summary({ session }: { session: GameSession }) {
  const { user } = useAuth();
  const { results } = session;

  return (
    <div className="summary">
      <h2 className="summary__title">Серия пройдена</h2>

      <div className="summary__totals">
        <div>
          <span className="summary__value">{session.averageAccuracy}%</span>
          <span className="summary__label">средняя точность</span>
        </div>
        <div>
          <span className="summary__value">{session.totalScore}</span>
          <span className="summary__label">очков за серию</span>
        </div>
      </div>

      <ol className="rounds">
        {results.map((result, index) => (
          <li key={result.attemptId} className="rounds__item">
            <span className="rounds__number">{index + 1}</span>
            <span className="rounds__bar">
              <span className="rounds__fill" style={{ width: `${result.accuracy}%` }} />
            </span>
            <span className="rounds__accuracy">{result.accuracy}%</span>
          </li>
        ))}
      </ol>

      <div className="summary__actions">
        <Link to={ROUTES.games} className="button button--quiet">
          К списку игр
        </Link>
        <button type="button" className="button" onClick={session.start}>
          Пройти ещё раз
        </button>
      </div>

      {user ? (
        <p className="play__meta">
          Результат сохранён. Он виден в <Link to={ROUTES.stats}>статистике</Link> и в{' '}
          <Link to={ROUTES.profile}>профиле</Link>.
        </p>
      ) : (
        <p className="play__meta">
          Чтобы результаты сохранялись и копилась статистика,{' '}
          <Link to={ROUTES.register}>заведите аккаунт</Link>.
        </p>
      )}
    </div>
  );
}

/** Подпись игры — пригодится экранам, которые не хотят дублировать названия. */
export function gameTitle(task: GameTask): string {
  return GAME_TITLES[task.gameType];
}
