import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, AuthContextType } from '../types';
import { apiService } from '../services/api';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  error: string | null;
}

interface AuthActions {
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  setToken: (token: string) => void;
  clearError: () => void;
  checkAuth: () => Promise<void>;
}

type AuthStore = AuthState & AuthActions;

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      // State
      user: null,
      token: null,
      isLoading: false,
      error: null,

      // Actions
      login: async (username: string, password: string) => {
        set({ isLoading: true, error: null });
        try {
          const authResponse = await apiService.login(username, password);
          const { access_token } = authResponse;
          
          // Store token
          localStorage.setItem('token', access_token);
          set({ token: access_token });

          // Get user data
          const userResponse = await apiService.getCurrentUser();
          set({ user: userResponse, isLoading: false });
        } catch (error: any) {
          console.error('Login error:', error);
          const errorMessage = error.response?.data?.detail || 
                              error.message || 
                              'Login failed. Please check if the server is running.';
          set({ 
            error: errorMessage, 
            isLoading: false 
          });
          throw error;
        }
      },

      logout: () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        set({ user: null, token: null, error: null });
      },

      setUser: (user: User) => {
        set({ user });
      },

      setToken: (token: string) => {
        set({ token });
      },

      clearError: () => {
        set({ error: null });
      },

      checkAuth: async () => {
        const token = localStorage.getItem('token');
        if (token) {
          set({ token, isLoading: true });
          try {
            const userResponse = await apiService.getCurrentUser();
            set({ user: userResponse, isLoading: false });
          } catch (error: any) {
            // Token is invalid or server is not available, clear it
            console.log('Auth check failed:', error.message);
            localStorage.removeItem('token');
            set({ user: null, token: null, isLoading: false });
          }
        } else {
          set({ isLoading: false });
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token 
      }),
    }
  )
);

// Computed values
export const useAuth = (): AuthContextType => {
  const { user, token, login, logout, isLoading, error, clearError, checkAuth } = useAuthStore();
  
  return {
    user,
    token,
    login,
    logout,
    isAuthenticated: !!user && !!token,
    isLoading,
    error,
    clearError,
    checkAuth,
  };
};

