
import { useState } from 'react';
import { shuffle, type Hex } from '@colormemo/shared';

interface SequenceCardsProps {
  sequence: readonly Hex[];
  onAnswer: (sequence: Hex[]) => void;
}

interface ColorCard {
  id: number;
  color: Hex;
}

/**
 * Перемешивает карточки так, чтобы начальный порядок
 * не совпадал с правильной последовательностью.
 */
function createCards(sequence: readonly Hex[]): ColorCard[] {
  const original = sequence.map((color, index) => ({
    id: index,
    color,
  }));

  const mixed = shuffle(original);

  const sameOrder = mixed.every(
    (card, index) => card.color === original[index].color,
  );

  if (sameOrder && mixed.length > 1) {
    const differentIndex = mixed.findIndex(
      (card) => card.color !== mixed[0].color,
    );

    if (differentIndex > 0) {
      [mixed[0], mixed[differentIndex]] = [
        mixed[differentIndex],
        mixed[0],
      ];
    }
  }

  return mixed;
}

export function SequenceCards({
  sequence,
  onAnswer,
}: SequenceCardsProps) {
  const [cards, setCards] = useState<ColorCard[]>(
    () => createCards(sequence),
  );

  const [draggedIndex, setDraggedIndex] =
    useState<number | null>(null);

  const [selectedIndex, setSelectedIndex] =
    useState<number | null>(null);

  function swapCards(from: number, to: number) {
    if (from === to) return;

    setCards((previous) => {
      const next = [...previous];

      [next[from], next[to]] = [
        next[to],
        next[from],
      ];

      return next;
    });
  }

  function selectCard(index: number) {
    if (selectedIndex === null) {
      setSelectedIndex(index);
      return;
    }

    swapCards(selectedIndex, index);
    setSelectedIndex(null);
  }

  return (
    <div className="sequence-answer">
      <div
        className="sequence-cards"
        style={{
          gridTemplateColumns: `repeat(${cards.length}, minmax(0, 1fr))`,
        }}
      >
        {cards.map((card, index) => (
          <button
            key={card.id}
            type="button"
            draggable
            className={[
              'sequence-card',
              selectedIndex === index
                ? 'sequence-card--selected'
                : '',
              draggedIndex === index
                ? 'sequence-card--dragging'
                : '',
            ].filter(Boolean).join(' ')}
            aria-label={`Карточка ${index + 1}`}
            aria-pressed={selectedIndex === index}
            onClick={() => selectCard(index)}
            onDragStart={(event) => {
              setSelectedIndex(null);
              setDraggedIndex(index);

              event.dataTransfer.effectAllowed = 'move';
              event.dataTransfer.setData(
                'text/plain',
                String(index),
              );
            }}
            onDragOver={(event) => {
              event.preventDefault();
              event.dataTransfer.dropEffect = 'move';
            }}
            onDrop={(event) => {
              event.preventDefault();

              if (draggedIndex !== null) {
                swapCards(draggedIndex, index);
              }

              setDraggedIndex(null);
              setSelectedIndex(null);
            }}
            onDragEnd={() => {
              setDraggedIndex(null);
            }}
          >
            <span
              className="sequence-card__color"
              style={{ backgroundColor: card.color }}
            />

            <span
              className="sequence-card__handle"
              aria-hidden="true"
            >
              {Array.from({ length: 6 }, (_, dot) => (
                <span key={dot} />
              ))}
            </span>
          </button>
        ))}
      </div>

      <p className="sequence-answer__hint">
        Перетащите карточки или нажмите на две
        карточки, чтобы поменять их местами.
      </p>

      <button
        type="button"
        className="button sequence-button"
        onClick={() => {
          onAnswer(cards.map((card) => card.color));
        }}
      >
        Проверить
      </button>
    </div>
  );
}
