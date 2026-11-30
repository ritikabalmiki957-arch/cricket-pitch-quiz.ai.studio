export interface CricketQuestion {
  id: number;
  topic: string;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export const CRICKET_QUESTIONS: CricketQuestion[] = [
  {
    id: 1,
    topic: 'Match Rules',
    question: 'How many legal deliveries make up one standard over in cricket?',
    options: ['4 balls', '6 balls', '8 balls', '10 balls'],
    correctIndex: 1,
    explanation:
      'A standard over consists of 6 legal balls bowled consecutively by the same bowler from one end of the pitch.',
  },
  {
    id: 2,
    topic: 'World Cup History',
    question: "Which country won the first-ever Men's Cricket World Cup in 1975?",
    options: ['Australia', 'England', 'West Indies', 'India'],
    correctIndex: 2,
    explanation:
      "Captained by Clive Lloyd, the West Indies beat Australia by 17 runs in the inaugural 1975 final at Lord's.",
  },
  {
    id: 3,
    topic: 'The Pitch',
    question: 'What is the standard length of a cricket pitch between the two sets of stumps?',
    options: ['18 yards', '20 yards', '22 yards', '24 yards'],
    correctIndex: 2,
    explanation:
      'A regulation cricket pitch measures exactly 22 yards (20.12 meters) from stump to stump, equal to one chain.',
  },
  {
    id: 4,
    topic: 'Dismissals',
    question: 'In cricket, what does the dismissal abbreviation "LBW" stand for?',
    options: [
      'Left Behind Wicket',
      'Leg Before Wicket',
      'Line Beyond Wicket',
      'Low Ball Wicket',
    ],
    correctIndex: 1,
    explanation:
      'A batter is out Leg Before Wicket when the ball hits their body—usually the pad—in line to strike the stumps.',
  },
  {
    id: 5,
    topic: 'Iconic Records',
    question: 'Who was the first cricketer in history to score 100 international centuries?',
    options: ['Ricky Ponting', 'Brian Lara', 'Sachin Tendulkar', 'Jacques Kallis'],
    correctIndex: 2,
    explanation:
      'Sachin Tendulkar reached 100 international centuries (51 in Tests and 49 in ODIs) against Bangladesh in 2012.',
  },
  {
    id: 6,
    topic: 'Bowling Feats',
    question: 'What is a "hat-trick" in cricket?',
    options: [
      'Hitting three sixes in a row',
      'Taking three wickets on three consecutive balls',
      'Taking three catches in a single innings',
      'Bowling three maiden overs in a match',
    ],
    correctIndex: 1,
    explanation:
      'A bowler completes a hat-trick by dismissing three batters on three consecutive legal deliveries.',
  },
  {
    id: 7,
    topic: 'Famous Venues',
    question: 'Which historic stadium is widely known as the "Home of Cricket"?',
    options: [
      'Melbourne Cricket Ground',
      'Eden Gardens',
      "Lord's Cricket Ground",
      'The Oval',
    ],
    correctIndex: 2,
    explanation:
      "Located in London, Lord's has been the home of the Marylebone Cricket Club (MCC) since 1814.",
  },
  {
    id: 8,
    topic: 'Formats',
    question: 'How many overs does each team face in a standard One Day International (ODI) innings?',
    options: ['20 overs', '40 overs', '50 overs', '60 overs'],
    correctIndex: 2,
    explanation:
      'Standard One Day Internationals allow a maximum of 50 overs per side, compared to 20 overs per side in T20 cricket.',
  },
  {
    id: 9,
    topic: 'Terminology',
    question: 'What is the cricket term for a batter being dismissed without scoring a single run?',
    options: ['Maiden', 'Duck', 'Yorker', 'Bye'],
    correctIndex: 1,
    explanation:
      'Being dismissed for zero runs is called a duck, shortened from "duck\'s egg" because of its 0 shape.',
  },
  {
    id: 10,
    topic: 'Equipment',
    question: 'What are the two small wooden pieces resting across the top of the three stumps called?',
    options: ['Creases', 'Bails', 'Popping pegs', 'Seams'],
    correctIndex: 1,
    explanation:
      'Two bails rest in grooves atop the three stumps; dislodging at least one bail completely is needed to break the wicket.',
  },
];
