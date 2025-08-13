import React, { useState, useRef, useEffect } from 'react';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  label?: string;
  error?: string;
  options: SelectOption[];
  value?: string;
  onChange?: (e: { target: { value: string } }) => void;
  className?: string;
  placeholder?: string;
  required?: boolean;
}

export const Select = React.forwardRef<HTMLDivElement, SelectProps>(
  ({ label, error, options, value, onChange, className = '', placeholder }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const [selectedLabel, setSelectedLabel] = useState('');
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const selected = options.find(opt => opt.value === value);
      setSelectedLabel(selected ? selected.label : '');
    }, [value, options]);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
          setIsOpen(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelect = (option: SelectOption) => {
      onChange?.({ target: { value: option.value } });
      setIsOpen(false);
    };

    return (
      <div className="w-full" ref={ref}>
        {label && (
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            {label}
          </label>
        )}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className={`
              block w-full rounded-xl border-2 border-gray-200 bg-white/70 backdrop-blur-sm
              shadow-sm focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 
              transition-all duration-300 hover:bg-white/80 hover:border-gray-300
              px-3 py-2 sm:px-4 sm:py-3 pr-8 sm:pr-10 text-left cursor-pointer
              text-sm sm:text-base
              ${error ? 'border-red-300 focus:ring-red-500/20 focus:border-red-500' : ''} 
              ${className}
            `.trim()}
          >
            <span className={selectedLabel ? 'text-gray-900' : 'text-gray-500'}>
              {selectedLabel || placeholder}
            </span>
            <div className="absolute inset-y-0 right-0 flex items-center pr-2 sm:pr-4 pointer-events-none">
              <svg 
                className={`h-4 w-4 sm:h-5 sm:w-5 text-purple-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} 
                viewBox="0 0 20 20" 
                fill="currentColor"
              >
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
          </button>

          {isOpen && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
              {options.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelect(option)}
                  className={`
                    w-full px-3 py-2 text-left text-sm hover:bg-purple-50 transition-colors duration-150
                    ${value === option.value ? 'bg-purple-100 text-purple-900 font-medium' : 'text-gray-900'}
                    ${option === options[0] ? 'rounded-t-xl' : ''}
                    ${option === options[options.length - 1] ? 'rounded-b-xl' : ''}
                  `}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
        {error && (
          <p className="mt-2 text-sm text-red-600 font-medium">{error}</p>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';