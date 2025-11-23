
import React, { useState, useEffect, useCallback } from 'react';
import { Trophy, ArrowRight, Sparkles, AlertCircle, CheckCircle2, Flag, Lightbulb, X, FastForward } from 'lucide-react';
// @ts-ignore
import confetti from 'canvas-confetti';
import { Button } from './Button';
import { fetchTriviaQuestion } from '../services/geminiService';
import { TriviaQuestion, Difficulty } from '../types';
import { playCorrect, playStreakCorrect, playIncorrect, playFanfare, playHint, playClick } from '../services/audioService';

interface GameScreenProps {
  category: string;
  difficulty: Difficulty;
  onGameOver: (score: number) => void;
  updateScore: (newScore: number) => void;
  currentScore: number;
  initialQuestionNumber?: number;
  initialStreak?: number;
  initialPreviousQuestions?: string[];
  initialSkipUsed?: boolean;
  onSaveProgress: (questionNum: number, streak: number, previousQuestions: string[], skipUsed: boolean) => void;
  onExit: () => void;
}

const TOTAL_QUESTIONS = 10;
const HINT_COST = 5;
const SKIP_COST = 10;

export const GameScreen: React.FC<GameScreenProps> = ({ 
  category, 
  difficulty,
  onGameOver, 
  updateScore, 
  currentScore,
  initialQuestionNumber = 1,
  initialStreak = 0,
  initialPreviousQuestions = [],
  initialSkipUsed = false,
  onSaveProgress,
  onExit
}) => {
  const [question, setQuestion] = useState<TriviaQuestion | null>(null);
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [streak, setStreak] = useState(initialStreak);
  const [questionNumber, setQuestionNumber] = useState(initialQuestionNumber);
  const [previousQuestions, setPreviousQuestions] = useState<string[]>(initialPreviousQuestions);
  
  // Hint state
  const [hintRevealed, setHintRevealed] = useState(false);
  
  // Skip state
  const [skipUsed, setSkipUsed] = useState(initialSkipUsed);
  
  // Exit confirmation state
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Save progress on mount (if starting new) or when question/streak changes essentially
  // We'll primarily save when moving to next question to avoid "save scumming" the current question
  
  const loadQuestion = useCallback(async () => {
    setLoading(true);
    setProgress(10); // Start visual progress
    setImageLoaded(false);
    setSelectedAnswer(null);
    setIsCorrect(null);
    setHintRevealed(false); // Reset hint
    
    // Simulate progress while waiting for AI
    const progressInterval = setInterval(() => {
      setProgress(prev => {
        // Slow down as we get closer to 90%
        if (prev >= 90) return 90;
        const increment = Math.max(1, Math.floor(Math.random() * 10));
        return Math.min(prev + increment, 90);
      });
    }, 200);

    const topic = category === 'Random' ? 'Geography, History, or Culture' : category;
    const q = await fetchTriviaQuestion(topic, difficulty, previousQuestions);
    
    clearInterval(progressInterval);
    setProgress(100);

    // Small delay to let the user see 100% before rendering content
    setTimeout(() => {
      setQuestion(q);
      if (q) {
        setPreviousQuestions(prev => [...prev, q.questionText]);
      }
      setLoading(false);
    }, 400);
  }, [category, difficulty, previousQuestions]);

  // Initial load
  useEffect(() => {
    loadQuestion();
    // Save initial state (e.g. Q1, Streak 0) so a refresh puts you here
    onSaveProgress(questionNumber, streak, previousQuestions, skipUsed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const triggerFireworks = () => {
    // Left side burst
    confetti({
      particleCount: 80,
      spread: 70,
      angle: 60,
      origin: { x: 0.1, y: 0.8 },
      colors: ['#6366f1', '#ec4899', '#10b981', '#f59e0b'],
      disableForReducedMotion: true,
      zIndex: 100,
    });
    
    // Right side burst
    confetti({
      particleCount: 80,
      spread: 70,
      angle: 120,
      origin: { x: 0.9, y: 0.8 },
      colors: ['#6366f1', '#ec4899', '#10b981', '#f59e0b'],
      disableForReducedMotion: true,
      zIndex: 100,
    });
  };

  const handleUseHint = () => {
    if (hintRevealed || selectedAnswer !== null) return;
    
    playHint();
    setHintRevealed(true);
    // Deduct score
    const newScore = Math.max(0, currentScore - HINT_COST);
    updateScore(newScore);
  };

  const handleSkipQuestion = () => {
    if (skipUsed || currentScore < SKIP_COST || selectedAnswer !== null) return;

    playClick(); // Use generic click or specific sound
    setSkipUsed(true);
    const newScore = Math.max(0, currentScore - SKIP_COST);
    updateScore(newScore);

    // Immediately load next question
    if (questionNumber >= TOTAL_QUESTIONS) {
      playFanfare();
      onGameOver(newScore);
    } else {
      const nextQ = questionNumber + 1;
      setQuestionNumber(nextQ);
      // Reset streak on skip? Usually skipping breaks streak or just doesn't increment. 
      // Let's reset it to be fair since you didn't answer.
      setStreak(0); 
      
      onSaveProgress(nextQ, 0, previousQuestions, true);
      loadQuestion();
    }
  };

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null || !question) return;

    setSelectedAnswer(index);
    const correct = index === question.correctAnswerIndex;
    setIsCorrect(correct);

    if (correct) {
      // If current streak is 2, this one makes it 3.
      if (streak === 2) {
        playStreakCorrect();
        triggerFireworks();
      } else {
        playCorrect();
      }

      // Base points based on difficulty
      let points = 10; // Easy
      if (difficulty === Difficulty.MEDIUM) points = 20;
      if (difficulty === Difficulty.HARD) points = 30;

      // Add streak bonus (capped at 10 extra points)
      const streakBonus = Math.min(streak * 2, 10);
      
      const newScore = currentScore + points + streakBonus;
      updateScore(newScore);
      setStreak(s => s + 1);
    } else {
      playIncorrect();
      setStreak(0);
    }
  };

  const handleNext = () => {
    // playClick is handled by the Button component, but we have logic here too.
    if (questionNumber >= TOTAL_QUESTIONS) {
      playFanfare();
      onGameOver(currentScore);
    } else {
      const nextQ = questionNumber + 1;
      setQuestionNumber(nextQ);
      // Save progress only when we successfully move to the next question
      // previousQuestions state already contains the current question added during loadQuestion
      onSaveProgress(nextQ, streak, previousQuestions, skipUsed);
      loadQuestion();
    }
  };

  const handleExitClick = () => {
    playClick();
    setShowExitConfirm(true);
  };

  const confirmExit = () => {
    playClick();
    onExit();
  };

  const cancelExit = () => {
    playClick();
    setShowExitConfirm(false);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] animate-fade-in w-full max-w-lg mx-auto px-6">
        <div className="w-full text-center mb-8">
           <h3 className="text-3xl font-black text-slate-800 mb-2">
             Question {questionNumber}
           </h3>
           <p className="text-slate-500 font-medium">Consulting the AI...</p>
        </div>

        {/* Progress Bar Container */}
        <div className="w-full h-6 bg-slate-200 rounded-full overflow-hidden shadow-inner relative">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 transition-all duration-300 ease-out flex items-center justify-end pr-2 relative"
            style={{ width: `${progress}%` }}
          >
             {/* Shimmer effect overlay */}
             <div className="absolute inset-0 w-full h-full bg-white/20 animate-pulse"></div>
          </div>
        </div>
        
        <div className="mt-4 font-bold text-2xl text-indigo-600 font-mono">
          {progress}%
        </div>

        <div className="mt-8 text-sm text-slate-400 italic">
          Did you know? The AI generates a new question every time!
        </div>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div className="w-full max-w-4xl mx-auto p-4 animate-fade-in">
      {/* Header Stats */}
      <div className="flex flex-col gap-3 mb-6 bg-white/80 backdrop-blur-md p-4 rounded-2xl shadow-sm border border-slate-100 sticky top-4 z-20">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-3">
            <button 
              onClick={handleExitClick}
              className="p-2 -ml-2 rounded-full text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
              title="Exit Game"
            >
              <X size={24} />
            </button>
            <div className="bg-indigo-100 p-2 rounded-full">
              <Flag className="text-indigo-600 fill-indigo-600" size={20} />
            </div>
            <div className="font-bold text-slate-700">
              Question <span className="text-indigo-600 text-lg">{questionNumber}</span><span className="text-slate-400">/{TOTAL_QUESTIONS}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-sm font-bold text-slate-400">
              Streak: <span className={`text-lg ${streak > 2 ? 'text-orange-500' : 'text-slate-600'}`}>{streak}</span> 🔥
            </div>
            <div className="bg-indigo-600 text-white px-5 py-2 rounded-xl font-bold flex items-center gap-2 shadow-indigo-200 shadow-lg">
              <Trophy size={18} />
              {currentScore}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-200 h-2.5 rounded-full overflow-hidden">
          <div 
            className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-500 ease-out"
            style={{ width: `${(questionNumber / TOTAL_QUESTIONS) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl p-6 md:p-8 shadow-xl border border-slate-100 relative overflow-hidden">
        
        {/* Dynamic Image Section */}
        <div className="w-full h-48 md:h-72 mb-8 rounded-2xl overflow-hidden relative bg-slate-100 shadow-inner group ring-1 ring-slate-200">
          
          {/* Skeleton Placeholder */}
          <div className={`absolute inset-0 z-0 flex flex-col items-center justify-center transition-opacity duration-500 ${imageLoaded ? 'opacity-0' : 'opacity-100'}`}>
            <div className="absolute inset-0 animate-shimmer"></div>
            <div className="relative z-10 flex flex-col items-center justify-center p-4">
              <div className="bg-white/50 backdrop-blur-sm p-3 rounded-full shadow-sm mb-3 animate-bounce-short">
                <Sparkles className="text-indigo-400" size={24} />
              </div>
              <p className="text-slate-400 font-bold text-sm tracking-widest uppercase">Creating Visual...</p>
            </div>
          </div>

          <img 
            src={`https://image.pollinations.ai/prompt/${encodeURIComponent(question.visualPrompt)}?nologo=true&width=1024&height=600`}
            alt="Question Visual"
            className={`relative z-10 w-full h-full object-cover transition-all duration-700 ease-out ${imageLoaded ? 'opacity-100 scale-100' : 'opacity-0 scale-105'}`}
            onLoad={() => setImageLoaded(true)}
          />
          
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 pointer-events-none z-20" />
          
          <div className="absolute bottom-4 left-4 right-4 text-white drop-shadow-md z-30">
             <div className="inline-flex items-center gap-2 px-3 py-1 bg-black/40 backdrop-blur-md rounded-lg text-xs font-bold uppercase tracking-wider mb-1 border border-white/20">
               <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
               {question.category} • {question.difficulty}
             </div>
          </div>
        </div>

        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="flex items-start gap-4 mb-8">
             <h2 className="text-2xl md:text-3xl font-bold text-slate-800 leading-tight text-center flex-1">
              {question.questionText}
            </h2>
            
            <div className="flex flex-col gap-2">
              {/* Hint Button */}
              {selectedAnswer === null && (
                <button
                  onClick={handleUseHint}
                  disabled={hintRevealed || currentScore < HINT_COST}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                    hintRevealed 
                      ? 'bg-yellow-100 text-yellow-600 opacity-100 cursor-default'
                      : currentScore < HINT_COST
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-50'
                        : 'bg-yellow-50 text-yellow-600 hover:bg-yellow-100 hover:scale-105 shadow-sm'
                  }`}
                  title={`Use Hint (-${HINT_COST} pts)`}
                >
                   <div className="bg-white p-2 rounded-full shadow-sm">
                     <Lightbulb size={20} className={hintRevealed ? "fill-yellow-400 text-yellow-500" : "text-yellow-500"} />
                   </div>
                   <span className="text-[10px] font-bold uppercase tracking-wide">
                     {hintRevealed ? 'Used' : `Hint -${HINT_COST}`}
                   </span>
                </button>
              )}

              {/* Skip Button */}
              {selectedAnswer === null && (
                <button
                  onClick={handleSkipQuestion}
                  disabled={skipUsed || currentScore < SKIP_COST}
                  className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
                    skipUsed
                      ? 'bg-slate-100 text-slate-400 cursor-default'
                      : currentScore < SKIP_COST
                        ? 'bg-slate-100 text-slate-400 cursor-not-allowed opacity-50'
                        : 'bg-blue-50 text-blue-600 hover:bg-blue-100 hover:scale-105 shadow-sm'
                  }`}
                  title={`Skip Question (-${SKIP_COST} pts)`}
                >
                   <div className="bg-white p-2 rounded-full shadow-sm">
                     <FastForward size={20} className={skipUsed ? "text-slate-400" : "text-blue-500"} />
                   </div>
                   <span className="text-[10px] font-bold uppercase tracking-wide">
                     {skipUsed ? 'Used' : `Skip -${SKIP_COST}`}
                   </span>
                </button>
              )}
            </div>
          </div>

          {/* Hint Display */}
          {hintRevealed && (
            <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3 animate-fade-in">
              <Sparkles className="text-yellow-500 shrink-0 mt-0.5" size={18} />
              <div>
                <span className="block text-xs font-bold text-yellow-600 uppercase tracking-wider mb-1">Hint</span>
                <p className="text-slate-700 italic">{question.hint}</p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
            {question.options.map((option, index) => {
              let buttonStyle = "bg-slate-50 border-2 border-slate-200 text-slate-700 hover:border-indigo-400 hover:bg-indigo-50 hover:shadow-md";
              
              if (selectedAnswer !== null) {
                if (index === question.correctAnswerIndex) {
                  // Correct answer: Glow and Scale effect
                  buttonStyle = "bg-emerald-100 border-2 border-emerald-500 text-emerald-800 shadow-[0_0_15px_rgba(16,185,129,0.4)] scale-105 ring-4 ring-emerald-200/50 z-10 transition-transform duration-300";
                } else if (index === selectedAnswer && !isCorrect) {
                  // Incorrect answer (selected): Red Shake effect
                  buttonStyle = "bg-rose-100 border-2 border-rose-500 text-rose-800 animate-shake";
                } else {
                  // Other unselected answers
                  buttonStyle = "opacity-40 cursor-not-allowed bg-slate-50 border-slate-200 grayscale";
                }
              }

              return (
                <button
                  key={index}
                  onClick={() => handleAnswer(index)}
                  disabled={selectedAnswer !== null}
                  className={`w-full text-left p-5 rounded-2xl text-lg font-bold transition-all duration-300 transform ${selectedAnswer === null ? 'hover:-translate-y-1' : ''} ${buttonStyle}`}
                >
                  <span className="inline-block w-8 opacity-60 font-black">{String.fromCharCode(65 + index)}.</span>
                  {option}
                </button>
              );
            })}
          </div>

          {/* Feedback Section */}
          {selectedAnswer !== null && (
            <div className={`rounded-2xl p-6 ${isCorrect ? 'bg-emerald-50 border border-emerald-200' : 'bg-rose-50 border border-rose-200'} animate-fade-in shadow-inner`}>
              <div className="flex flex-col md:flex-row items-center md:items-start gap-4">
                <div className={`p-3 rounded-full shrink-0 ${isCorrect ? 'bg-emerald-200 text-emerald-700' : 'bg-rose-200 text-rose-700'}`}>
                  {isCorrect ? <CheckCircle2 size={32} /> : <AlertCircle size={32} />}
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h3 className={`text-2xl font-black mb-2 ${isCorrect ? 'text-emerald-800' : 'text-rose-800'}`}>
                    {isCorrect ? 'Correct!' : 'Oops!'}
                  </h3>
                  <p className="text-slate-700 text-lg leading-relaxed mb-6">
                    {question.funFact}
                  </p>
                  
                  <div className="flex justify-center md:justify-start">
                    <Button 
                      onClick={handleNext} 
                      variant={isCorrect ? 'success' : 'primary'}
                      size="lg"
                      className="shadow-xl"
                    >
                      {questionNumber >= TOTAL_QUESTIONS ? 'Finish Game' : 'Next Question'} <ArrowRight size={20} />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
      
      {/* Exit Confirmation Modal */}
      {showExitConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-fade-in p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl transform scale-100 transition-all border border-white/20">
            <div className="text-center">
              <div className="bg-rose-100 p-4 rounded-full inline-block mb-4 text-rose-500">
                 <AlertCircle size={40} />
              </div>
              <h3 className="text-2xl font-black text-slate-800 mb-2">Quit Game?</h3>
              <p className="text-slate-600 mb-6 leading-relaxed">
                Are you sure you want to return to the menu? Your current progress will be saved.
              </p>
              
              <div className="bg-slate-50 rounded-xl p-4 mb-6 grid grid-cols-2 gap-2 border border-slate-100">
                <div className="text-center border-r border-slate-200">
                  <div className="text-xs font-bold text-slate-400 uppercase">Question</div>
                  <div className="text-xl font-black text-indigo-600">{questionNumber}<span className="text-slate-300 text-base">/{TOTAL_QUESTIONS}</span></div>
                </div>
                <div className="text-center">
                  <div className="text-xs font-bold text-slate-400 uppercase">Score</div>
                  <div className="text-xl font-black text-indigo-600">{currentScore}</div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button onClick={cancelExit} variant="secondary" className="w-full justify-center">
                  Keep Playing
                </Button>
                <Button onClick={confirmExit} variant="danger" className="w-full justify-center bg-rose-500 hover:bg-rose-600 shadow-rose-200">
                  Yes, Quit Game
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
