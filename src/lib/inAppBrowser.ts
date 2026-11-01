/**
 * Apps like TikTok and Instagram open links in their own browser, where Google
 * refuses to sign anyone in. Returns the app's name, or null in a normal browser.
 */
export function inAppBrowserName(userAgent: string = navigator.userAgent): string | null {
  if (/musical_ly|BytedanceWebview|TikTok/i.test(userAgent)) return 'TikTok';
  if (/Instagram/i.test(userAgent)) return 'Instagram';
  if (/FBAN|FBAV/i.test(userAgent)) return 'Facebook';
  if (/Telegram/i.test(userAgent)) return 'Telegram';
  if (/; wv\)/.test(userAgent)) return 'қолданба';
  return null;
}
