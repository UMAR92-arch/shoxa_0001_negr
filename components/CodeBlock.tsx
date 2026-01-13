import React, { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Copy, Check } from 'lucide-react';

interface CodeBlockProps {
  node?: any;
  inline?: boolean;
  className?: string;
  children?: React.ReactNode;
}

const CodeBlock: React.FC<CodeBlockProps> = ({ inline, className, children, ...props }) => {
  const match = /language-(\w+)/.exec(className || '');
  const language = match ? match[1] : 'text';
  const codeString = String(children).replace(/\n$/, '');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(codeString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (inline) {
    return (
      <code className="bg-gray-800 text-green-300 px-1 py-0.5 rounded text-sm font-mono" {...props}>
        {children}
      </code>
    );
  }

  return (
    <div className="my-4 rounded-lg overflow-hidden border border-gray-700 bg-[#1e1e1e] shadow-[0_4px_20px_rgba(0,0,0,0.5)]">
      {/* Code Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-[#2d2d2d] border-b border-gray-700 select-none">
        <div className="flex items-center gap-3">
          {/* Window Controls Decoration */}
          <div className="flex gap-1.5 opacity-70 hover:opacity-100 transition-opacity">
            <div className="w-3 h-3 rounded-full bg-[#ff5f56]" /> {/* Close */}
            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" /> {/* Minimize */}
            <div className="w-3 h-3 rounded-full bg-[#27c93f]" /> {/* Maximize */}
          </div>
          {/* Language Label */}
          <span className="ml-2 text-xs font-bold text-blue-400 uppercase font-mono tracking-wider">
            {language}
          </span>
        </div>
        
        {/* Copy Button */}
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white transition-all bg-gray-800 hover:bg-gray-700 border border-gray-700 px-2 py-1 rounded"
          title="Nusxalash"
        >
          {copied ? (
            <>
              <Check size={14} className="text-green-500" />
              <span className="text-green-500 font-medium">Nusxalandi</span>
            </>
          ) : (
            <>
              <Copy size={14} />
              <span>Nusxalash</span>
            </>
          )}
        </button>
      </div>

      {/* Code Content */}
      <div className="text-sm font-mono leading-relaxed overflow-x-auto">
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          customStyle={{ margin: 0, padding: '1.25rem', background: 'transparent', fontSize: '13px' }}
          wrapLines={true}
          showLineNumbers={true}
          lineNumberStyle={{ minWidth: '3em', paddingRight: '1em', color: '#606060', textAlign: 'right', borderRight: '1px solid #404040', marginRight: '1em' }}
          PreTag="div"
          {...props}
        >
          {codeString}
        </SyntaxHighlighter>
      </div>
    </div>
  );
};

export default CodeBlock;