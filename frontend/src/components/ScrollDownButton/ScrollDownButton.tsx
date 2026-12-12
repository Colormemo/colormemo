
import arrowIcon from './ArrowDown.svg';
import './ScrollDownButton.css';

interface ScrollDownButtonProps {
  targetId: string;
  label: string;
}

export function ScrollDownButton({ targetId, label }: ScrollDownButtonProps) {
  const handleClick = () => {
    const target = document.getElementById(targetId);

    if (!target) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    target.scrollIntoView({
      behavior: reducedMotion ? 'instant' : 'smooth',
      block: 'start',
    });
  };

  return (
    <button
      type="button"
      className="scroll-down-button"
      onClick={handleClick}
      aria-label={label}
    >
      <img
        className="scroll-down-button__icon"
        src={arrowIcon}
        alt=""
        aria-hidden="true"
      />
    </button>
  );
}
