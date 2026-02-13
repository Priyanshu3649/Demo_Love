
import { Memory, QuizQuestion } from './types';

export const MEMORIES: Memory[] = [
  { id: '1', title: 'Late night calls', emoji: '☎️', text: "Those hours where sleep didn't matter, but your voice did." },
  { id: '2', title: 'Nok-jhok', emoji: '😤❤️', text: "The sweet fights that only brought us closer." },
  { id: '3', title: 'Missing you days', emoji: '🌙', text: "Counting seconds until I could see that smile again." },
  { id: '4', title: 'Your smile', emoji: '😊', text: "The actual reason I write code and live life." },
  { id: '5', title: 'Your gussa', emoji: '😤', text: "Even when you're angry, you're the cutest person alive." },
  { id: '6', title: 'My overthinking', emoji: '🧠', text: "Thank you for being the calm to my storm." }
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    question: "Who says I love you more?",
    options: ["Anushka", "Me (Pikachu)"]
  },
  {
    question: "Who gets more angry?",
    options: ["Anushka", "Me (Pikachu)"]
  },
  {
    question: "Who is more cute?",
    options: ["Anushka", "Me (Pikachu)"]
  }
];

export const TIME_SLOTS = [
  { label: 'College', color: '#BDE0FE', hours: 6 },
  { label: 'Gym', color: '#A2D2FF', hours: 2 },
  { label: 'Internship', color: '#FFC8DD', hours: 4 },
  { label: 'Freelancing', color: '#FFAFCC', hours: 4 },
  { label: 'Time for You ❤️', color: '#C8A2C8', hours: 8 },
];
