
import React, { useState, useEffect } from 'react';
import { Globe, Star } from 'lucide-react';
import { MainMenu } from './components/MainMenu';
import { GameScreen } from './components/GameScreen';
import { GameOver } from './components/GameOver';
import { GameState, Difficulty, SavedGameState } from './types';

function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [currentCategory, setCurrentCategory] = useState<string>('Random');
  const [currentDifficulty, setCurrentDifficulty] = useState<Difficulty>(Difficulty.EASY);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  
  // State for resume functionality
  const [savedGame, setSavedGame] = useState<SavedGameState | null>(null);
  const [isResuming, setIsResuming] = useState(false);

  // Splash Screen State
  const [showSplash, setShowSplash] = useState(true);

  // Load high score and check for saved game from local storage
  useEffect(() => {
    const savedHighScore = localStorage.getItem('geoGeniusHighScore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }

    const savedProgress = localStorage.getItem('geoGeniusSavedGame');
    if (savedProgress) {
      try {
        setSavedGame(JSON.parse(savedProgress));
      } catch (e) {
        console.error("Failed to parse saved game", e);
      }
    }

    // Splash screen timer
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500); // 2.5 seconds

    return () => clearTimeout(timer);
  }, []);

  const handleStartGame = (category: string, difficulty: Difficulty) => {
    // Starting a new game clears any old saves
    localStorage.removeItem('geoGeniusSavedGame');
    setSavedGame(null);
    
    setCurrentCategory(category);
    setCurrentDifficulty(difficulty);
    setScore(0);
    setIsResuming(false);
    setGameState(GameState.PLAYING);
  };

  const handleResumeGame = () => {
    if (savedGame) {
      setCurrentCategory(savedGame.category);
      setCurrentDifficulty(savedGame.difficulty);
      setScore(savedGame.score);
      setIsResuming(true);
      setGameState(GameState.PLAYING);
    }
  };

  const handleSaveProgress = (questionNum: number, streak: number, previousQuestions: string[], skipUsed: boolean) => {
    const saveState: SavedGameState = {
      category: currentCategory,
      difficulty: currentDifficulty,
      score: score, // Use current score from App state
      questionNumber: questionNum,
      streak: streak,
      timestamp: Date.now(),
      previousQuestions: previousQuestions,
      skipUsed: skipUsed
    };
    
    localStorage.setItem('geoGeniusSavedGame', JSON.stringify(saveState));
    setSavedGame(saveState);
  };

  const handleGameOver = (finalScore: number) => {
    if (finalScore > highScore) {
      setHighScore(finalScore);
      localStorage.setItem('geoGeniusHighScore', finalScore.toString());
    }
    // Clear saved game on completion
    localStorage.removeItem('geoGeniusSavedGame');
    setSavedGame(null);

    setScore(finalScore);
    setGameState(GameState.GAME_OVER);
  };

  const handleGoHome = () => {
    setGameState(GameState.MENU);
  };

  const handleRestart = () => {
    localStorage.removeItem('geoGeniusSavedGame');
    setSavedGame(null);
    setScore(0);
    setIsResuming(false);
    setGameState(GameState.PLAYING);
  };

  if (showSplash) {
    return (
      <div className="fixed inset-0 z-50 bg-indigo-600 flex flex-col items-center justify-center text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white rounded-full mix-blend-overlay filter blur-3xl animate-pulse"></div>
          <div className="absolute bottom-10 right-10 w-48 h-48 bg-purple-400 rounded-full mix-blend-overlay filter blur-3xl animate-pulse delay-700"></div>
        </div>
        
        <div className="relative z-10 flex flex-col items-center animate-zoom-in">
          <div className="bg-white p-6 rounded-3xl shadow-2xl mb-6 flex items-center justify-center relative">
             <div className="absolute inset-0 bg-white rounded-3xl blur-md opacity-50 animate-pulse"></div>
             <Globe size={80} className="text-indigo-600 relative z-10" />
             <div className="absolute -top-3 -right-3">
               <Star size={40} className="text-yellow-400 fill-yellow-400 animate-spin-slow drop-shadow-md" />
             </div>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-2 drop-shadow-md">
            Geo<span className="text-indigo-200">Genius</span>
          </h1>
          <div className="text-2xl font-medium text-indigo-100 tracking-widest uppercase opacity-90">
            Quest
          </div>
        </div>

        <div className="absolute bottom-10 text-indigo-300 text-sm font-medium animate-pulse">
          Loading your adventure...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-indigo-50 via-white to-blue-50 flex flex-col animate-fade-in">
      {/* Decorative background elements */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
        <div className="absolute top-[-10%] right-[-5%] w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute bottom-[-10%] left-[-5%] w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <main className="flex-grow z-10 flex flex-col items-center justify-center p-4 md:p-8">
        {gameState === GameState.MENU && (
          <MainMenu 
            onStart={handleStartGame} 
            onResume={handleResumeGame}
            savedGame={savedGame}
            highScore={highScore} 
          />
        )}
        
        {gameState === GameState.PLAYING && (
          <GameScreen 
            category={currentCategory}
            difficulty={currentDifficulty}
            currentScore={score}
            updateScore={setScore}
            onGameOver={handleGameOver}
            initialQuestionNumber={isResuming && savedGame ? savedGame.questionNumber : 1}
            initialStreak={isResuming && savedGame ? savedGame.streak : 0}
            initialPreviousQuestions={isResuming && savedGame ? savedGame.previousQuestions : []}
            initialSkipUsed={isResuming && savedGame ? savedGame.skipUsed : false}
            onSaveProgress={handleSaveProgress}
            onExit={handleGoHome}
          />
        )}
        
        {gameState === GameState.GAME_OVER && (
          <GameOver 
            score={score} 
            highScore={highScore} 
            onRestart={handleRestart}
            onHome={handleGoHome}
          />
        )}
      </main>
      
      <footer className="w-full p-4 text-center text-slate-400 text-sm z-10">
        <p>© 2024 GeoGenius Quest. Powered by Gemini AI.</p>
      </footer>
    </div>
  );
}

export default App;
