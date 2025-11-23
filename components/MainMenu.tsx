
import React, { useState } from 'react';
import { Globe, Map, Flag, BookOpen, Play, Star, Sparkles, Zap, Flame, RotateCcw } from 'lucide-react';
import { Difficulty, SavedGameState } from '../types';
import { playClick, playGameStart } from '../services/audioService';

interface MainMenuProps {
  onStart: (category: string, difficulty: Difficulty) => void;
  onResume: () => void;
  savedGame: SavedGameState | null;
  highScore: number;
}

const CATEGORIES = [
  { 
    id: 'Random', 
    label: 'Surprise Me!', 
    icon: <Play size={32} />, 
    desc: 'A mix of everything!',
    img: 'https://image.pollinations.ai/prompt/magical%20glowing%20treasure%20chest%20floating%20in%20space%203d%20render%20pixar%20style%20vibrant%20particles?nologo=true&width=720&height=480&seed=12'
  },
  { 
    id: 'Geography', 
    label: 'Geography', 
    icon: <Map size={32} />, 
    desc: 'Mountains, rivers & more',
    img: 'https://image.pollinations.ai/prompt/cute%203d%20earth%20planet%20with%20mountains%20and%20clouds%20and%20forests%20isometric%20game%20art%20bright?nologo=true&width=720&height=480&seed=45'
  },
  { 
    id: 'Capitals', 
    label: 'Capitals', 
    icon: <Globe size={32} />, 
    desc: 'Cities around the world',
    img: 'https://image.pollinations.ai/prompt/famous%20world%20landmarks%20eiffel%20tower%20big%20ben%20taj%20mahal%203d%20cartoon%20city%20skyline%20sunny?nologo=true&width=720&height=480&seed=88'
  },
  { 
    id: 'Flags', 
    label: 'Flags', 
    icon: <Flag size={32} />, 
    desc: 'Identify the flag',
    img: 'https://image.pollinations.ai/prompt/many%20colorful%20world%20flags%20waving%20in%20the%20wind%20blue%20sky%20confetti%20celebration%203d%20render?nologo=true&width=720&height=480&seed=23'
  },
  { 
    id: 'History', 
    label: 'History', 
    icon: <BookOpen size={32} />, 
    desc: 'Past events & legends',
    img: 'https://image.pollinations.ai/prompt/ancient%20golden%20compass%20on%20old%20treasure%20map%20with%20pyramids%20background%20cinematic%20lighting%203d?nologo=true&width=720&height=480&seed=91'
  },
];

export const MainMenu: React.FC<MainMenuProps> = ({ onStart, onResume, savedGame, highScore }) => {
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.EASY);

  const handleDifficultyChange = (d: Difficulty) => {
    playClick();
    setDifficulty(d);
  };

  const handleStart = (id: string) => {
    playGameStart();
    onStart(id, difficulty);
  };

  const handleResume = () => {
    playGameStart();
    onResume();
  };

  return (
    <div className="flex flex-col items-center w-full max-w-6xl mx-auto p-4 animate-fade-in">
      {/* Header Section */}
      <div className="text-center mb-8 mt-8 relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-200 rounded-full blur-3xl opacity-30 -z-10"></div>
        <div className="inline-flex items-center justify-center p-4 rounded-3xl bg-white shadow-lg mb-6 animate-bounce-short">
          <Globe size={56} className="text-indigo-600 mr-2" />
          <Star size={32} className="text-yellow-400 animate-spin-slow" />
        </div>
        <h1 className="text-6xl md:text-8xl font-black text-slate-800 mb-4 tracking-tighter drop-shadow-sm">
          Geo<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Genius</span>
        </h1>
        <p className="text-2xl text-slate-600 max-w-2xl mx-auto font-medium">
          The ultimate picture trivia adventure! 🌍✨
        </p>
      </div>

      {/* Resume Game Button */}
      {savedGame && (
        <div className="w-full max-w-xl mb-8 animate-fade-in">
          <button 
            onClick={handleResume}
            className="w-full bg-white border-2 border-indigo-100 hover:border-indigo-300 hover:bg-indigo-50 text-indigo-700 p-4 rounded-2xl shadow-md flex items-center justify-between group transition-all duration-200"
          >
            <div className="flex items-center gap-4">
              <div className="bg-indigo-100 p-3 rounded-xl group-hover:scale-110 transition-transform">
                <RotateCcw size={24} className="text-indigo-600" />
              </div>
              <div className="text-left">
                <div className="font-bold text-lg">Resume Previous Game</div>
                <div className="text-slate-500 text-sm">
                  {savedGame.category} • {savedGame.difficulty} • Q{savedGame.questionNumber}
                </div>
              </div>
            </div>
            <div className="text-xl font-black bg-indigo-600 text-white px-4 py-2 rounded-lg">
              {savedGame.score} pts
            </div>
          </button>
        </div>
      )}

      {/* Difficulty Selector */}
      <div className="mb-10 w-full max-w-xl">
        <div className="text-center mb-4 text-slate-500 font-bold uppercase tracking-widest text-sm">Choose Your Level</div>
        <div className="flex p-1 bg-white/60 backdrop-blur rounded-2xl border border-slate-200 shadow-sm">
          <button
            onClick={() => handleDifficultyChange(Difficulty.EASY)}
            className={`flex-1 py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-200 ${
              difficulty === Difficulty.EASY 
                ? 'bg-emerald-500 text-white shadow-md transform scale-105' 
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Sparkles size={18} /> Easy
          </button>
          <button
            onClick={() => handleDifficultyChange(Difficulty.MEDIUM)}
            className={`flex-1 py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-200 ${
              difficulty === Difficulty.MEDIUM 
                ? 'bg-orange-500 text-white shadow-md transform scale-105' 
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Zap size={18} /> Medium
          </button>
          <button
            onClick={() => handleDifficultyChange(Difficulty.HARD)}
            className={`flex-1 py-3 px-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all duration-200 ${
              difficulty === Difficulty.HARD 
                ? 'bg-rose-500 text-white shadow-md transform scale-105' 
                : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <Flame size={18} /> Hard
          </button>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-4 mb-12">
        {CATEGORIES.map((cat, idx) => (
          <button
            key={cat.id}
            onClick={() => handleStart(cat.id)}
            className={`group relative h-64 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 ${idx === 0 ? 'md:col-span-2 lg:col-span-1' : ''}`}
          >
            {/* Background Image */}
            <div className="absolute inset-0 bg-slate-200">
              <img 
                src={cat.img} 
                alt={cat.label} 
                loading="eager"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/40 to-transparent" />
            </div>

            {/* Content */}
            <div className="absolute inset-0 flex flex-col justify-end p-6 text-left">
              <div className="mb-2 p-3 bg-white/20 backdrop-blur-md rounded-2xl w-fit text-white group-hover:bg-white group-hover:text-indigo-600 transition-colors duration-300 shadow-lg">
                {cat.icon}
              </div>
              <h3 className="text-3xl font-bold text-white mb-1 drop-shadow-md">{cat.label}</h3>
              <p className="text-slate-100 font-medium opacity-0 group-hover:opacity-100 transition-opacity duration-300 transform translate-y-2 group-hover:translate-y-0 drop-shadow-sm">
                {cat.desc}
              </p>
            </div>
          </button>
        ))}
      </div>

      {highScore > 0 && (
        <div className="bg-white/80 backdrop-blur border border-white/50 px-8 py-4 rounded-full font-bold flex items-center gap-3 shadow-xl transform hover:scale-105 transition-transform">
          <div className="bg-yellow-100 p-2 rounded-full">
            <span className="text-2xl">👑</span>
          </div>
          <div className="flex flex-col text-left">
            <span className="text-xs text-slate-500 uppercase tracking-wider">Top Score</span>
            <span className="text-xl text-slate-800">{highScore} points</span>
          </div>
        </div>
      )}
    </div>
  );
};
