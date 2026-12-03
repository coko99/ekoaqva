export function track(
  event: "view_item" | "add_to_cart" | "begin_checkout" | "purchase" | "generate_lead",
  params: Record<string, string | number>,
) {
  if (typeof window === "undefined") return;
  const layer = ((window as Window & { dataLayer?: unknown[] }).dataLayer ??=
    []);
  layer.push({ event, ...params });
}
