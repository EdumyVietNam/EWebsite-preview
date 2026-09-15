export const getSafeReturnUrl = (returnUrl: string | null) => {
  if (
    !returnUrl ||
    !returnUrl.startsWith('/') ||
    returnUrl.startsWith('//') ||
    /^\/login(?:[/?#]|$)/i.test(returnUrl)
  ) {
    return '/'
  }

  return returnUrl
}
