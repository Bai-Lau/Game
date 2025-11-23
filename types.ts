
export enum GameState {
  MENU = 'MENU',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}

export enum Difficulty {
  EASY = 'Easy',
  MEDIUM = 'Medium',
  HARD = 'Hard',
}

export interface TriviaQuestion {
  questionText: string;
  options: string[];
  correctAnswerIndex: number;
  funFact: string;
  difficulty: string;
  category: string;
  visualPrompt: string; // Description for generating an image
  hint: string; // A subtle clue
}

export interface PlayerStats {
  score: number;
  highScore: number;
  streak: number;
  questionsAnswered: number;
}

export interface SavedGameState {
  category: string;
  difficulty: Difficulty;
  score: number;
  questionNumber: number;
  streak: number;
  timestamp: number;
  previousQuestions: string[];
  skipUsed: boolean;
}
