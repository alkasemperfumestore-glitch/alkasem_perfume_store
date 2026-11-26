import React, { useState } from 'react';
import { useAppState } from '../hooks/useAppState';
import { products } from '../data/products';
import { T, formatCurrency } from '../utils/helpers';

interface ProductModalProps {
  isVisible: boolean;
  onClose: () => void;
  onToggleFavorite: (id: number) => void;
}

// نافذة تفاصيل المنتج: صورة ووصف وإضافة للسلة والمفضلة وكتابة التقييمات ومراجعتها
const ProductModal: React.FC<ProductModalProps> = ({ isVisible, onClose, onToggleFavorite }) => {
  const { state, updateState, saveCart, saveReviews } = useAppState();
  // بيانات نموذج التقييم الجديد
  const [reviewForm, setReviewForm] = useState({
    author: '',
    rating: 0,
    comment: ''
  });

  // تظهر النافذة فقط عند اختيار منتج
  if (!isVisible || !state.productDetailId) return null;

  const product = products.find(p => p.id === state.productDetailId);
  if (!product) return null;

  const productReviews = state.reviews[product.id] || [];
  const isFavorite = state.favorites.includes(product.id);

  // إضافة المنتج للسلة، أو زيادة كميته إن كان موجوداً
  const handleAddToCart = () => {
    const newCart = [...state.cart];
    const existingItem = newCart.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity++;
    } else {
      newCart.push({ id: product.id, quantity: 1 });
    }
    
    saveCart(newCart);
    onClose();
  };

  // التحقق من الحقول ثم إضافة التقييم إلى القائمة
  const handleSubmitReview = () => {
    if (!reviewForm.author || !reviewForm.comment || reviewForm.rating === 0) {
      alert(state.lang === 'ar' ? 'يرجى ملء جميع حقول التقييم.' : 'Please fill all review fields.');
      return;
    }

    const newReviews = { ...state.reviews };
    if (!newReviews[product.id]) {
      newReviews[product.id] = [];
    }
    
    // أحدث التقييمات تظهر أولاً
    newReviews[product.id].unshift({
      author: reviewForm.author,
      rating: reviewForm.rating,
      comment: reviewForm.comment
    });

    saveReviews(newReviews);
    setReviewForm({ author: '', rating: 0, comment: '' });
  };

  return (
    <div className="modal fixed inset-0 z-50 flex items-center justify-center p-4 transform scale-95 modal-visible">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col animate-slide-up">
        <button 
          onClick={onClose}
          className={`absolute top-4 ${
            state.lang === 'ar' ? 'left-4' : 'right-4'
          } text-2xl text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 z-10`}
        >
          <i className="fas fa-times"></i>
        </button>

        <div className="flex flex-col md:flex-row flex-grow overflow-hidden">
          <div className="w-full md:w-1/2 p-4 flex-shrink-0">
            <img 
              src={product.image} 
              alt={product[`name_${state.lang}`]} 
              className="w-full h-48 sm:h-64 md:h-full object-contain rounded-lg"
              onError={(e) => {
                e.currentTarget.src = 'https://placehold.co/600x600/111827/D4AF37?text=Image+Error';
              }}
            />
          </div>

          <div className="w-full md:w-1/2 p-4 sm:p-6 flex flex-col overflow-y-auto">
            <h2 className="text-2xl sm:text-3xl font-bold mb-1">
              {product[`name_${state.lang}`]}
            </h2>
            <h3 className="text-lg sm:text-xl font-semibold text-gray-500 dark:text-gray-400 mb-2">
              {product[`designer_${state.lang}`]}
            </h3>

            <div className="flex items-center my-2 text-yellow-400">
              {[...Array(5)].map((_, i) => (
                <i 
                  key={i}
                  className={`fa-solid fa-star ${
                    i < product.rating ? '' : 'text-gray-300'
                  }`}
                />
              ))}
              <span className="text-sm text-gray-500 dark:text-gray-400 mx-2">
                {product.rating}.0 ({product.reviews} {T('reviews', state.lang)})
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between my-4 gap-3">
              <div className="flex items-center gap-3 flex-wrap">
                <p className="text-2xl sm:text-3xl font-semibold gold-gradient-text">
                  {formatCurrency(product.price_usd, state.currency, state.exchangeRate)}
                </p>
                {product.size_ml && (
                  <span className="text-sm font-semibold text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded-full whitespace-nowrap">
                    {product.size_ml} {state.lang === 'ar' ? 'مل' : 'ml'}
                  </span>
                )}
              </div>
              <button
                onClick={() => onToggleFavorite(product.id)}
                className={`flex items-center justify-center gap-2 px-4 py-2 rounded-full border-2 transition-all duration-300 ${
                  isFavorite
                    ? 'border-red-500 bg-red-500 text-white shadow-md'
                    : 'border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-300 hover:border-red-500 hover:text-red-500'
                }`}
              >
                <i className={`${isFavorite ? 'fas' : 'far'} fa-heart`}></i>
                <span className="text-sm font-semibold whitespace-nowrap">
                  {isFavorite
                    ? (state.lang === 'ar' ? 'في المفضلة' : 'In Favorites')
                    : (state.lang === 'ar' ? 'أضف للمفضلة' : 'Add to Favorites')}
                </span>
              </button>
            </div>

            <h4 className="font-bold text-lg mb-2">{T('description', state.lang)}</h4>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              {product[`desc_${state.lang}`]}
            </p>

            <button 
              onClick={handleAddToCart}
              className="w-full btn-gold font-bold py-3 px-4 rounded-lg text-lg mb-6"
            >
              <i className="fas fa-cart-plus mr-2"></i> {T('addToCart', state.lang)}
            </button>

            <div className="border-t dark:border-gray-700 pt-4">
              <h4 className="text-xl font-semibold mb-4">{T('addReview', state.lang)}</h4>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder={T('yourName', state.lang)}
                  value={reviewForm.author}
                  onChange={(e) => setReviewForm({ ...reviewForm, author: e.target.value })}
                  className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
                />

                <div className="rating-stars">
                  {[5, 4, 3, 2, 1].map(star => (
                    <React.Fragment key={star}>
                      <input
                        type="radio"
                        id={`star${star}`}
                        name="rating"
                        value={star}
                        checked={reviewForm.rating === star}
                        onChange={(e) => setReviewForm({ ...reviewForm, rating: parseInt(e.target.value) })}
                      />
                      <label htmlFor={`star${star}`} title={`${star} stars`}>★</label>
                    </React.Fragment>
                  ))}
                </div>

                <textarea
                  placeholder={T('yourComment', state.lang)}
                  rows={3}
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                  className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
                />

                <button 
                  onClick={handleSubmitReview}
                  className="w-full btn-outline-gold font-bold py-2 rounded-lg"
                >
                  {T('submitReview', state.lang)}
                </button>
              </div>
            </div>

            <div className="border-t dark:border-gray-700 pt-4 mt-6">
              <h4 className="text-xl font-semibold mb-4">{T('customerReviews', state.lang)}</h4>
              <div className="space-y-4">
                {productReviews.length > 0 ? (
                  productReviews.map((review, index) => (
                    <div key={index} className="bg-gray-50 dark:bg-gray-700/50 p-3 rounded-lg">
                      <div className="flex items-center mb-1">
                        <span className="font-bold mr-4">{review.author}</span>
                        <div className="text-yellow-400">
                          {[...Array(5)].map((_, i) => (
                            <i 
                              key={i}
                              className={`fa-solid fa-star text-sm ${
                                i < review.rating ? '' : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-gray-600 dark:text-gray-300 text-sm">{review.comment}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500">{T('noReviews', state.lang)}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductModal;