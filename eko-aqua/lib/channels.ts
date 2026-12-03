/**
 * WhatsApp and Viber stay empty until the company confirms which
 * business numbers those apps actually follow. Do not guess a number.
 */
export const chatChannels = {
  whatsapp: "",
  viber: "",
};

export function whatsappLink(text: string) {
  const number = chatChannels.whatsapp.replace(/\D/g, "");
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function viberLink(text: string) {
  const number = chatChannels.viber.replace(/\D/g, "");
  if (!number) return null;
  return `viber://chat?number=%2B${number}&draft=${encodeURIComponent(text)}`;
}
