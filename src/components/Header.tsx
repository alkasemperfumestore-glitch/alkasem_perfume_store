import React from 'react';
import { useAppState } from '../hooks/useAppState';
import { T } from '../utils/helpers';

interface HeaderProps {
  onPageChange: (page: string) => void;
  onToggleCart: () => void;
  onToggleFavorites: () => void;
  onToggleMobileMenu: () => void;
}

// الشريط العلوي: الشعار والتنقل للشاشات الكبيرة وأزرار السمة واللغة والعملة والمفضلة والسلة
const Header: React.FC<HeaderProps> = ({ 
  onPageChange, 
  onToggleCart, 
  onToggleFavorites, 
  onToggleMobileMenu 
}) => {
  const { state, applyTheme, changeLanguage, updateState } = useAppState();

  // عدد القطع في السلة (مجموع الكميات) وعدد المفضلة
  const cartItemCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const favoritesCount = state.favorites.length;

  // ترتيب صفحات التنقل
  const pages = ['perfumes', 'oils', 'accessories', 'other', 'about', 'stats'];

  return (
    <header className="bg-white/80 dark:bg-black/80 backdrop-blur-sm shadow-md transition-colors duration-500">
      <nav className="container mx-auto px-4 py-3 flex justify-between items-center gap-4">
        <h1 
          className="text-xl sm:text-2xl md:text-3xl font-bold gold-gradient-text cursor-pointer" 
          onClick={() => onPageChange('perfumes')}
        >
          {T('siteTitle', state.lang)}
        </h1>

        <div className="hidden lg:flex items-center gap-6 text-lg">
          {pages.map(page => (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={`pb-1 ${
                state.currentPage === page 
                  ? 'font-bold border-b-2 border-yellow-500' 
                  : 'text-gray-600 dark:text-gray-300 hover:text-yellow-600 dark:hover:text-yellow-400'
              }`}
            >
              {T('nav' + page.charAt(0).toUpperCase() + page.slice(1), state.lang)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 md:gap-4">
          <div className="hidden md:flex items-center gap-3">
            <button 
              onClick={() => applyTheme(state.theme === 'light' ? 'dark' : 'light')}
              className="text-xl text-gray-600 dark:text-gray-300 hover:text-yellow-500"
              title={T('theme', state.lang)}
            >
              <i className={`fas ${state.theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>

            <button 
              onClick={() => changeLanguage(state.lang === 'ar' ? 'en' : 'ar')}
              className="text-sm p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
              title={T('language', state.lang)}
            >
              <i className="fas fa-globe mr-1"></i> {state.lang.toUpperCase()}
            </button>

            <button 
              onClick={() => updateState({ currency: state.currency === 'usd' ? 'syp' : 'usd' })}
              className="text-sm p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
              title={T('currency', state.lang)}
            >
              <i className="fas fa-dollar-sign mr-1"></i> {state.currency.toUpperCase()}
            </button>
          </div>

          <button 
            onClick={onToggleFavorites}
            className="relative text-xl text-gray-600 dark:text-gray-300 hover:text-red-500"
          >
            <i className="fas fa-heart"></i>
            {favoritesCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {favoritesCount}
              </span>
            )}
          </button>

          <button 
            onClick={onToggleCart}
            className="relative text-xl text-gray-600 dark:text-gray-300 hover:text-yellow-500"
          >
            <i className="fas fa-shopping-bag"></i>
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                {cartItemCount}
              </span>
            )}
          </button>

          <button 
            onClick={onToggleMobileMenu}
            className="lg:hidden text-xl"
          >
            <i className="fas fa-bars"></i>
          </button>
        </div>
      </nav>
    </header>
  );
};

export default Header;