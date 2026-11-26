import React from 'react';
import { useAppState } from '../hooks/useAppState';
import { T, formatCurrency } from '../utils/helpers';

interface ProductControlsProps {
  showFilters?: boolean;
  maxPrice: number;
  onPriceChange: (price: number) => void;
  onSortChange: (sort: string) => void;
  onFilterChange: (filter: string) => void;
}

// أدوات التحكم: فلاتر الوسوم (للعطور والزيوت فقط)، وشريط السعر، وقائمة الترتيب
const ProductControls: React.FC<ProductControlsProps> = ({
  showFilters = false,
  maxPrice,
  onPriceChange,
  onSortChange,
  onFilterChange
}) => {
  const { state } = useAppState();

  // الوسوم المتاحة للفلترة
  const tags = ['men', 'women', 'unisex', 'summer', 'winter', 'pheromone'];

  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md mb-10 flex flex-col gap-6">
      {showFilters && (
        <>
          <div className="classification-bar-container">
            <div className="classification-bar flex items-center gap-2 overflow-x-auto pb-2">
              <button
                onClick={() => onFilterChange('all')}
                className={`filter-btn flex-shrink-0 btn-outline-gold px-4 py-1 rounded-full ${
                  state.activeFilters.length === 0 ? 'bg-yellow-500 text-black' : ''
                }`}
              >
                {T('all', state.lang)}
              </button>
              
              {tags.map(tag => (
                <button
                  key={tag}
                  onClick={() => onFilterChange(tag)}
                  className={`filter-btn flex-shrink-0 btn-outline-gold px-4 py-1 rounded-full ${
                    state.activeFilters.includes(tag) ? 'bg-yellow-500 text-black' : ''
                  }`}
                >
                  {T(tag, state.lang)}
                </button>
              ))}
            </div>
          </div>
          <hr className="dark:border-gray-700" />
        </>
      )}

      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="w-full md:w-1/2">
          <label htmlFor="price-filter" className="block mb-2 font-semibold">
            {T('priceRange', state.lang)} 
            <span className="font-bold gold-gradient-text ml-2">
              {formatCurrency(state.maxPriceFilter, state.currency, state.exchangeRate)}
            </span>
          </label>
          <input
            type="range"
            id="price-filter"
            min="0"
            max={maxPrice}
            value={state.maxPriceFilter}
            onChange={(e) => onPriceChange(parseInt(e.target.value, 10))}
            className="w-full"
          />
        </div>

        <div className="relative min-w-[220px]">
          <select
            value={state.sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            className="w-full appearance-none bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-full py-2 px-4 pr-8 leading-tight focus:outline-none focus:border-yellow-500 cursor-pointer"
          >
            <option value="bestselling">{T('bestselling', state.lang)}</option>
            <option value="priceAsc">{T('priceAsc', state.lang)}</option>
            <option value="priceDesc">{T('priceDesc', state.lang)}</option>
            <option value="ratingDesc">{T('ratingDesc', state.lang)}</option>
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-700 dark:text-gray-300">
            <i className="fas fa-chevron-down text-xs"></i>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductControls;