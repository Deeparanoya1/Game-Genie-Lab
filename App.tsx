import React, { useState, useCallback, useEffect } from 'react';
import { PromptInput } from './components/PromptInput';
import { CodeDisplay } from './components/CodeDisplay';
import { GamePreview } from './components/GamePreview';
import { generateGameCode } from './services/geminiService';
import { cleanGeneratedCode } from './utils/codeCleaner';
import { GamepadIcon, CodeIcon, RocketIcon, SaveIcon, HomeIcon, PlusIcon } from './components/Icons';
import { GameLibrary } from './components/GameLibrary';
import { Leaderboard } from './components/Leaderboard';

type View = 'preview' | 'code';
type Page = 'library' | 'generator' | 'game';

export interface Score {
  name: string;
  score: number;
  date: string;
}

export interface SavedGame {
  id: string;
  prompt: string;
  code: string;
  scores: Score[];
}

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<View>('preview');

  const [page, setPage] = useState<Page>('library');
  const [savedGames, setSavedGames] = useState<SavedGame[]>([]);
  const [selectedGame, setSelectedGame] = useState<SavedGame | null>(null);
  const [latestScoreDate, setLatestScoreDate] = useState<string | null>(null);

  // Load games from localStorage on initial render
  useEffect(() => {
    try {
      const storedGames = localStorage.getItem('savedGames');
      if (storedGames) {
        setSavedGames(JSON.parse(storedGames));
      }
    } catch (e) {
      console.error("Failed to load games from localStorage", e);
      setSavedGames([]);
    }
  }, []);

  // Listen for score messages from the iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === 'GAME_SCORE' && selectedGame) {
        const score = event.data.score;
        if (typeof score !== 'number') return;

        let name: string | null = null;
        while (true) {
          name = window.prompt(`Game over! Your score: ${score}\nEnter your name for the leaderboard:`);
          
          if (name === null) {
            // User cancelled the prompt
            break;
          }
          if (name.trim() !== '') {
            // User entered a valid name
            break;
          }
          // User entered an empty name, the loop will repeat
        }
        
        if (name) {
          const newScore: Score = { name: name.trim(), score, date: new Date().toISOString() };
          addScoreToGame(selectedGame.id, newScore);
          setLatestScoreDate(newScore.date);
        }
      }
    };
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [selectedGame, savedGames]);

  const updateLocalStorage = (games: SavedGame[]) => {
    localStorage.setItem('savedGames', JSON.stringify(games));
  };

  const addScoreToGame = (gameId: string, newScore: Score) => {
    const updatedGames = savedGames.map(game => {
      if (game.id === gameId) {
        const updatedScores = [...game.scores, newScore].sort((a, b) => b.score - a.score);
        return { ...game, scores: updatedScores };
      }
      return game;
    });
    setSavedGames(updatedGames);
    setSelectedGame(updatedGames.find(g => g.id === gameId) || null);
    updateLocalStorage(updatedGames);
  };

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setError('Please enter a game idea.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setGeneratedCode('');
    try {
      const rawCode = await generateGameCode(prompt);
      const cleanCode = cleanGeneratedCode(rawCode);
      setGeneratedCode(cleanCode);
      setActiveView('preview');
    } catch (err) {
      setError('Failed to generate game. Please try again.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);

  const handleSaveGame = () => {
    if (!generatedCode || !prompt) return;
    const newGame: SavedGame = {
      id: `game_${Date.now()}`,
      prompt,
      code: generatedCode,
      scores: [],
    };
    const updatedGames = [...savedGames, newGame];
    setSavedGames(updatedGames);
    updateLocalStorage(updatedGames);
    setGeneratedCode('');
    setPrompt('');
    setSelectedGame(newGame);
    setPage('game');
    setLatestScoreDate(null);
  };

  const handleSelectGame = (game: SavedGame) => {
    setSelectedGame(game);
    setPage('game');
    setLatestScoreDate(null);
  };

  const renderPage = () => {
    switch (page) {
      case 'game':
        if (!selectedGame) return null;
        return (
          <div className="flex flex-col h-screen bg-slate-900 text-white font-sans">
             <header className="flex-shrink-0 bg-slate-800 border-b border-slate-700 p-3 flex items-center justify-between shadow-md">
                <h1 className="text-xl font-bold text-slate-300 truncate pl-2">{selectedGame.prompt}</h1>
                <button onClick={() => { setPage('library'); setLatestScoreDate(null); }} className="flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 text-slate-300 hover:bg-slate-700 hover:text-white">
                  <HomeIcon className="w-5 h-5 mr-2" />
                  My Games
                </button>
            </header>
            <main className="flex-1 flex overflow-hidden">
                <div className="flex-grow h-full">
                    <GamePreview code={selectedGame.code} />
                </div>
                <aside className="w-full max-w-sm bg-slate-800 border-l border-slate-700 h-full overflow-y-auto">
                    <Leaderboard scores={selectedGame.scores} latestScoreDate={latestScoreDate} />
                </aside>
            </main>
          </div>
        );

      case 'generator':
        return (
          <div className="flex h-screen bg-slate-900 text-white font-sans">
            <aside className="w-full max-w-md bg-slate-800 p-6 flex flex-col h-full shadow-2xl z-10">
              <header className="mb-6 pb-4 border-b border-slate-700">
                  <h1 className="text-3xl font-bold text-blue-400 flex items-center">
                      <RocketIcon className="w-8 h-8 mr-3 text-indigo-400" />
                      Game Genie
                  </h1>
                  <p className="text-slate-400 mt-2">
                      Describe your game idea and let AI bring it to life.
                  </p>
              </header>
              <div className="flex-grow">
                  <PromptInput
                  prompt={prompt}
                  setPrompt={setPrompt}
                  onSubmit={handleGenerate}
                  isLoading={isLoading}
                  />
              </div>
              <button onClick={() => setPage('library')} className="mt-4 flex items-center justify-center px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 text-slate-300 hover:bg-slate-700 hover:text-white">
                <HomeIcon className="w-5 h-5 mr-2" />
                Back to My Games
              </button>
              {error && <div className="mt-4 p-3 bg-red-800/50 text-red-300 rounded-md border border-red-700">{error}</div>}
            </aside>
            <main className="flex-1 flex flex-col bg-slate-900 overflow-hidden">
              {generatedCode ? (
                <>
                  <div className="flex-shrink-0 bg-slate-800 border-b border-slate-700">
                    <nav className="flex space-x-2 p-2 items-center">
                      <TabButton
                        label="Preview"
                        icon={<GamepadIcon className="w-5 h-5 mr-2" />}
                        isActive={activeView === 'preview'}
                        onClick={() => setActiveView('preview')}
                      />
                      <TabButton
                        label="Code"
                        icon={<CodeIcon className="w-5 h-5 mr-2" />}
                        isActive={activeView === 'code'}
                        onClick={() => setActiveView('code')}
                      />
                      <div className="flex-grow" />
                      <button onClick={handleSaveGame} className="flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 bg-indigo-600 hover:bg-indigo-500 text-white">
                          <SaveIcon className="w-5 h-5 mr-2" />
                          Save Game
                      </button>
                    </nav>
                  </div>
                  <div className="flex-1 overflow-auto">
                    {activeView === 'preview' && <GamePreview code={generatedCode} />}
                    {activeView === 'code' && <CodeDisplay code={generatedCode} />}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-center p-8">
                  {isLoading ? (
                    <div className="flex flex-col items-center">
                      <div className="w-16 h-16 border-4 border-blue-400 border-t-transparent rounded-full animate-spin"></div>
                      <p className="mt-4 text-xl text-slate-300">Generating your masterpiece...</p>
                      <p className="text-slate-500">This might take a moment.</p>
                    </div>
                  ) : (
                    <div className="text-slate-500">
                      <RocketIcon className="w-24 h-24 mx-auto mb-4 opacity-20"/>
                      <h2 className="text-2xl font-semibold text-slate-400">Your game will appear here.</h2>
                      <p>Enter a description and click "Generate Game" to start.</p>
                    </div>
                  )}
                </div>
              )}
            </main>
          </div>
        );

      case 'library':
      default:
        return (
            <div className="w-full min-h-screen bg-slate-900 text-white font-sans">
                <header className="bg-slate-800/50 backdrop-blur-sm border-b border-slate-700 p-4 flex items-center justify-between sticky top-0 z-10">
                    <h1 className="text-3xl font-bold text-blue-400 flex items-center">
                        <RocketIcon className="w-8 h-8 mr-3 text-indigo-400" />
                        Game Genie
                    </h1>
                    <button onClick={() => setPage('generator')} className="flex items-center px-4 py-2 font-medium rounded-md transition-colors duration-200 bg-blue-600 hover:bg-blue-500 text-white">
                        <PlusIcon className="w-5 h-5 mr-2" />
                        Create New Game
                    </button>
                </header>
                <main>
                    <GameLibrary games={savedGames} onSelectGame={handleSelectGame} onCreateFirstGame={() => setPage('generator')} />
                </main>
            </div>
        );
    }
  };

  return renderPage();
};

interface TabButtonProps {
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}

const TabButton: React.FC<TabButtonProps> = ({ label, icon, isActive, onClick }) => {
    return (
        <button
            onClick={onClick}
            className={`flex items-center px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                isActive
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-700 hover:text-white'
            }`}
        >
            {icon}
            {label}
        </button>
    );
};

export default App;