// What Rex scribbles in the margin. Original jokes, never about the student as a person.

export type RexMood = 'calm' | 'proud' | 'shock' | 'focus' | 'sleep';

export const MARGIN: Record<'right' | 'wrong' | 'blind' | 'streak' | 'slow' | 'idle' | 'rest', string[]> = {
  right: [
    'clean. no notes.',
    'the test writers felt that one.',
    'ok scholarship behavior.',
    'small arms, big brain.',
    'you read the question. revolutionary.',
    'elimination round: you won.',
    'that trap was set for someone else.',
    'frame this one.',
  ],
  wrong: [
    'it was bait. beautiful bait.',
    'half right is the SAT’s favorite wrong.',
    'we do not panic. we read line two.',
    'plot twist: they asked for 2x + 1.',
    'good. better here than in March.',
    'the comma did this. blame the comma.',
    'dinosaurs also missed one thing. recover faster.',
    'write it down. it will be back.',
  ],
  blind: [
    'confidence: 100. accuracy: pending.',
    'sure and wrong is the most useful mistake. saved it.',
    'this one goes to the top of review.',
  ],
  streak: [
    'someone call College Board.',
    'this is getting suspicious (affectionate).',
    'the pencil is on fire.',
    'main character arc.',
  ],
  slow: [
    'right answer. now make it faster.',
    'that took a whole geological era. I would know.',
  ],
  idle: [
    'twenty questions beats one perfect plan.',
    'nobody is born knowing semicolons.',
    'open notebook, closed TikTok.',
    '1600 is a lot of small Tuesdays.',
    'I went extinct once. you can handle a diagnostic.',
  ],
  rest: [
    'water. window. two minutes. I will guard the notebook.',
    'your brain saves files while you rest. go.',
  ],
};
