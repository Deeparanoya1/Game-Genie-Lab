
import React, { useState, useCallback } from 'react';
import { ClipboardIcon, CheckIcon } from './Icons';

interface CodeDisplayProps {
  code: string;
}

export const CodeDisplay: React.FC<CodeDisplayProps> = ({ code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [code]);

  return (
    <div className="relative h-full bg-[#0d1117] animation-fade-in">
      <button
        onClick={handleCopy}
        className="absolute top-4 right-4 p-2 bg-slate-700 rounded-lg hover:bg-slate-600 text-slate-300 transition-colors"
        aria-label="Copy code"
      >
        {copied ? (
          <CheckIcon className="w-5 h-5 text-green-400" />
        ) : (
          <ClipboardIcon className="w-5 h-5" />
        )}
      </button>
      <pre className="p-6 h-full overflow-auto text-sm">
        <code className="language-html text-slate-300 whitespace-pre-wrap">
          {code}
        </code>
      </pre>
    </div>
  );
};
