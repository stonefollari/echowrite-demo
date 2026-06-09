type JsonRequestInit = Omit<RequestInit, "body" | "headers"> & {
  body?: unknown;
  headers?: HeadersInit;
};

export async function getJson<T>(input: string, init?: RequestInit) {
  const response = await fetch(input, {
    credentials: "include",
    ...init
  });

  const body = (await response.json()) as T;
  return { response, body };
}

export async function sendJson<T>(input: string, init: JsonRequestInit = {}) {
  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(input, {
    credentials: "include",
    ...init,
    headers,
    body: init.body === undefined ? undefined : JSON.stringify(init.body)
  });

  const body = (await response.json()) as T;
  return { response, body };
}
