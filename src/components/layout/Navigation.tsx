import React from 'react';
import { Calculator, Package, BookOpen, Settings, LogOut, User } from 'lucide-react';

interface NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  currentUser?: string | null;
  onLogout?: () => void;
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onTabChange, currentUser, onLogout }) => {
  const tabs = [
    { id: 'calculator', label: 'Kalkulačka', icon: Calculator },
    { id: 'ingredients', label: 'Suroviny', icon: Package },
    { id: 'recipes', label: 'Recepty', icon: BookOpen },
    { id: 'settings', label: 'Nastavení', icon: Settings },
  ];

  return (
    <nav className="bg-white/80 backdrop-blur-md shadow-lg border-b border-white/20">
      <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row items-center justify-between h-auto sm:h-20 py-3 sm:py-0 gap-4 sm:gap-0">
          <div className="flex items-center justify-center sm:justify-start">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-br from-pink-400 to-blue-600 rounded-xl blur opacity-75"></div>
                <div className="relative p-3 bg-gradient-to-br from-pink-500 via-purple-500 to-blue-600 rounded-xl shadow-lg">
                  <Calculator className="text-white" size={28} />
                </div>
              </div>
              <div className="text-center sm:text-left">
                <h1 className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 bg-clip-text text-transparent">
                  Kalkulačka pro pečení
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 mt-0.5">Profesionální nástroj pro cukráře</p>
              </div>
            </div>
          </div>
          
          <div className="flex flex-wrap justify-center sm:justify-end gap-1 sm:gap-2 items-center">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`
                    relative px-3 sm:px-4 md:px-6 py-2 sm:py-3 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold transition-all duration-300
                    flex items-center gap-1 sm:gap-3 group overflow-hidden
                    ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-purple-500 to-blue-600 text-white shadow-lg shadow-purple-500/25 transform scale-105'
                        : 'text-gray-600 hover:bg-gradient-to-r hover:from-purple-50 hover:to-blue-50 hover:text-purple-600 hover:shadow-md'
                    }
                  `}
                >
                  <div className="relative z-10 flex items-center gap-1 sm:gap-3">
                    <Icon size={16} className="sm:w-5 sm:h-5" />
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span className="sm:hidden text-xs">{tab.label.substring(0, 4)}</span>
                  </div>
                  {activeTab !== tab.id && (
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-blue-600 opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                  )}
                </button>
              );
            })}
            
            {currentUser && (
              <>
                <div className="hidden sm:block h-8 w-px bg-gray-300 mx-2"></div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 px-3 py-2 bg-purple-50 rounded-lg">
                    <User size={16} className="text-purple-600" />
                    <span className="text-sm font-medium text-purple-700">{currentUser}</span>
                  </div>
                  <button
                    onClick={onLogout}
                    className="px-3 py-2 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 transition-colors duration-200 flex items-center gap-2"
                    title="Odhlásit se"
                  >
                    <LogOut size={16} />
                    <span className="hidden sm:inline text-sm font-medium">Odhlásit</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};