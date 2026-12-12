
import { Link } from 'react-router-dom';

import { ROUTES } from '../../routes';

import pipetteIcon from './Color_picker.svg';
import './PipetteButton.css';

export function PipetteButton() {
  return (
    <Link
      to={ROUTES.games}
      className="pipette-button"
      aria-label="Какой оттенок видите вы?"
    >
      <span className="pipette-button__circle">
        <img
          className="pipette-button__icon"
          src={pipetteIcon}
          alt=""
          aria-hidden="true"
        />
      </span>

      <span className="pipette-button__text">
        Какой оттенок видите вы?
      </span>
    </Link>
  );
}
