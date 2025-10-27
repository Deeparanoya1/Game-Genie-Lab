import React, { useState } from 'react';
import type { SavedGame } from '../App';
import { GamepadIcon, PlusIcon, SearchIcon } from './Icons';

interface GameLibraryProps {
  games: SavedGame[];
  onSelectGame: (game: SavedGame) => void;
  onCreateFirstGame: () => void;
}

const colorPairs = [
    { bg: 'bg-blue-900/50', border: 'border-blue-700' },
    { bg: 'bg-indigo-900/50', border: 'border-indigo-700' },
    { bg: 'bg-purple-900/50', border: 'border-purple-700' },
    { bg: 'bg-green-900/50', border: 'border-green-700' },
    { bg: 'bg-teal-900/50', border: 'border-teal-700' },
    { bg: 'bg-rose-900/50', border: 'border-rose-700' },
];

export const GameLibrary: React.FC<GameLibraryProps> = ({ games, onSelectGame, onCreateFirstGame }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredGames = games.filter(game =>
    game.prompt.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (games.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center h-[calc(100vh-80px)] text-slate-500">
        <GamepadIcon className="w-24 h-24 mx-auto mb-4 opacity-20" />
        <h2 className="text-3xl font-bold text-slate-300">Your Game Library is Empty</h2>
        <p className="mt-2 mb-6 text-lg">Create your first game to see it here.</p>
        <button onClick={onCreateFirstGame} className="flex items-center px-6 py-3 font-bold rounded-lg transition-colors duration-200 bg-blue-600 hover:bg-blue-500 text-white transform hover:scale-105">
            <PlusIcon className="w-6 h-6 mr-2" />
            Create Your First Game
        </button>
      </div>
    );
  }

  return (
    <div className="p-8">
        <div className="px-2 flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
            <h2 className="text-3xl font-bold text-slate-200 flex-shrink-0">My Games</h2>
            <div className="relative w-full md:max-w-xs">
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search your games..."
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg py-2 pl-10 pr-4 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
            </div>
        </div>

        {filteredGames.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredGames.map((game, index) => {
                const colors = colorPairs[index % colorPairs.length];
                return (
                <div
                    key={game.id}
                    onClick={() => onSelectGame(game)}
                    className={`group cursor-pointer rounded-xl p-6 border ${colors.bg} ${colors.border} flex flex-col justify-between hover:bg-slate-700 hover:border-blue-500 transition-all duration-300 transform hover:-translate-y-1 shadow-lg hover:shadow-2xl hover:shadow-blue-600/20`}
                >
                    <div>
                    <GamepadIcon className="w-10 h-10 mb-4 text-blue-400 group-hover:text-white transition-colors" />
                    <h3 className="font-bold text-lg text-slate-200 group-hover:text-white transition-colors truncate">
                        {game.prompt}
                    </h3>
                    </div>
                    <div className="mt-4 text-sm text-blue-400 font-semibold group-hover:text-white transition-colors">
                        Play Now &rarr;
                    </div>
                </div>
                );
            })}
            </div>
        ) : (
            <div className="text-center py-20 text-slate-500">
                <h3 className="text-2xl font-bold text-slate-300">No Matching Games</h3>
                <p className="mt-2">Your search for "{searchQuery}" didn't return any results.</p>
            </div>
        )}
    </div>
  );
};