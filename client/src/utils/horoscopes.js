import { DAY_MS, bayAreaTonight, moonAt, moonLongitude } from './moon';

// In zodiac order, so an index is also a position in the sky (30 degrees each).
export const ZODIAC = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo', 'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];

// Indexed by how many signs the moon is ahead of yours. Each entry has two daily variations.
const MAIN = [
  ['The moon is in your own sign, so your feelings sit close to the surface. Others will notice your mood before you name it. Trust your first instinct on small matters, and give the bigger ones a night to settle before you answer.',
    'With the moon in your sign, the spotlight swings your way. People are ready to listen, so ask for what you actually want. A small change to your routine or your look could lift your energy more than you expect.'],
  ['The moon is moving through your area of money and worth. Look at what you spend without thinking, and whether it still brings you anything. Something you already own, or already know how to do, may be more valuable than you assumed.',
    'Comfort and security are on your mind as the moon crosses your area of value. Slow down before you buy or promise anything. The steady choice may look dull today, but you will be glad of it by the end of the week.'],
  ['The moon is lighting up your area of words and ideas. Messages, errands and quick chats fill the day, and one of them matters more than it seems. Ask one more question than usual, and write down the idea that arrives in passing.',
    'Your mind is quick while the moon crosses your area of communication. It is a good time to send the message, make the call or learn something small. Just read it twice before you press send, because tone is easy to miss.'],
  ['The moon is passing through your area of home and roots. You may want fewer plans and familiar company, and that is worth honoring. Clear one corner, cook something simple or call someone who knew you back when. It will steady you.',
    'Home is where your attention belongs while the moon crosses your area of family. An old memory may explain a current feeling. Be gentle with the people you live with, and let one unfinished chore wait until you have rested.'],
  ['The moon is brightening your area of play and creativity. Make something without worrying whether it is good, or say yes to the plan that sounds the most fun. Joy is useful today, and it may solve what effort could not.',
    'Your creative side is awake while the moon crosses your area of pleasure. Show someone what you have been working on, even if it is rough. The praise may surprise you, and the encouragement could carry you for days.'],
  ['The moon is in your area of work and daily habits. Little things add up now, so fix the one that has been nagging at you. Pay attention to how you feel after each task, because your energy is telling you what to change.',
    'Routine is your friend while the moon crosses your area of everyday life. Tidy a list, reset a habit or finish the dull job first. Helping someone will feel good today, as long as you do not take over the whole task.'],
  ['The moon is opposite your sign, in your area of partnership. Someone close is holding up a mirror, and what you see could be helpful. Listen all the way to the end before you reply. Meeting halfway is not the same as giving in.',
    'Other people set the pace while the moon crosses your area of relationships. A second opinion could save you time, so ask for one. If something feels one-sided, say so kindly and early, before it turns into a bigger conversation.'],
  ['The moon is moving through your area of trust and shared things. A conversation you have been putting off may go better than you expect, especially if you open with what you need instead of what went wrong. Let someone else carry part of the load.',
    'You see below the surface while the moon crosses your area of deeper ties. A hunch deserves a second look, but check it before acting on it. Letting go of one old grudge or debt would free up more energy than you think.'],
  ['The moon is in your area of travel and learning. Your world feels a size too small, so stretch it. Take another route, read something unfamiliar or talk to someone who sees things differently. A fresh view will shrink an old problem.',
    'Curiosity leads the way while the moon crosses your area of adventure. Look up from the details and ask where you are heading. A plan that seemed unrealistic last month may only need a first step and a rough date.'],
  ['The moon is high in your area of ambition. People are noticing your work, so let them see the best of it. Take the lead on something you care about, and be clear about what you want to be known for next.',
    'Your goals come into focus while the moon crosses your area of career. Someone with experience may offer a useful shortcut, so stay open to advice. Keep one promise to yourself today, even if nobody else knows you made it.'],
  ['The moon is in your area of friends and community. A group brings out your best, and a casual contact could open a door. Share the idea you have been keeping to yourself, because someone may have the missing piece.',
    'Friendship takes center stage while the moon crosses your area of community. Check in on the person who has gone quiet. A hope for the future feels closer when you say it out loud to someone who believes in you.'],
  ['The moon is in your area of rest and reflection. You do not have to be available to everyone. Take a slower evening, notice what you keep dreaming about and let an answer come to you. Quiet time now pays off when the moon reaches your sign.',
    'Your energy turns inward while the moon crosses your area of solitude. Finish things quietly and keep new plans private for a little longer. What looks like doing nothing may be exactly the pause you need before a fresh start.'],
];

const LOVE = [
  ['Let yourself be seen as you are. It is more attractive than trying.', 'Say what you feel before you explain why you feel it.'],
  ['Small, reliable gestures say more than big promises today.', 'Share a simple comfort, like a good meal or a slow walk.'],
  ['A playful message could start something, or restart it.', 'Ask a question you do not already know the answer to.'],
  ['A quiet night in brings you closer than a busy night out.', 'Tell someone a story from your past that they have never heard.'],
  ['Flirt a little. Lightness is your best quality today.', 'Plan something fun with no purpose except enjoying it together.'],
  ['Notice how they show care. It may not look like yours.', 'Doing one small favor will be remembered longer than you think.'],
  ['Give someone your full attention, and put the phone away.', 'Compromise on the small thing so you can be honest about the big one.'],
  ['Say the small, honest thing. It will land better than a grand gesture.', 'Let someone in a little further than feels comfortable.'],
  ['Try somewhere new together, even if it is only a new street.', 'Someone with a different background could hold your interest.'],
  ['Make time on purpose. Affection needs a place in your schedule.', 'Be proud of the person beside you, and say it where others can hear.'],
  ['Friendship is the foundation today. Start there.', 'A friend may know someone you should meet.'],
  ['Give yourself the kindness you usually save for other people.', 'You do not need the right words. Sitting together is enough.'],
];

const WORK = {
  'New Moon': ['Set one clear intention. The details can come later.', 'Start small. A rough first page counts as a beginning.'],
  'Waxing Crescent': ['Gather what you need, and tell one person your plan.', 'Protect your new idea with a little time each day.'],
  'First Quarter': ['Make the decision you have been circling, then move.', 'Expect some friction. It shows you where to push.'],
  'Waxing Gibbous': ['Refine instead of restarting. You are closer than it seems.', 'Ask for feedback while there is still time to use it.'],
  'Full Moon': ['Share your results. This is the moment to be seen.', 'Step back and look at the whole picture before adding more.'],
  'Waning Gibbous': ['Finish one open task before starting another.', 'Pass on something you learned. Teaching it will sharpen it.'],
  'Last Quarter': ['Drop the task that no longer serves the goal.', 'Review what worked, and be honest about what did not.'],
  'Waning Crescent': ['Tie up loose ends and leave space for what is next.', 'Ease the pace. Rest is part of the work right now.'],
};

const FOCUS = {
  'New Moon': ['Make one quiet wish, and write it down.', 'Begin before you feel ready.'],
  'Waxing Crescent': ['Take one step toward something new.', 'Say yes to the thing that makes you curious.'],
  'First Quarter': ['Choose, and trust yourself.', 'Face the one thing you have been avoiding.'],
  'Waxing Gibbous': ['Be patient. It is almost there.', 'Improve one thing by a little.'],
  'Full Moon': ['Celebrate how far you have come.', 'Step outside and look up for a minute.'],
  'Waning Gibbous': ['Thank someone who helped you.', 'Let go of one thing you no longer need.'],
  'Last Quarter': ['Forgive a small mistake, yours or theirs.', 'Clear some space, on your desk or in your day.'],
  'Waning Crescent': ['Go to bed a little earlier.', 'Let the day be enough as it was.'],
};

// The sky used for today's readings: 9 PM in the Bay Area, like the moon on the home page.
export const tonightsSky = (now = Date.now()) => {
  const time = bayAreaTonight(now);
  return { time, ...moonAt(time), moonSign: ZODIAC[Math.floor(moonLongitude(time) / 30)] };
};

export const dailyReading = (sign, now = Date.now()) => {
  const sky = tonightsSky(now);
  const distance = (ZODIAC.indexOf(sky.moonSign) - ZODIAC.indexOf(sign) + 12) % 12;
  const variation = Math.floor(sky.time / DAY_MS) % 2;
  return {
    ...sky,
    main: MAIN[distance][variation],
    love: LOVE[distance][variation],
    work: WORK[sky.name][variation],
    focus: FOCUS[sky.name][variation],
  };
};
