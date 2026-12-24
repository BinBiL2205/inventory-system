import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type UserRole = 'admin' | 'supervisor';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

interface AuthContextValue {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus dipakai di dalam AppProviders');
  }
  return ctx;
}

export interface ToastMessage {
  id: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
  message: string;
}

interface ToastContextValue {
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast harus dipakai di dalam AppProviders');
  }
  return ctx;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 10_000,
    },
    mutations: {
      retry: false,
    },
  },
});

export function AppProviders({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const authValue = useMemo<AuthContextValue>(() => ({ user, setUser }), [user]);

  const toastValue = useMemo<ToastContextValue>(
    () => ({
      toasts,
      pushToast: (toast) => {
        const id = crypto.randomUUID();
        setToasts((prev) => [...prev, { ...toast, id }]);
      },
      dismissToast: (id) => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      },
    }),
    [toasts],
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={authValue}>
        <ToastContext.Provider value={toastValue}>{children}</ToastContext.Provider>
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}
