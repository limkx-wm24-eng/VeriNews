import type {
  ErrorResponse,
  HealthResponse,
  VerificationRequest,
  VerificationResponse,
} from "./types";

export class ApiError extends Error {
  constructor(
    message: string,
    public fields: Record<string, string> = {},
  ) {
    super(message);
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  timeout = 15_000,
): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(path, {
      ...options,
      signal: controller.signal,
    });
    const isJson = response.headers
      .get("content-type")
      ?.includes("application/json");
    if (!isJson)
      throw new ApiError(
        "The API returned an unexpected response. Check that the local backend is running.",
      );
    const body = await response.json();
    if (!response.ok) {
      const error = (body as Partial<ErrorResponse>).error;
      throw new ApiError(
        error?.message || "The request could not be completed.",
        error?.fields || {},
      );
    }
    return body as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(
      controller.signal.aborted
        ? "The request timed out. Please try again."
        : "Cannot connect to the API. Start the local backend and try again.",
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export const getHealth = () =>
  request<HealthResponse>("/api/health", {}, 5_000);
export const verifyClaims = (body: VerificationRequest) =>
  request<VerificationResponse>("/api/verify", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
