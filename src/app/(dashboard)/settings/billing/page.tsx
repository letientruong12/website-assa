import { BillingClient } from "./billing-client";
import { getLocale, getTranslator } from "@/lib/i18n";

export default async function BillingPage() {
  const locale = await getLocale();
  const t = getTranslator(locale);
  const labels = {
    title: t("billing.title"),
    hintStripe: t("billing.hintStripe"),
    hintVnpay: t("billing.hintVnpay"),
    hintCrypto: t("billing.hintCrypto"),
    cardStripeTitle: t("billing.cardStripeTitle"),
    cardStripeDesc: t("billing.cardStripeDesc"),
    cardVnpayTitle: t("billing.cardVnpayTitle"),
    cardVnpayDesc: t("billing.cardVnpayDesc"),
    cardCryptoTitle: t("billing.cardCryptoTitle"),
    cardCryptoDesc: t("billing.cardCryptoDesc"),
    btnStripe: t("billing.btnStripe"),
    btnVnpay: t("billing.btnVnpay"),
    btnCrypto: t("billing.btnCrypto"),
    loading: t("billing.loading"),
    footerInfo: t("billing.footerInfo"),
  };
  return <BillingClient labels={labels} />;
}
