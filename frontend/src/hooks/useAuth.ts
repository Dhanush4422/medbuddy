import { useAppSelector } from './redux';

export function useAuth() {
  const { user, token, isLoading, error } = useAppSelector((s) => s.auth);
  return {
    user,
    token,
    isLoading,
    error,
    isAuthenticated: !!token && !!user,
  };
}
