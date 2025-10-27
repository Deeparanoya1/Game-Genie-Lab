
import React from 'react';
import { SparklesIcon } from './Icons';

interface PromptInputProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export const PromptInput: React.FC<PromptInputProps> = ({ prompt, setPrompt, onSubmit, isLoading }) => {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      onSubmit();
    }
  };

  return (
    <div className="flex flex-col space-y-4 h-full">
      <label htmlFor="game-idea" className="text-lg font-semibold text-slate-300">
        Your Game Idea
      </label>
      <textarea
        id="game-idea"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="e.g., a space shooter where you collect stars to upgrade your ship"
        className="flex-grow p-3 bg-slate-900 border border-slate-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all resize-none text-slate-200 placeholder-slate-500"
        disabled={isLoading}
      />
      <button
        onClick={onSubmit}
        disabled={isLoading || !prompt.trim()}
        className="w-full flex items-center justify-center px-6 py-3 bg-blue-600 text-white font-bold rounded-lg hover:bg-blue-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all transform hover:scale-105 active:scale-100 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 focus:ring-offset-slate-800"
      >
        {isLoading ? (
          <>
            <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
            Generating...
          </>
        ) : (
          <>
            <SparklesIcon className="w-5 h-5 mr-2" />
            Generate Game
          </>
        )}
      </button>
      <p className="text-xs text-slate-500 text-center">
        Pro-tip: Press <kbd className="font-sans px-1.5 py-0.5 border border-slate-600 rounded">Ctrl</kbd> + <kbd className="font-sans px-1.5 py-0.5 border border-slate-600 rounded">Enter</kbd> to submit.
      </p>
    </div>
  );
};
