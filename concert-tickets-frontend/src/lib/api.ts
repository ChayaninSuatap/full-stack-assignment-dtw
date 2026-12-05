import type { ErrorBody } from "@/types/error-body";
import { loginActions } from "./stores/login-store";

/** NestJS API. The browser calls it directly; the tokens ride in httpOnly cookies. */
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

/** A failed API call: the HTTP status and the server's message, ready to show. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/** A 401 from these means wrong credentials / no session, not an expired access token. */
const NO_REFRESH_PATHS = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/logout",
];

interface ApiOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
}

/** One HTTP request with the auth cookies; a network failure becomes ApiError(0). */
const send = async (
  path: string,
  { method = "GET", body }: ApiOptions = {},
): Promise<Response> => {
  try {
    return await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include",
      headers:
        body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new ApiError(
      0,
      "Cannot reach the server. Check your connection and try again.",
    );
  }
};

let refreshing: Promise<boolean> | null = null;

/**
เรียกใหม่ตอน access token หมดอายุ
และจะไม่เรียกซ้อนกัน
 */
const refreshSession = (): Promise<boolean> => {
  refreshing ??= send("/auth/refresh", { method: "POST" })
    .then((response) => response.ok)
    .catch(() => false)
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
};

/**
 * Calls the NestJS API, e.g. api<User>("/auth/me"). Sends the auth cookies
 * (`credentials: "include"`). Throws ApiError with the server's message.
 *
 * 401 (access token expired): renew the session with the refresh token once,
 * then retry the request once. Still 401 outside /auth/* → the session is
 * over: the page reloads on /login (which also clears every store) and the
 * returned promise never settles, so callers show no error of their own.
 */
export const api = async <T = void>(
  path: string,
  options: ApiOptions = {},
): Promise<T> => {
  let response = await send(path, options);
  if (
    response.status === 401 &&
    !NO_REFRESH_PATHS.includes(path) &&
    (await refreshSession())
  ) {
    response = await send(path, options);
  }

  if (response.status === 401 && !path.startsWith("/auth/")) {
    // ทะลุมา 401 รอบสอง แปลว่า session หมดอายุแล้ว
    // ให้ไปหน้า login
    loginActions.expire(location.pathname + location.search);
    location.replace("/login");
    return new Promise<never>(() => {});
  }

  // Empty body (204) or not JSON → undefined
  const data: unknown = await response.json().catch(() => undefined);
  if (!response.ok) {
    const { message } = (data ?? {}) as Partial<ErrorBody>;
    throw new ApiError(
      response.status,
      (Array.isArray(message) ? message.join(", ") : message) ||
        "Something went wrong",
    );
  }
  return data as T;
};
