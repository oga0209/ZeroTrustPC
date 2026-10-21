const API_BASE_URL = typeof window !== 'undefined' && window.location.origin !== 'http://localhost:3001'
  ? ''
  : (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000');

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers = new Headers(options.headers);
  headers.set('Content-Type', 'application/json');
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  // If we are in a browser and the origin is not localhost,
  // use a relative path to avoid CORS/Connection Refused issues in Codespaces.
  const url = API_BASE_URL ? `${API_BASE_URL}${endpoint}` : endpoint;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = `API error: ${response.status}`;
    try {
      const errorData = await response.json();
      if (errorData && errorData.message) {
        errorMessage = errorData.message;
      }
    } catch (e) {
      // Ignore JSON parsing error
    }
    throw new Error(errorMessage);
  }

  // For DELETE/204 No Content
  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}
