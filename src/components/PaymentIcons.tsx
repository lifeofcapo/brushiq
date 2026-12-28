const PAYMENT_METHODS = [
  { key: "visa", label: "Visa" },
  { key: "mastercard", label: "Mastercard" },
  { key: "amex", label: "American Express" },
  { key: "discover", label: "Discover" },
  { key: "klarna", label: "Klarna" },
  { key: "google-pay", label: "Google Pay" },
  { key: "apple-pay", label: "Apple Pay" },
  { key: "amazon-pay", label: "Amazon Pay" },
  { key: "revolut", label: "Revolut" },
] as const;
export default function PaymentIcons({
  className = "",
}: {
  className?: string;
}) {
  return (
    <ul className={`flex flex-wrap items-center gap-2 ${className}`}>
      {PAYMENT_METHODS.map((method) => (
        <li
          key={method.key}
          className="flex h-8 w-12 items-center justify-center rounded-md border border-slate-200 bg-white"
          title={method.label}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/images/payments/${method.key}.svg`}
            alt={method.label}
            className="h-5 w-auto max-w-[2.5rem] object-contain"
          />
        </li>
      ))}
    </ul>
  );
}
