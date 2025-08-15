interface User {
  id: string;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
}

class AuthService {
  private storageKey = 'movie_explorer_auth';

  getAuthState(): AuthState {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const user = JSON.parse(stored);
        return { user, isAuthenticated: true };
      }
    } catch (error) {
      console.error('Error parsing auth state:', error);
    }
    return { user: null, isAuthenticated: false };
  }

  login(email: string, password: string): Promise<User> {
    return new Promise((resolve, reject) => {
      // Simulate API call
      setTimeout(() => {
        if (email && password) {
          const user: User = {
            id: Date.now().toString(),
            email,
            name: email.split('@')[0]
          };
          localStorage.setItem(this.storageKey, JSON.stringify(user));
          resolve(user);
        } else {
          reject(new Error('Invalid credentials'));
        }
      }, 1000);
    });
  }

  register(email: string, password: string, name: string): Promise<User> {
    return new Promise((resolve, reject) => {
      // Simulate API call
      setTimeout(() => {
        if (email && password && name) {
          const user: User = {
            id: Date.now().toString(),
            email,
            name
          };
          localStorage.setItem(this.storageKey, JSON.stringify(user));
          resolve(user);
        } else {
          reject(new Error('Invalid registration data'));
        }
      }, 1000);
    });
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
  }
}

export const authService = new AuthService();
export type { User, AuthState };