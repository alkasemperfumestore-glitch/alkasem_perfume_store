import React from 'react';
import { useAppState } from '../hooks/useAppState';
import { T } from '../utils/helpers';

interface MobileMenuProps {
  isVisible: boolean;
  onPageChange: (page: string) => void;
  onClose: () => void;
}

// القائمة المنسدلة للجوال: الصفحات والسمة واللغة والعملة
const MobileMenu: React.FC<MobileMenuProps> = ({ isVisible, onPageChange, onClose }) => {
  const { state, applyTheme, changeLanguage, updateState } = useAppState();

  const pages = ['perfumes', 'oils', 'accessories', 'other', 'about', 'stats'];

  // اختيار صفحة ثم إغلاق القائمة
  const handlePageChange = (page: string) => {
    onPageChange(page);
    onClose();
  };

  // القائمة مخفية حتى يفتحها المستخدم
  if (!isVisible) return null;

  return (
    <div className="lg:hidden absolute top-full left-0 right-0 z-50 max-h-[calc(100vh-4rem)] overflow-y-auto bg-white dark:bg-gray-800 shadow-lg">
      <div className="p-4 flex flex-col items-center gap-4">
        {pages.map(page => (
          <button
            key={page}
            onClick={() => handlePageChange(page)}
            className={`text-lg w-full text-center py-2 rounded-md ${
              state.currentPage === page 
                ? 'font-bold bg-yellow-500/10 text-yellow-600' 
                : 'hover:bg-gray-100 dark:hover:bg-gray-700'
            }`}
          >
            {T('nav' + page.charAt(0).toUpperCase() + page.slice(1), state.lang)}
          </button>
        ))}

        <div className="border-t border-gray-200 dark:border-gray-700 w-full my-2"></div>

        <div className="flex justify-center gap-6 w-full">
          <button 
            onClick={() => applyTheme(state.theme === 'light' ? 'dark' : 'light')}
            className="text-xl"
          >
            <i className={`fas ${state.theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i> {T('theme', state.lang)}
          </button>

          <button 
            onClick={() => changeLanguage(state.lang === 'ar' ? 'en' : 'ar')}
            className="text-xl"
          >
            <i className="fas fa-globe"></i> {state.lang === 'ar' ? 'EN' : 'AR'}
          </button>

          <button 
            onClick={() => updateState({ currency: state.currency === 'usd' ? 'syp' : 'usd' })}
            className="text-xl"
          >
            <i className="fas fa-dollar-sign"></i> {state.currency === 'usd' ? 'SYP' : 'USD'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MobileMenu;