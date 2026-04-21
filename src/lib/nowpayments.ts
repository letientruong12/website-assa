/**
 * NOWPayments — tạo hóa đơn crypto (BTC, ETH, USDT, …)
 * https://documenter.getpostman.com/view/7907941/T1LJjU52
 */

export type NowInvoiceResponse = {
  id?: string;
  invoice_url?: string;
  order_id?: string;
  error?: string;
};

export async function createNowpaymentsInvoice(opts: {
  apiKey: string;
  priceAmount: number;
  priceCurrency: string;
  orderId: string;
  orderDescription: string;
  ipnCallbackUrl: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<NowInvoiceResponse> {
  const res = await fetch("https://api.nowpayments.io/v1/invoice", {
    method: "POST",
    headers: {
      "x-api-key": opts.apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      price_amount: opts.priceAmount,
      price_currency: opts.priceCurrency,
      order_id: opts.orderId,
      order_description: opts.orderDescription,
      ipn_callback_url: opts.ipnCallbackUrl,
      success_url: opts.successUrl,
      cancel_url: opts.cancelUrl,
    }),
  });
  const j = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (!res.ok) {
    return { error: typeof j.message === "string" ? j.message : `HTTP ${res.status}` };
  }
  return {
    id: typeof j.id === "string" ? j.id : undefined,
    invoice_url: typeof j.invoice_url === "string" ? j.invoice_url : undefined,
    order_id: typeof j.order_id === "string" ? j.order_id : undefined,
  };
}
