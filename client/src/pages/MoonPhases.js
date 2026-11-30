import React from 'react';
import SkyGenerator from '../components/SkyGenerator';
import MoonResult from '../components/MoonResult';
import { localDate, moonPhaseImage, today } from '../utils/astronomy';
import { nextPhase } from '../utils/moon';
import moonIcon from '../images/moonphase-icon.svg';

// Each date is worked out on click, so a page left open doesn't go stale.
const DATES = [
  ['Tonight', today],
  ['Next full moon', () => localDate(nextPhase(0.5, Date.now()))],
  ['Next new moon', () => localDate(nextPhase(0, Date.now()))],
];

const MoonPhases = () => (
  <SkyGenerator
    title="Moon Phases"
    intro="See the moon on any night, with rise and set times for your city."
    buttonLabel="Show the moon"
    emptyIcon={moonIcon}
    emptyText="Pick a place and your moon will rise here."
    imageAlt="Moon phase for the chosen place and date"
    generate={moonPhaseImage}
    result={MoonResult}
    dateShortcuts={DATES}
  />
);

export default MoonPhases;
