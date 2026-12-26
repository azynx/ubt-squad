// Keep authenticated application routes, invites and Telegram entry untouched.
export function shouldShowPublicLanding({
  authenticated,
  profileError,
  activeTab,
  pathname,
  search,
  telegramData = "",
}: {
  authenticated: boolean;
  profileError?: string | null;
  activeTab: string;
  pathname: string;
  search: string;
  telegramData?: string;
}): boolean {
  if (
    authenticated ||
    profileError ||
    activeTab !== "dashboard" ||
    pathname !== "/" ||
    telegramData
  )
    return false;
  const params = new URLSearchParams(search);
  return !["tab", "join", "code", "u", "creator"].some((key) =>
    params.has(key),
  );
}
