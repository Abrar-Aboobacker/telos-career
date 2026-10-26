type FetchOptions = RequestInit & {
  skipAuthRefresh?: boolean;
};

export async function apiClient<T = unknown>(
  url: string,
  options: FetchOptions = {}
): Promise<{ data?: T; error?: string; status: number }> {
  const { skipAuthRefresh = false, ...init } = options;

  const defaultHeaders: HeadersInit = {
    "Content-Type": "application/json",
    ...(init.headers || {}),
  };

  try {
    let response = await fetch(url, {
      ...init,
      headers: defaultHeaders,
    });

    if (response.status === 401 && !skipAuthRefresh && !url.includes("/api/auth/")) {
      const refreshResponse = await fetch("/api/auth/refresh", {
        method: "POST",
      });

      if (refreshResponse.ok) {
        // Retry initial request once
        response = await fetch(url, {
          ...init,
          headers: defaultHeaders,
        });
      } else {
        if (typeof window !== "undefined") {
          // eslint-disable-next-line @next/next/no-location-assign-relative-destination
          window.location.href = `/login?from=${encodeURIComponent(window.location.pathname)}`;
        }
        return { error: "Session expired", status: 401 };
      }
    }

    const contentType = response.headers.get("content-type");
    const isJson = contentType && contentType.includes("application/json");
    const responseData = isJson ? await response.json() : null;

    if (!response.ok) {
      return {
        error: responseData?.error || response.statusText || "Request failed",
        status: response.status,
      };
    }

    return {
      data: responseData as T,
      status: response.status,
    };
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : "Network error";
    return {
      error: errorMsg,
      status: 500,
    };
  }
}
