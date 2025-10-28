import { apiRequest } from "@/lib/queryClient";

const TOKEN_KEY = "aquaos_token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

export async function login(username: string, password: string): Promise<any> {
  const response = await apiRequest("POST", "/api/auth/login", { username, password });
  if (response.token) {
    setToken(response.token);
  }
  return response;
}

export async function register(username: string, email: string, password: string, name?: string): Promise<any> {
  return await apiRequest("POST", "/api/auth/register", { username, email, password, name });
}

export async function getCurrentUser(): Promise<any> {
  return await apiRequest("GET", "/api/auth/me");
}

export function logout(): void {
  removeToken();
  window.location.href = "/login";
}
