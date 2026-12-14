/**
 * Generates a short, human-friendly order number — not a real shipping
 * tracking number, just a unique reference the customer can use on the
 * public /[locale]/[orderNumber] tracking page and quote in support emails.
 */
export function generateOrderNumber(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid confusion
  let code = "";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < bytes.length; i++) {
    code += alphabet[bytes[i] % alphabet.length];
  }
  return `BQ-${code}`;
}
