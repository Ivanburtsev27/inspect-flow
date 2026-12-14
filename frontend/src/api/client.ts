export interface ApiError {
    status: number;
    error: string;
    message: string;
    path: string;
    timestamp: string;
}

export async function apiRequest<T>(
    url: string,
    options: RequestInit = {}
): Promise<T> {

    const response = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });

    if (!response.ok) {
        const error: ApiError | null =
            await response.json().catch(() => null);

        throw new Error(
            error?.message || `HTTP error: ${response.status}`
        );
    }

    if (response.status === 204) {
        return undefined as T;
    }

    return response.json();
}