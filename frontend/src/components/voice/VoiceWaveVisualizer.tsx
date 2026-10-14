import React from 'react';

export interface VoiceWaveVisualizerProps {
  isListening?: boolean;
  isSpeaking?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const VoiceWaveVisualizer: React.FC<VoiceWaveVisualizerProps> = ({
  isListening = false,
  isSpeaking = false,
  size = 'md',
  className = '',
}) => {
  const heights = isListening
    ? ['h-5 animate-pulse', 'h-8 animate-bounce', 'h-10 animate-pulse', 'h-7 animate-bounce', 'h-4 animate-pulse']
    : isSpeaking
    ? ['h-6 animate-bounce', 'h-9 animate-pulse', 'h-7 animate-bounce', 'h-10 animate-pulse', 'h-5 animate-bounce']
    : ['h-2', 'h-3', 'h-2', 'h-3', 'h-2'];

  const barColors = [
    'bg-craft-primary',
    'bg-craft-secondary',
    'bg-craft-gold',
    'bg-craft-primary',
    'bg-craft-secondary',
  ];

  const containerHeights = {
    sm: 'h-6 gap-1',
    md: 'h-10 gap-1.5',
    lg: 'h-14 gap-2',
  };

  return (
    <div
      className={`flex items-center justify-center ${containerHeights[size]} ${className}`}
      aria-label={
        isListening
          ? 'Listening to microphone'
          : isSpeaking
          ? 'Speaking audio response'
          : 'Microphone idle'
      }
    >
      {heights.map((anim, idx) => (
        <span
          key={idx}
          className={`w-1 rounded-full transition-all duration-200 ${barColors[idx]} ${anim}`}
          style={{ animationDelay: `${idx * 0.12}s` }}
        />
      ))}
    </div>
  );
};
