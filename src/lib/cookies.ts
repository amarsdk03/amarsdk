export function saveCookie(name: string, value: string) {
  try {
    document.cookie = `${name}=${value}; Path=/; Max-Age=31536000; SameSite=Lax${location.protocol === 'https:' ? '; Secure' : ''}`;
  } catch {
    // Keep the current page usable when the browser blocks storage.
  }
}
