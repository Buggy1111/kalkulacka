import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
}) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIsMobile = () => setIsMobile(window.innerWidth < 640);
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeClasses = {
    sm: 'w-full max-w-sm sm:max-w-md',
    md: 'w-full max-w-lg sm:max-w-xl',
    lg: 'w-full max-w-2xl lg:max-w-3xl',
    xl: 'w-full max-w-4xl lg:max-w-5xl',
  };

  return (
    <div className={`fixed inset-0 z-50 ${isMobile ? 'overflow-y-auto' : ''}`}>
      <div className={isMobile ? "flex min-h-screen items-center justify-center p-4" : ""}>
        <div 
          className={`${isMobile ? 'relative w-full max-w-lg mx-auto' : 'absolute'} bg-white rounded-2xl sm:rounded-3xl shadow-2xl ${!isMobile ? sizeClasses[size] : ''} ${!isMobile ? 'max-h-[calc(100vh-6rem)]' : ''} border border-gray-200 ${!isMobile ? 'overflow-hidden' : ''}`} 
          style={isMobile ? {} : { 
            top: '-5vh', 
            left: '50%', 
            transform: 'translateX(-50%)', 
            margin: '0 1rem' 
          }}
        >
          {title && (
            <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 rounded-t-2xl sm:rounded-t-3xl px-4 sm:px-6 md:px-8 py-4 sm:py-6 flex items-center justify-between">
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-white">{title}</h2>
              <button onClick={onClose} className="rounded-lg sm:rounded-xl p-1.5 sm:p-2 bg-white/20 hover:bg-white/30 transition-all duration-200">
                <X size={20} className="sm:w-6 sm:h-6 text-white" />
              </button>
            </div>
          )}
          <div className={`p-4 sm:p-6 md:p-8 ${!isMobile ? 'max-h-[calc(100vh-12rem)] overflow-y-auto' : ''} overflow-x-hidden`}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};