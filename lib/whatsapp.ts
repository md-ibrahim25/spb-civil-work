// Builds a wa.me link that opens WhatsApp with `message` pre-filled.
// `number` is the 10-digit WhatsApp number from the business details (content.business.contact.whatsapp).
export function whatsappUrl(number: string, message?: string) {
  const base = `https://wa.me/91${number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
