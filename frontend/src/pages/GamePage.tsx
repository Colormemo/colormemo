/**
 * Страница игры: разбирает адрес, держит выбранный уровень сложности
 * и подставляет нужный игровой экран.
 *
 * Сам цикл раундов живёт в useGameSession и одинаков для всех игр,
 * поэтому страница про него почти ничего не знает — только создаёт сессию
 * и отдаёт её экрану игры.
 */

import { useParams } from 'react-router-dom';

import { ColorChoiceGame } from '../features/games/ColorChoiceGame';
import { ColorRecallGame } from '../features/games/ColorRecallGame';
import { ColorSequenceGame } from '../features/games/ColorSequenceGame';
import { findGameBySlug } from '../features/games/catalog';
import { useGameSession } from '../features/games/useGameSession';
import { useDifficulty } from '../features/games/useDifficulty';
import { GameFrame, GameLevels } from '../features/games/GameFrame';
import { NotFoundPage } from './NotFoundPage';

export function GamePage() {
  const { gameSlug } = useParams();
  const game = findGameBySlug(gameSlug);
  const [difficulty, setDifficulty] = useDifficulty();

  // Хуки обязаны вызываться в одном и том же порядке при каждом отрисовывании,
  // поэтому сессию создаём до проверки на «нет такой игры». Для
  // несуществующего адреса берём любой допустимый вид игры: экран
  // всё равно не покажется.
  const session = useGameSession(game?.gameType ?? 'COLOR_RECALL', difficulty);

  if (!game || game.status === 'planned') return <NotFoundPage />;

  if (game.gameType === 'COLOR_SEQUENCE') {
    return (
      <ColorSequenceGame session={session} difficulty={difficulty} setDifficulty={setDifficulty} />
    );
  }

  const titles = {
    idle: game.title,
    loading: 'Загрузка…',
    showing: 'Запомните цвет',
    answering: game.gameType === 'COLOR_CHOICE' ? 'Выберите цвет' : 'Подберите цвет',
    result: 'Результат',
    finished: 'Итоговый счёт',
  };
  const intro = session.phase === 'idle';

  return (
    <GameFrame title={titles[session.phase]} intro={intro}>
      {intro && <GameLevels difficulty={difficulty} setDifficulty={setDifficulty} />}
      {game.gameType === 'COLOR_CHOICE' ? (
        <ColorChoiceGame session={session} />
      ) : (
        <ColorRecallGame session={session} />
      )}
      {session.phase === 'finished' && (
        <GameLevels difficulty={difficulty} setDifficulty={setDifficulty} />
      )}
    </GameFrame>
  );
}
