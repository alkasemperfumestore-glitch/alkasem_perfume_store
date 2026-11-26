import React from 'react';
import { useAppState } from '../hooks/useAppState';
import { products } from '../data/products';
import { T, formatCurrency } from '../utils/helpers';

interface FavoritesModalProps {
  isVisible: boolean;
  onClose: () => void;
  onProductDetail: (id: number) => void;
  onToggleFavorite: (id: number) => void;
}

// نافذة المفضلة الجانبية: عرض المنتجات المحفوظة مع خيار التفاصيل والحذف
const FavoritesModal: React.FC<FavoritesModalProps> = ({ 
  isVisible, 
  onClose, 
  onProductDetail, 
  onToggleFavorite 
}) => {
  const { state } = useAppState();

  if (!isVisible) return null;

  // تحويل معرفات المفضلة إلى بيانات المنتجات
  const favoriteItems = state.favorites
    .map(id => products.find(p => p.id === id))
    .filter(Boolean);

  // حالة المفضلة الفارغة
  if (favoriteItems.length === 0) {
    return (
      <div className="favorites-modal fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-gray-800 shadow-2xl z-50 transform favorites-visible">
        <div className="flex flex-col h-full p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">{T('favoritesTitle', state.lang)}</h2>
            <button onClick={onClose} className="text-2xl">
              <i className="fas fa-times"></i>
            </button>
          </div>
          <div className="flex-grow flex flex-col items-center justify-center text-center">
            <i className="fas fa-heart-broken text-6xl text-gray-300 dark:text-gray-600 mb-4"></i>
            <p className="text-lg text-gray-500">{T('emptyFavorites', state.lang)}</p>
            <button onClick={onClose} className="mt-6 btn-gold font-bold py-2 px-6 rounded-lg">
              {T('continueShopping', state.lang)}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="favorites-modal fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-gray-800 shadow-2xl z-50 transform favorites-visible">
      <div className="flex flex-col h-full">
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
          <h2 className="text-2xl font-bold">{T('favoritesTitle', state.lang)}</h2>
          <button onClick={onClose} className="text-2xl">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-4 space-y-4">
          {favoriteItems.map(item => (
            <div key={item!.id} className="flex items-center gap-3 sm:gap-4">
              <img 
                src={item!.image} 
                alt={item![`name_${state.lang}`]} 
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-md object-cover flex-shrink-0"
                onError={(e) => {
                  e.currentTarget.src = 'https://placehold.co/600x600/111827/D4AF37?text=Image+Error';
                }}
              />
              <div className="flex-grow min-w-0">
                <h4 className="font-semibold truncate">{item![`name_${state.lang}`]}</h4>
                <p className="text-sm text-gray-500">
                  {formatCurrency(item!.price_usd, state.currency, state.exchangeRate)}
                </p>
              </div>
              <button 
                onClick={() => onProductDetail(item!.id)}
                className="btn-outline-gold px-3 py-1 rounded-lg text-sm whitespace-nowrap"
              >
                {T('viewProduct', state.lang)}
              </button>
              <button 
                onClick={() => onToggleFavorite(item!.id)}
                className="text-red-500 text-lg flex-shrink-0"
              >
                <i className="fas fa-trash-alt"></i>
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FavoritesModal;