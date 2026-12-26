const DEFAULT_TIMEOUT = 12000;

export interface FetchOptions extends RequestInit {
  timeoutMs?: number;
  retries?: number;
}

export async function safeFetch(url: string, options: FetchOptions = {}): Promise<Response> {
  const { timeoutMs = DEFAULT_TIMEOUT, retries = 1, ...init } = options;
  let lastErr: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        ...init,
        signal: controller.signal,
        headers: {
          "User-Agent": "OSINTPegasus/0.2 (+https://github.com/)",
          Accept: "*/*",
          ...(init.headers as Record<string, string> | undefined)
        },
        cache: "no-store"
      });
      clearTimeout(timer);
      return res;
    } catch (err) {
      clearTimeout(timer);
      lastErr = err;
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 400 * (attempt + 1)));
      }
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("fetch failed");
}

export async function safeJson<T>(url: string, options: FetchOptions = {}): Promise<T | null> {
  try {
    const res = await safeFetch(url, options);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function safeText(url: string, options: FetchOptions = {}): Promise<string | null> {
  try {
    const res = await safeFetch(url, options);
    if (!res.ok) return null;
    return await res.text();
  } catch {
    return null;
  }
}
