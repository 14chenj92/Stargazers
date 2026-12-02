import React from 'react';
import SkyGenerator from '../components/SkyGenerator';
import MoonScrubber from '../components/MoonScrubber';
import MoonResult from '../components/MoonResult';
import { localDate, moonPhaseImage, today } from '../utils/astronomy';
import { nextPhase } from '../utils/moon';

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
    imageAlt="Moon phase for the chosen place and date"
    generate={moonPhaseImage}
    result={MoonResult}
    preview={MoonScrubber}
    dateShortcuts={DATES}
  />
);

export default MoonPhases;
