export interface ApiErrorPayload {
    message?: string;
    errors?: Array<{ field?: string; message?: string }>;
}

/**
 * Extracts the most specific error message from an API JSON payload,
 * preferring the first Zod field error message over generic "Validation failed".
 */
export function extractErrorFromPayload(
    data: ApiErrorPayload | undefined | null,
    fallback: string
): string {
    const firstFieldMessage = data?.errors?.find((item) => Boolean(item?.message))?.message;
    if (firstFieldMessage) return firstFieldMessage;
    if (data?.message) return data.message;
    return fallback;
}

/**
 * Extracts the most specific error message from an Axios error or thrown Error.
 */
export function extractApiErrorMessage(err: unknown, fallback: string): string {
    const apiErr = err as { response?: { data?: ApiErrorPayload }; message?: string };
    if (apiErr?.response?.data) {
        return extractErrorFromPayload(apiErr.response.data, fallback);
    }
    if (err instanceof Error && err.message) {
        return err.message;
    }
    return fallback;
}
