import React, { useState } from 'react';
import { useAppState } from '../hooks/useAppState';
import { products } from '../data/products';
import { T, formatCurrency } from '../utils/helpers';
import { placeOrder, OrderItemInput } from '../utils/orders';
import { buildInvoiceMessage, buildWhatsAppUrl, formatInvoiceCode } from '../utils/invoice';

interface CartModalProps {
  isVisible: boolean;
  onClose: () => void;
}

// نافذة سلة التسوق الجانبية: عرض المنتجات والكميات وبيانات العميل وإرسال الطلب عبر واتساب
const CartModal: React.FC<CartModalProps> = ({ isVisible, onClose }) => {
  const { state, saveCart } = useAppState();
  const [customerInfo, setCustomerInfo] = useState({
    name: '',
    phone: '',
    address: ''
  });
  // رسالة الخطأ عند نقص بيانات النموذج
  const [formError, setFormError] = useState('');
  // يمنع إرسال الطلب مرتين أثناء الحفظ
  const [isSubmitting, setIsSubmitting] = useState(false);
  // الطلب المحفوظ بانتظار فتح واتساب، ويحتوي رقم الفاتورة ورابط الرسالة
  const [sentInvoice, setSentInvoice] = useState<{ code: string; url: string } | null>(null);

  // لا تُعرض النافذة إذا كانت مغلقة
  if (!isVisible) return null;

  // ربط عناصر السلة ببيانات المنتجات، وتجاهل المنتجات المحذوفة
  const validCartItems = state.cart
    .map(item => {
      const product = products.find(p => p.id === item.id);
      return product ? { ...product, quantity: item.quantity } : null;
    })
    .filter(Boolean);

  // الإجمالي بالدولار قبل التحويل
  const total = validCartItems.reduce((sum, item) => sum + (item!.price_usd * item!.quantity), 0);

  // زيادة أو تقليل الكمية، وحذف المنتج إذا وصلت الكمية إلى الصفر
  const handleQuantityChange = (productId: number, change: number) => {
    const newCart = [...state.cart];
    const item = newCart.find(item => item.id === productId);
    
    if (item) {
      item.quantity += change;
      if (item.quantity <= 0) {
        const index = newCart.findIndex(i => i.id === productId);
        newCart.splice(index, 1);
      }
      saveCart(newCart);
    }
  };

  // حذف المنتج من السلة نهائياً
  const handleRemoveFromCart = (productId: number) => {
    const newCart = state.cart.filter(item => item.id !== productId);
    saveCart(newCart);
  };

  // التحقق من البيانات، ثم حفظ الطلب للحصول على رقم الفاتورة، ثم فتح واتساب برسالة الفاتورة
  const handleCheckout = async () => {
    const errors = [];
    if (!customerInfo.name) errors.push(T('fullName', state.lang));
    if (!customerInfo.phone) errors.push(T('phone', state.lang));
    if (!customerInfo.address) errors.push(T('address', state.lang));

    if (errors.length > 0) {
      setFormError((state.lang === 'ar' ? 'يرجى ملء الحقول: ' : 'Please fill in: ') + errors.join(', '));
      return;
    }

    setFormError('');

    setIsSubmitting(true);
    try {
      const items: OrderItemInput[] = validCartItems.map(item => ({
        id: item!.id,
        name: item!.name_ar,
        designer: item!.designer_ar,
        sizeMl: item!.size_ml,
        quantity: item!.quantity,
        unitPriceUsd: item!.price_usd,
      }));
      const order = {
        name: customerInfo.name.trim(),
        phone: customerInfo.phone.trim(),
        address: customerInfo.address.trim(),
        items,
        totalUsd: total,
      };

      const invoiceNumber = await placeOrder(order);
      const message = buildInvoiceMessage({
        invoiceNumber,
        order,
        currency: state.currency,
        exchangeRate: state.exchangeRate,
        date: new Date(),
      });
      const whatsappUrl = buildWhatsAppUrl(message);
      setSentInvoice({ code: formatInvoiceCode(invoiceNumber), url: whatsappUrl });
      window.open(whatsappUrl, '_blank');
    } catch {
      setFormError(state.lang === 'ar' ? 'تعذر إرسال الطلب، يرجى المحاولة مرة أخرى.' : 'Could not send your order, please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // حالة السلة الفارغة
  if (validCartItems.length === 0) {
    return (
      <div className="cart-modal fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-gray-800 shadow-2xl z-50 transform cart-visible">
        <div className="flex flex-col h-full p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold">{T('cartTitle', state.lang)}</h2>
            <button onClick={onClose} className="text-2xl">
              <i className="fas fa-times"></i>
            </button>
          </div>
          <div className="flex-grow flex flex-col items-center justify-center text-center">
            <i className="fas fa-shopping-bag text-6xl text-gray-300 dark:text-gray-600 mb-4"></i>
            <p className="text-lg text-gray-500">{T('emptyCart', state.lang)}</p>
            <button onClick={onClose} className="mt-6 btn-gold font-bold py-2 px-6 rounded-lg">
              {T('continueShopping', state.lang)}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // شاشة تأكيد الطلب بعد حفظه، مع زر مباشر لفتح واتساب إذا منع المتصفح الفتح التلقائي
  if (sentInvoice) {
    return (
      <div className="cart-modal fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-gray-800 shadow-2xl z-50 transform cart-visible">
        <div className="flex flex-col h-full p-6 items-center justify-center text-center gap-4">
          <i className="fas fa-check-circle text-6xl text-green-500"></i>
          <h2 className="text-2xl font-bold">{state.lang === 'ar' ? 'تم حفظ طلبك' : 'Your order is saved'}</h2>
          <p className="text-gray-500 dark:text-gray-400">{state.lang === 'ar' ? 'رقم الفاتورة' : 'Invoice number'}</p>
          <p className="text-3xl font-bold tracking-widest">{sentInvoice.code}</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 max-w-xs">
            {state.lang === 'ar'
              ? 'تم فتح واتساب ومعه تفاصيل الفاتورة. إذا لم تُفتح الصفحة تلقائياً، اضغط الزر أدناه.'
              : 'WhatsApp should open with your invoice. If it did not, press the button below.'}
          </p>
          <a
            href={sentInvoice.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold font-bold py-3 px-6 rounded-lg flex items-center gap-3 text-lg"
          >
            <i className="fab fa-whatsapp"></i>
            {state.lang === 'ar' ? 'فتح واتساب' : 'Open WhatsApp'}
          </a>
          <button onClick={() => setSentInvoice(null)} className="text-sm text-gray-500 underline">
            {state.lang === 'ar' ? 'العودة إلى السلة' : 'Back to cart'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-modal fixed top-0 right-0 h-full w-full max-w-md bg-white dark:bg-gray-800 shadow-2xl z-50 transform cart-visible">
      <div className="flex flex-col h-full">
        <div className="flex justify-between items-center p-4 border-b dark:border-gray-700">
          <h2 className="text-2xl font-bold">{T('cartTitle', state.lang)}</h2>
          <button onClick={onClose} className="text-2xl">
            <i className="fas fa-times"></i>
          </button>
        </div>

        <div className="flex-grow overflow-y-auto p-4 space-y-4">
          {validCartItems.map(item => (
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
                <div className="flex items-center mt-2">
                  <button 
                    onClick={() => handleQuantityChange(item!.id, -1)}
                    className="w-7 h-7 border rounded-full dark:border-gray-600 flex-shrink-0"
                  >
                    -
                  </button>
                  <span className="w-10 text-center">{item!.quantity}</span>
                  <button 
                    onClick={() => handleQuantityChange(item!.id, 1)}
                    className="w-7 h-7 border rounded-full dark:border-gray-600 flex-shrink-0"
                  >
                    +
                  </button>
                </div>
              </div>
              <button 
                onClick={() => handleRemoveFromCart(item!.id)}
                className="text-gray-400 hover:text-red-500 flex-shrink-0"
              >
                <i className="fas fa-trash-alt"></i>
              </button>
            </div>
          ))}
        </div>

        <div className="p-4 border-t dark:border-gray-700 space-y-4">
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">{T('customerInfo', state.lang)}</h3>
            <input
              type="text"
              placeholder={T('fullName', state.lang)}
              value={customerInfo.name}
              onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
              className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
            />
            <input
              type="tel"
              placeholder={T('phone', state.lang)}
              value={customerInfo.phone}
              onChange={(e) => setCustomerInfo({ ...customerInfo, phone: e.target.value })}
              className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
            />
            <input
              type="text"
              placeholder={T('address', state.lang)}
              value={customerInfo.address}
              onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}
              className="w-full p-2 border rounded bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
            />
          </div>

          <div className="space-y-2">
            <h3 className="text-lg font-semibold">{T('paymentMethod', state.lang)}</h3>
            <div className="flex gap-2">
              <button className="flex-1 p-2 border rounded-lg bg-gray-200 dark:bg-gray-600 border-yellow-500 dark:border-yellow-400 flex items-center justify-center gap-2 text-sm">
                <i className="fas fa-money-bill-wave"></i>
                {T('cashOnDelivery', state.lang)}
              </button>
              <button 
                className="flex-1 p-2 border rounded-lg text-gray-400 dark:text-gray-500 cursor-not-allowed flex items-center justify-center gap-2 text-sm" 
                disabled
              >
                <i className="fas fa-credit-card"></i>
                {T('creditCard', state.lang)}
              </button>
            </div>
          </div>

          <div className="flex justify-between items-center font-bold text-xl">
            <span>{T('total', state.lang)}:</span>
            <span>{formatCurrency(total, state.currency, state.exchangeRate)}</span>
          </div>

          {formError && (
            <div role="alert" className="text-red-600 dark:text-red-400 text-sm font-medium">{formError}</div>
          )}

          <button 
            onClick={handleCheckout}
            disabled={isSubmitting}
            className="w-full btn-gold font-bold py-3 rounded-lg flex items-center justify-center text-lg gap-3 disabled:opacity-60 disabled:cursor-wait"
          >
            <i className="fab fa-whatsapp"></i>
            {isSubmitting
              ? (state.lang === 'ar' ? 'جارٍ إرسال الطلب...' : 'Sending order...')
              : T('checkoutWhatsApp', state.lang)}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CartModal;
