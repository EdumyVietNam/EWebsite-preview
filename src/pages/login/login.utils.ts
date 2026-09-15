export const getSafeReturnUrl = (
  returnUrl: string | null,
  fallbackUrl = '/',
) => {
  if (
    !returnUrl ||
    !returnUrl.startsWith('/') ||
    returnUrl.startsWith('//') ||
    /^\/(?:(?:vi|en)\/)?login(?:[/?#]|$)/i.test(returnUrl)
  ) {
    return fallbackUrl
  }

  return returnUrl
}
