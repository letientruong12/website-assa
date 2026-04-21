import crypto from "crypto";

/** Tham số VNPay v2 — https://sandbox.vnpayment.vn/apis/docs/huong-dan-tich-hop/ */

export function buildSignData(params: Record<string, string>): string {
  const keys = Object.keys(params)
    .filter((k) => k.startsWith("vnp_") && k !== "vnp_SecureHash" && k !== "vnp_SecureHashType")
    .sort();
  return keys.map((k) => `${k}=${params[k]}`).join("&");
}

export function signVnpayParams(params: Record<string, string>, hashSecret: string): string {
  const signData = buildSignData(params);
  return crypto.createHmac("sha512", Buffer.from(hashSecret, "utf-8")).update(Buffer.from(signData, "utf-8")).digest("hex");
}

export function verifyVnpayCallback(query: Record<string, string>, hashSecret: string): { ok: boolean } {
  const received = query.vnp_SecureHash;
  if (!received) return { ok: false };
  const rest = { ...query };
  delete rest.vnp_SecureHash;
  delete rest.vnp_SecureHashType;
  const computed = signVnpayParams(rest, hashSecret);
  return { ok: computed.toLowerCase() === received.toLowerCase() };
}

/** yyyyMMddHHmmss theo Asia/Ho_Chi_Minh */
export function vnpCreateDate(): string {
  const d = new Date();
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const m = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  const y = m.year ?? "";
  const mo = (m.month ?? "").replace(/\D/g, "");
  const day = (m.day ?? "").replace(/\D/g, "");
  const h = (m.hour ?? "").replace(/\D/g, "");
  const mi = (m.minute ?? "").replace(/\D/g, "");
  const s = (m.second ?? "").replace(/\D/g, "");
  return `${y}${mo.padStart(2, "0")}${day.padStart(2, "0")}${h.padStart(2, "0")}${mi.padStart(2, "0")}${s.padStart(2, "0")}`;
}

export function buildVnpayPaymentUrl(opts: {
  baseUrl: string;
  tmnCode: string;
  hashSecret: string;
  amountVnd: number;
  txnRef: string;
  orderInfo: string;
  returnUrl: string;
  ipAddr: string;
  locale?: "vn" | "en";
}): string {
  const amountScaled = Math.round(opts.amountVnd * 100);
  const params: Record<string, string> = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: opts.tmnCode,
    vnp_Amount: String(amountScaled),
    vnp_CurrCode: "VND",
    vnp_TxnRef: opts.txnRef,
    vnp_OrderInfo: opts.orderInfo.slice(0, 255),
    vnp_OrderType: "other",
    vnp_Locale: opts.locale === "en" ? "en" : "vn",
    vnp_ReturnUrl: opts.returnUrl,
    vnp_IpAddr: opts.ipAddr.slice(0, 45),
    vnp_CreateDate: vnpCreateDate(),
  };
  const secure = signVnpayParams(params, opts.hashSecret);
  const qs = new URLSearchParams({ ...params, vnp_SecureHash: secure });
  const sep = opts.baseUrl.includes("?") ? "&" : "?";
  return `${opts.baseUrl}${sep}${qs.toString()}`;
}
