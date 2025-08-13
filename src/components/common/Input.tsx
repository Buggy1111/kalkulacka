import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, leftIcon, rightIcon, className = '', ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {label}
          </label>
        )}
        <div className="relative group">
          {leftIcon && (
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none z-10">
              <span className="text-purple-400 group-focus-within:text-purple-600 transition-colors duration-200">{leftIcon}</span>
            </div>
          )}
          <input
            ref={ref}
            className={`
              block w-full rounded-xl border-2 border-gray-200 bg-white/70 backdrop-blur-sm
              shadow-sm focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 
              transition-all duration-300 hover:bg-white/80 hover:border-gray-300
              placeholder:text-gray-400
              ${leftIcon ? 'pl-12' : 'pl-4'} ${rightIcon ? 'pr-12' : 'pr-4'} py-3
              ${error ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' : ''} 
              ${className}
            `.trim()}
            {...props}
          />
          {rightIcon && (
            <div className="absolute inset-y-0 right-0 pr-4 flex items-center z-10">
              <span className="text-purple-400 group-focus-within:text-purple-600 transition-colors duration-200">{rightIcon}</span>
            </div>
          )}
          <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-purple-500/5 to-blue-500/5 opacity-0 group-focus-within:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
        </div>
        {error && (
          <p className="mt-2 text-sm text-red-600 font-medium">{error}</p>
        )}
        {helperText && !error && (
          <p className="mt-2 text-sm text-gray-500">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';