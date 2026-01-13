import React, { useState, useEffect } from 'react';

interface TypewriterEffectProps {
  text: string;
  speed?: number;
  onComplete?: () => void;
  className?: string;
}

const TypewriterEffect: React.FC<TypewriterEffectProps> = ({ text, speed = 20, onComplete, className }) => {
  const [displayedText, setDisplayedText] = useState('');
  
  // If the text is already long (likely streamed), we don't want to re-type the whole thing every render if it updates fast.
  // However, for static messages or the final chunk, this visual is nice.
  // For a chat bot, usually, we just display what we have. 
  // This component will be used for specific "system" messages.

  useEffect(() => {
    let i = 0;
    setDisplayedText('');
    const timer = setInterval(() => {
      if (i < text.length) {
        setDisplayedText((prev) => prev + text.charAt(i));
        i++;
      } else {
        clearInterval(timer);
        if (onComplete) onComplete();
      }
    }, speed);

    return () => clearInterval(timer);
  }, [text, speed, onComplete]);

  return <span className={className}>{displayedText}</span>;
};

export default TypewriterEffect;