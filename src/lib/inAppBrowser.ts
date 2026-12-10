/**
 * Apps like TikTok, Instagram, Telegram, WhatsApp and iOS WKWebViews open links
 * inside an embedded browser where Google OAuth popups fail or are blocked.
 * Returns the app name if inside an embedded browser, or null in a full browser.
 */
export function inAppBrowserName(userAgent: string = typeof navigator !== 'undefined' ? navigator.userAgent : ''): string | null {
  if (/musical_ly|BytedanceWebview|TikTok/i.test(userAgent)) return 'TikTok';
  if (/Instagram/i.test(userAgent)) return 'Instagram';
  if (/FBAN|FBAV/i.test(userAgent)) return 'Facebook';
  if (/Telegram/i.test(userAgent)) return 'Telegram';
  if (/WhatsApp/i.test(userAgent)) return 'WhatsApp';
  if (/Threads|Barcelona/i.test(userAgent)) return 'Threads';
  if (/Snapchat/i.test(userAgent)) return 'Snapchat';
  if (/VKAndroidApp|vk\.com/i.test(userAgent)) return 'VK';
  if (/; wv\)/.test(userAgent)) return 'қолданба';
  // iOS WKWebView (e.g. Telegram/Instagram/WhatsApp on iPhone often omit app name,
  // but also omit "Safari/" from the WebKit user agent)
  const isIos = /iPhone|iPad|iPod/i.test(userAgent);
  const hasSafariToken = /Safari\//i.test(userAgent);
  const isAltIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|YaBrowser/i.test(userAgent);
  if (isIos && /AppleWebKit/i.test(userAgent) && !hasSafariToken && !isAltIosBrowser) {
    return 'iPhone қолданбасы';
  }
  return null;
}

/** True on iPhone / iPad / iPod (including iPadOS desktop-mode Safari). */
export function isIosDevice(userAgent: string = typeof navigator !== 'undefined' ? navigator.userAgent : ''): boolean {
  if (/iPhone|iPad|iPod/i.test(userAgent)) return true;
  if (typeof navigator !== 'undefined' && navigator.platform === 'MacIntel' && (navigator.maxTouchPoints || 0) > 1) {
    return true;
  }
  return false;
}
