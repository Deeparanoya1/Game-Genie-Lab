import React from 'react';
import type { Score } from '../App';
import { TrophyIcon } from './Icons';

interface LeaderboardProps {
  scores: Score[];
  latestScoreDate?: string | null;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ scores, latestScoreDate }) => {

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric'
    });
  }

  return (
    <div className="p-4 h-full text-slate-300">
      <h2 className="text-2xl font-bold text-center mb-4 pb-3 border-b border-slate-700 flex items-center justify-center text-amber-300">
        <TrophyIcon className="w-7 h-7 mr-3" />
        Leaderboard
      </h2>
      {scores.length === 0 ? (
        <div className="text-center text-slate-500 pt-10">
          <TrophyIcon className="w-16 h-16 mx-auto opacity-20 mb-4" />
          <p>No scores yet.</p>
          <p>Be the first to set a record!</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {scores.map((score, index) => {
            const isLatest = score.date === latestScoreDate;
            return (
              <li
                key={`${score.name}-${score.date}`}
                className={`flex items-center p-3 rounded-lg transition-all ${
                  index === 0 ? 'bg-amber-500/20 border border-amber-500/50' : 
                  index === 1 ? 'bg-slate-500/20 border border-slate-500/50' : 
                  index === 2 ? 'bg-orange-700/20 border border-orange-700/50' : 
                  'bg-slate-700/50'
                } ${isLatest ? 'ring-2 ring-cyan-400 scale-105 shadow-lg shadow-cyan-500/30' : ''}`}
              >
                <span className={`font-bold text-lg w-8 text-center ${
                  index === 0 ? 'text-amber-300' :
                  index === 1 ? 'text-slate-300' :
                  index === 2 ? 'text-orange-400' :
                  'text-slate-400'
                }`}>
                  {index + 1}
                </span>
                <div className="flex-1 ml-3">
                  <p className="font-semibold text-white truncate flex items-center">
                    {score.name}
                    {isLatest && <span className="ml-2 text-xs bg-cyan-500 text-slate-900 font-bold px-2 py-0.5 rounded-full">YOU</span>}
                  </p>
                  <p className="text-xs text-slate-400">{formatDate(score.date)}</p>
                </div>
                <p className="text-xl font-bold text-cyan-400">{score.score.toLocaleString()}</p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};