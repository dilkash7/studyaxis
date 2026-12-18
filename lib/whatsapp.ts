export function buildWhatsAppURL(data: {
  name: string;
  phone: string;
  course?: string;
  college?: string;
  location?: string;
}) {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || '919148528115';
  const lines = [
    'Hi StudyAxis! I am interested in admission guidance.',
    '',
    `👤 Name: ${data.name}`,
    `📞 Phone: ${data.phone}`,
  ];

  if (data.course) lines.push(`📚 Course: ${data.course}`);
  if (data.college) lines.push(`🏫 College: ${data.college}`);
  if (data.location) lines.push(`📍 Location: ${data.location}`);

  lines.push('', 'Please guide me further.');

  const message = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${number}?text=${message}`;
}