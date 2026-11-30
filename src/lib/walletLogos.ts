/**
 * Resolves the official bKash / Nagad / Rocket / Upay brand logo path
 * for any payment method name or PaymentWallet record.
 */
export function getOfficialWalletLogo(
  walletName?: string | null,
  fallbackLogo?: string | null
): string {
  const n = String(walletName || "")
    .toLowerCase()
    .trim();

  if (n.includes("bkash") || n.includes("বিকাশ")) {
    return "/wallet/bkash.png";
  }
  if (n.includes("nagad") || n.includes("nogod") || n.includes("নগদ")) {
    return "/wallet/nagad.png";
  }
  if (n.includes("rocket") || n.includes("রকেট")) {
    return "/wallet/rocket.png";
  }
  if (n.includes("upay") || n.includes("উপায়") || n.includes("উপায়")) {
    return "/wallet/upay.png";
  }

  if (
    fallbackLogo &&
    !fallbackLogo.includes("mbuzz88") &&
    !fallbackLogo.includes("unsplash.com")
  ) {
    return fallbackLogo;
  }

  return "/wallet/bkash.png";
}
