export type Theme = 'cinematic' | 'sunset' | 'midnight';

export const themes = {
  cinematic: {
    name: 'Cinematic Dark',
    description: 'Classic movie theater experience',
    colors: {
      primary: '#F4B942',
      background: '#1A1B23'
    }
  },
  sunset: {
    name: 'Sunset Glow',
    description: 'Warm orange and red tones',
    colors: {
      primary: '#FF7A00',
      background: '#2A1B1A'
    }
  },
  midnight: {
    name: 'Midnight Blue',
    description: 'Cool blue and teal tones',
    colors: {
      primary: '#4FC3F7',
      background: '#0D1B2A'
    }
  }
};

class ThemeService {
  private storageKey = 'movie_explorer_theme';

  getCurrentTheme(): Theme {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return (stored as Theme) || 'cinematic';
    } catch (error) {
      return 'cinematic';
    }
  }

  setTheme(theme: Theme): void {
    localStorage.setItem(this.storageKey, theme);
    document.documentElement.setAttribute('data-theme', theme === 'cinematic' ? '' : theme);
  }

  initializeTheme(): void {
    const theme = this.getCurrentTheme();
    this.setTheme(theme);
  }
}

export const themeService = new ThemeService();