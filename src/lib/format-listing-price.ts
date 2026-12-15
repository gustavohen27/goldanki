export const listingCurrencies = [
  { value: "BRL", label: "BRL — Brazilian real" },
  { value: "USD", label: "USD — US dollar" },
  { value: "EUR", label: "EUR — Euro" },
  { value: "BTC", label: "BTC — Bitcoin" },
] as const;

export function formatListingPrice(price: number | null, currency: string, negotiable = false) {
  if (price === null) return "Contact for price";
  const normalizedCurrency = currency.trim().toUpperCase() || "BRL";
  const formatted = normalizedCurrency === "BTC"
    ? `BTC ${new Intl.NumberFormat("en-US", { maximumFractionDigits: 8 }).format(price)}`
    : new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: normalizedCurrency,
      }).format(price);
  return negotiable ? `From ${formatted}` : formatted;
}
