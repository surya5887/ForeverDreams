'use client';

import { FiArrowRight } from 'react-icons/fi';
import { FaWhatsapp } from 'react-icons/fa';
import { useQuoteContext } from '@/context/QuoteContext';

export default function QuoteTriggerButton({
  label = 'Book a Free Consultation',
  projectContext = '',
  className = '',
  showWhatsapp = false,
}) {
  const { openQuote } = useQuoteContext();

  return (
    <button
      type="button"
      onClick={() => openQuote(projectContext)}
      className={className}
    >
      {showWhatsapp && <FaWhatsapp size={17} />}
      <span>{label}</span>
      <FiArrowRight />
    </button>
  );
}
