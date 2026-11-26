import React from 'react';

// زر واتساب العائم لبدء محادثة مع المتجر
const WhatsAppFloat: React.FC = () => {
  return (
    <a
      href="https://wa.me/963967306779?text=مرحباً، أود الاستفسار عن منتجاتكم"
      target="_blank"
      rel="noopener noreferrer"
      id="whatsapp-float"
    >
      <i className="fab fa-whatsapp"></i>
    </a>
  );
};

export default WhatsAppFloat;