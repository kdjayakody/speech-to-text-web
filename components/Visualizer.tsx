import React from 'react';

interface VisualizerProps {
  isActive: boolean;
}

const Visualizer: React.FC<VisualizerProps> = ({ isActive }) => {
  return (
    <div className="flex items-center justify-center gap-1 h-12 w-full max-w-[200px]">
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className={`w-2 bg-gradient-to-t from-blue-500 to-cyan-400 rounded-full transition-all duration-300 ease-in-out ${
            isActive ? 'animate-pulse' : 'h-2 opacity-30'
          }`}
          style={{
            height: isActive ? `${Math.random() * 100}%` : '8px',
            animationDelay: `${i * 0.1}s`,
            animationDuration: '0.8s'
          }}
        />
      ))}
    </div>
  );
};

export default Visualizer;
