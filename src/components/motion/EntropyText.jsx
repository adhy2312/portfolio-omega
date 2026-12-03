import React, { useEffect, useState, useRef } from 'react';
import ns from '../../utils/nervousSystem';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%&*';

function calcEntropyText(targetText, progress) {
  const str = String(targetText || '');
  const resolvedCount = Math.floor(str.length * Math.min(1, Math.max(0, progress)));
  let out = '';
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (i < resolvedCount || ch === ' ') {
      out += ch;
    } else {
      out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
    }
  }
  return out;
}

export default function EntropyText({ text, className = '' }) {
  const [displayedText, setDisplayedText] = useState(text);
  const containerRef = useRef(null);
  const progressRef = useRef(0);
  const rafRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && progressRef.current < 1) {
        // Start quantum collapse
        const startEntropy = () => {
          progressRef.current += 0.02; // 50 frames to settle
          setDisplayedText(calcEntropyText(text, progressRef.current));

          if (progressRef.current < 1) {
            rafRef.current = requestAnimationFrame(startEntropy);
          } else {
            setDisplayedText(text); // Force final state to ensure correctness
          }
        };

        // Slight delay for dramatic effect based on performance tier
        setTimeout(() => {
          rafRef.current = requestAnimationFrame(startEntropy);
        }, ns.performanceTier >= 2 ? 100 : 300);

        observer.disconnect();
      }
    }, { threshold: 0.1 });

    if (containerRef.current) observer.observe(containerRef.current);

    return () => {
      cancelAnimationFrame(rafRef.current);
      observer.disconnect();
    };
  }, [text]);

  return (
    <span 
      ref={containerRef} 
      className={`entropy-text ${className}`} 
      style={{ fontFamily: progressRef.current < 1 ? "'Fira Code', monospace" : 'inherit' }}
    >
      {displayedText}
    </span>
  );
}
