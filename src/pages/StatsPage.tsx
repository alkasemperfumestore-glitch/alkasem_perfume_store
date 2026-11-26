import React from 'react';
import { useAppState } from '../hooks/useAppState';
import { products } from '../data/products';
import { T } from '../utils/helpers';

// صفحة الإحصائيات: كل منتج مع متوسط تقييمه وعدد التقييمات وآخر التعليقات
const StatsPage: React.FC = () => {
  const { state } = useAppState();

  return (
    <div className="bg-white dark:bg-gray-800 p-6 md:p-10 rounded-lg shadow-lg animate-slide-up">
      <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center gold-gradient-text">
        {T('statsTitle', state.lang)}
      </h2>

      <div className="space-y-12">
        {products.map(product => {
          // التقييمات المحفوظة لهذا المنتج ومتوسطها
          const productReviews = state.reviews[product.id] || [];
          const totalRating = productReviews.reduce((sum, review) => sum + review.rating, 0);
          const avgRating = productReviews.length > 0 ? (totalRating / productReviews.length).toFixed(1) : 0;

          return (
            <div key={product.id} className="product-stat-card border-b dark:border-gray-700 pb-8">
              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 items-center">
                <img 
                  src={product.image} 
                  className="w-24 h-24 sm:w-32 sm:h-32 object-cover rounded-lg shadow-md flex-shrink-0"
                  onError={(e) => {
                    e.currentTarget.src = 'https://placehold.co/600x600/111827/D4AF37?text=Image+Error';
                  }}
                />
                <div className="flex-1 text-center sm:text-right rtl:sm:text-left">
                  <h3 className="text-xl sm:text-2xl font-bold">{product[`name_${state.lang}`]}</h3>
                  <p className="text-base sm:text-lg text-gray-500">{product[`designer_${state.lang}`]}</p>
                  <div className="flex items-center justify-center sm:justify-start my-2 text-yellow-400 text-lg sm:text-xl">
                    {[...Array(5)].map((_, i) => (
                      <i 
                        key={i}
                        className={`fa-solid fa-star ${
                          i < Math.round(parseFloat(avgRating.toString())) ? '' : 'text-gray-300 dark:text-gray-600'
                        }`}
                      />
                    ))}
                    <span className="text-base sm:text-lg text-gray-500 dark:text-gray-400 mx-2">
                      {avgRating} ({productReviews.length} {T('reviews', state.lang)})
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="text-lg sm:text-xl font-semibold mb-4">{T('customerReviews', state.lang)}:</h4>
                <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                  {productReviews.length > 0 ? (
                    productReviews.map((review, index) => (
                      <div key={index} className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg">
                        <div className="flex items-center mb-1 flex-wrap gap-2">
                          <span className="font-bold">{review.author}</span>
                          <div className="text-yellow-400">
                            {[...Array(5)].map((_, i) => (
                              <i 
                                key={i}
                                className={`fa-solid fa-star text-sm ${
                                  i < review.rating ? '' : 'text-gray-300 dark:text-gray-600'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-gray-600 dark:text-gray-300">{review.comment}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500">{T('noReviews', state.lang)}</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StatsPage;