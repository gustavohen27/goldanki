export const listingCurrencies = [
  { value: "BRL", label: "BRL — Brazilian real" },
  { value: "USD", label: "USD — US dollar" },
  { value: "EUR", label: "EUR — Euro" },
  { value: "BTC", label: "BTC — Bitcoin" },
] as const;

export function formatListingPrice(price: number | string | null, currency: string, negotiable = false) {
  if (price === null) return "Contact for price";
  const normalizedCurrency = currency.trim().toUpperCase() || "BRL";
  const formatted = normalizedCurrency === "BTC"
    ? `₿${new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 8, useGrouping: false }).format(Number(price))}`
    : new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: normalizedCurrency,
      }).format(Number(price));
  return negotiable ? `From ${formatted}` : formatted;
}
