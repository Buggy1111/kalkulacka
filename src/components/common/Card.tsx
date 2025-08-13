import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  className = '', 
  padding = 'md' 
}) => {
  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  };

  return (
    <div className={`
      relative bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl 
      border border-white/20 hover:shadow-2xl transition-all duration-300
      hover:bg-white/80 hover:border-white/30 group
      ${paddingClasses[padding]} ${className}
    `.trim()}>
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent rounded-2xl"></div>
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};