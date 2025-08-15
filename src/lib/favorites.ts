import { Movie } from './movieApi';

class FavoritesService {
  private storageKey = 'movie_explorer_favorites';

  getFavorites(): Movie[] {
    try {
      const stored = localStorage.getItem(this.storageKey);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error parsing favorites:', error);
      return [];
    }
  }

  addToFavorites(movie: Movie): void {
    const favorites = this.getFavorites();
    const exists = favorites.find(fav => fav.id === movie.id);
    if (!exists) {
      favorites.push(movie);
      localStorage.setItem(this.storageKey, JSON.stringify(favorites));
    }
  }

  removeFromFavorites(movieId: number): void {
    const favorites = this.getFavorites();
    const filtered = favorites.filter(fav => fav.id !== movieId);
    localStorage.setItem(this.storageKey, JSON.stringify(filtered));
  }

  isFavorite(movieId: number): boolean {
    const favorites = this.getFavorites();
    return favorites.some(fav => fav.id === movieId);
  }

  toggleFavorite(movie: Movie): boolean {
    if (this.isFavorite(movie.id)) {
      this.removeFromFavorites(movie.id);
      return false;
    } else {
      this.addToFavorites(movie);
      return true;
    }
  }
}

export const favoritesService = new FavoritesService();