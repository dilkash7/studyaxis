'use client';
import { useHomepageSettings } from './useHomepageSettings';

export default function WhatsAppButton() {
  const { whatsapp: number } = useHomepageSettings();

  return (
    <a href={`https://wa.me/${number}`} target="_blank"
      className="fixed bottom-6 right-24 z-50 bg-green-500 hover:bg-green-600 text-white w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition hover:scale-110 text-2xl"
      title="WhatsApp Us">
      💬
    </a>
  );
}
