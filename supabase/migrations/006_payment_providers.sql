-- Stripe / VNPay / Crypto (NOWPayments) — theo dõi nguồn thanh toán

alter table public.transactions
  add column if not exists payment_provider text not null default 'stripe';

alter table public.transactions
  add column if not exists provider_reference text;

comment on column public.transactions.payment_provider is 'stripe | vnpay | crypto_nowpayments';
comment on column public.transactions.provider_reference is 'session id / vnp_TxnRef / invoice id';
