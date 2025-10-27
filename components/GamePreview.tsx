
import React from 'react';
import { SpeakerIcon } from './Icons';

interface GamePreviewProps {
  code: string;
}

export const GamePreview: React.FC<GamePreviewProps> = ({ code }) => {
  return (
    <div className="w-full h-full bg-slate-900 flex flex-col animation-fade-in">
       <div className="p-2 bg-slate-800 flex items-center justify-center text-xs text-slate-400 border-b border-slate-700">
        <SpeakerIcon className="w-4 h-4 mr-2" />
        <span>Note: Click inside the preview to focus. Games may include sound.</span>
      </div>
      <iframe
        srcDoc={code}
        title="Generated Game Preview"
        className="w-full h-full border-0"
        sandbox="allow-scripts allow-same-origin"
      />
    </div>
  );
};
