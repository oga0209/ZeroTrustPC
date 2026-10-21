const API_BASE_URL = typeof window !== 'undefined' && !window.location.hostname.includes('localhost')
  ? 'https://bug-free-space-disco-wr6q7g9q43v6-3000.app.github.dev'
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

  const url = `${API_BASE_URL}${endpoint}`;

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
