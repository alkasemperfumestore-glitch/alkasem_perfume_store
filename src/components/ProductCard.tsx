import React from 'react';
import { Product } from '../data/products';
import { useAppState } from '../hooks/useAppState';
import { T, formatCurrency } from '../utils/helpers';

interface ProductCardProps {
  product: Product;
  onProductDetail: (id: number) => void;
  onToggleFavorite: (id: number) => void;
}

// بطاقة المنتج: صورة واسم وسعر وتقييم وأزرار للتفاصيل والمفضلة
const ProductCard: React.FC<ProductCardProps> = ({ 
  product, 
  onProductDetail, 
  onToggleFavorite 
}) => {
  const { state } = useAppState();

  // لتلوين زر القلب إذا كان المنتج في المفضلة
  const isFavorite = state.favorites.includes(product.id);

  return (
    <div className="product-card bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden group">
      <div className="overflow-hidden relative">
        <img 
          src={product.image} 
          alt={product[`name_${state.lang}`]} 
          className="w-full h-48 md:h-64 object-cover product-image cursor-pointer" 
          onClick={() => onProductDetail(product.id)}
          onError={(e) => {
            e.currentTarget.src = 'https://placehold.co/600x600/111827/D4AF37?text=Image+Error';
          }}
        />
        
        <button 
          onClick={() => onToggleFavorite(product.id)}
          className={`absolute top-3 right-3 text-2xl transition-all duration-300 ${
            isFavorite ? 'text-red-500 bg-white/90 rounded-full p-1.5 shadow-md' : 'text-white/70 hover:text-red-500'
          }`}
        >
          <i className="fas fa-heart"></i>
        </button>

        {product.badge && (
          <span className={`product-badge badge-${product.badge}`}>
            {T('badge' + product.badge.charAt(0).toUpperCase() + product.badge.slice(1), state.lang)}
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col">
        <h3 className="text-md md:text-lg font-bold truncate text-gray-800 dark:text-white">
          {product[`name_${state.lang}`]}
        </h3>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
          {product[`designer_${state.lang}`]}
        </p>

        {product.tags && product.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 my-2">
            {product.tags.map(tag => (
              <span 
                key={tag}
                className="text-xs font-semibold bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-2 py-0.5 rounded-full"
              >
                {T(tag, state.lang)}
              </span>
            ))}
          </div>
        )}

        <div className="flex items-center text-yellow-400">
          {[...Array(5)].map((_, i) => (
            <i 
              key={i}
              className={`fa-solid fa-star text-sm ${
                i < product.rating ? '' : 'text-gray-300 dark:text-gray-600'
              }`}
            />
          ))}
          <span className="text-xs text-gray-500 dark:text-gray-400 mx-2">
            ({product.reviews})
          </span>
        </div>

        <div className="flex items-end justify-between gap-2 mt-1 mb-3">
          <div className="flex items-center gap-2">
            <p className="text-lg font-semibold gold-gradient-text">
              {formatCurrency(product.price_usd, state.currency, state.exchangeRate)}
            </p>
            {product.size_ml && (
              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded-full whitespace-nowrap">
                {product.size_ml} {state.lang === 'ar' ? 'مل' : 'ml'}
              </span>
            )}
          </div>
        </div>

        <button 
          onClick={() => onProductDetail(product.id)}
          className="w-full mt-auto btn-outline-gold font-bold py-2 px-4 rounded-lg text-sm"
        >
          <i className="fas fa-eye mr-2"></i> {T('viewProduct', state.lang)}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;