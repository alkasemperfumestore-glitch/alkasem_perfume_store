import { T, formatCurrency } from './helpers';
import { OrderInput } from './orders';

const WHATSAPP_NUMBER = '963967306779';
const DIVIDER = '━━━━━━━━━━━━━━━━━━';

// رقم الفاتورة بصيغة INV-000042 ليظهر بشكل موحد في الرسالة وفي الشاشة
export const formatInvoiceCode = (invoiceNumber: number): string =>
  `INV-${String(invoiceNumber).padStart(6, '0')}`;

// نص الفاتورة المرسل عبر واتساب، ويعرض رقم الفاتورة التسلسلي وبيانات العميل والمنتجات والمجموع
export const buildInvoiceMessage = (params: {
  invoiceNumber: number;
  order: OrderInput;
  currency: 'syp' | 'usd';
  exchangeRate: number;
  date: Date;
}): string => {
  const { invoiceNumber, order, currency, exchangeRate, date } = params;
  const formatPrice = (usd: number) => formatCurrency(usd, currency, exchangeRate);
  const invoiceCode = formatInvoiceCode(invoiceNumber);
  const formattedDate = date.toLocaleString('ar-SY', { dateStyle: 'medium', timeStyle: 'short' });
  const totalQuantity = order.items.reduce((sum, item) => sum + item.quantity, 0);

  const itemBlocks = order.items.map((item, index) => {
    const size = item.sizeMl ? ` - ${item.sizeMl} مل` : '';
    return [
      `${index + 1}. *${item.name}*${size}`,
      `   ${item.designer}`,
      `   ${item.quantity} × ${formatPrice(item.unitPriceUsd)} = ${formatPrice(item.unitPriceUsd * item.quantity)}`,
    ].join('\n');
  });

  return [
    `*${T('siteTitle', 'ar')} - فاتورة طلب*`,
    DIVIDER,
    `*رقم الفاتورة:* ${invoiceCode}`,
    `*التاريخ:* ${formattedDate}`,
    DIVIDER,
    '*بيانات العميل*',
    `الاسم: ${order.name}`,
    `الهاتف: ${order.phone}`,
    `العنوان: ${order.address}`,
    DIVIDER,
    '*المنتجات*',
    itemBlocks.join('\n\n'),
    DIVIDER,
    `*عدد القطع:* ${totalQuantity}`,
    `*المجموع:* ${formatPrice(order.totalUsd)}`,
    `*طريقة الدفع:* ${T('cashOnDelivery', 'ar')}`,
    DIVIDER,
    '_شكراً لثقتكم بنا_',
  ].join('\n');
};

// رابط واتساب الذي يفتح المحادثة مع المتجر ومعه نص الفاتورة جاهزاً
export const buildWhatsAppUrl = (message: string): string =>
  `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
