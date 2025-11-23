
import React, { useState, useEffect } from 'react';
import { Trophy, RefreshCcw, Home, Star, Share2, Check } from 'lucide-react';
import { Button } from './Button';
import { playFanfare } from '../services/audioService';

interface GameOverProps {
  score: number;
  highScore: number;
  onRestart: () => void;
  onHome: () => void;
}

export const GameOver: React.FC<GameOverProps> = ({ score, highScore, onRestart, onHome }) => {
  const isNewRecord = score > highScore && score > 0;
  const [showCopyFeedback, setShowCopyFeedback] = useState(false);

  useEffect(() => {
    // Play fanfare on mount
    playFanfare();
  }, []);

  const handleShare = async () => {
    const shareData = {
      title: 'GeoGenius Quest',
      text: `I just scored ${score} points on GeoGenius Quest! 🌍✨\nMy best score is ${Math.max(score, highScore)}.\nCan you beat me?`,
      url: window.location.href // Most browsers ignore this if it's localhost, but good to have
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Share cancelled or failed', err);
      }
    } else {
      // Fallback to clipboard
      try {
        await navigator.clipboard.writeText(`${shareData.text}\n${window.location.href}`);
        setShowCopyFeedback(true);
        setTimeout(() => setShowCopyFeedback(false), 2000);
      } catch (err) {
        console.error('Failed to copy text: ', err);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto p-6 animate-fade-in text-center">
      <div className="relative mb-8">
        <div className={`absolute inset-0 rounded-full blur-xl opacity-50 ${isNewRecord ? 'bg-yellow-400' : 'bg-indigo-400'}`}></div>
        <div className="relative bg-white p-8 rounded-full shadow-xl">
          {isNewRecord ? (
            <Trophy size={80} className="text-yellow-500" />
          ) : (
             <Star size={80} className="text-indigo-500" />
          )}
        </div>
        {isNewRecord && (
          <div className="absolute -top-2 -right-2 bg-rose-500 text-white text-sm font-bold px-3 py-1 rounded-full animate-bounce">
            NEW RECORD!
          </div>
        )}
      </div>

      <h2 className="text-4xl font-black text-slate-800 mb-2">
        {isNewRecord ? 'New High Score!' : 'Quiz Complete!'}
      </h2>
      <p className="text-xl text-slate-600 mb-8">
        {isNewRecord 
          ? "You're officially a trivia legend!" 
          : "You made it to the end! Great job learning new things."}
      </p>

      <div className="bg-white rounded-2xl p-6 w-full shadow-lg border border-slate-100 mb-8 grid grid-cols-2 gap-4">
        <div className="flex flex-col items-center p-4 bg-indigo-50 rounded-xl">
          <span className="text-slate-500 font-bold text-sm uppercase mb-1">Final Score</span>
          <span className="text-4xl font-black text-indigo-600">{score}</span>
        </div>
        <div className="flex flex-col items-center p-4 bg-yellow-50 rounded-xl">
          <span className="text-slate-500 font-bold text-sm uppercase mb-1">Best Score</span>
          <span className="text-4xl font-black text-yellow-600">{Math.max(score, highScore)}</span>
        </div>
      </div>

      <div className="flex flex-col gap-4 w-full">
        <Button 
          onClick={handleShare} 
          variant="primary" 
          size="lg" 
          className="w-full shadow-indigo-200"
        >
          {showCopyFeedback ? <Check size={20} /> : <Share2 size={20} />} 
          {showCopyFeedback ? 'Copied!' : 'Share Score'}
        </Button>

        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <Button onClick={onRestart} variant="success" size="lg" className="flex-1">
            <RefreshCcw size={20} /> Play Again
          </Button>
          <Button onClick={onHome} variant="secondary" size="lg" className="flex-1">
            <Home size={20} /> Main Menu
          </Button>
        </div>
      </div>
    </div>
  );
};
