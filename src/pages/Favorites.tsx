import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import Header from '@/components/Header';
import MovieGrid from '@/components/MovieGrid';
import { favoritesService } from '@/lib/favorites';
import { type Movie } from '@/lib/movieApi';
import { useAuth } from '@/contexts/AuthContext';

const Favorites = () => {
  const [favorites, setFavorites] = useState<Movie[]>([]);
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const loadFavorites = () => {
    const favoriteMovies = favoritesService.getFavorites();
    setFavorites(favoriteMovies);
  };

  const handleSearch = (query: string) => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  useEffect(() => {
    loadFavorites();
  }, []);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Header onSearch={handleSearch} />

      <main className="container mx-auto px-4 py-8">
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <Heart className="h-12 w-12 text-red-500 fill-current animate-float" />
          </div>
          <h1 className="text-4xl font-bold text-glow mb-4">My Favorites</h1>
          <p className="text-xl text-cinema-muted">
            Your personal collection of beloved movies
          </p>
        </div>

        {favorites.length === 0 ? (
          <div className="text-center py-12">
            <Heart className="h-16 w-16 text-cinema-muted mx-auto mb-4 opacity-50" />
            <h3 className="text-2xl text-cinema-muted mb-2">No favorites yet</h3>
            <p className="text-cinema-muted mb-6">
              Start adding movies to your favorites collection
            </p>
            <button
              onClick={() => navigate('/dashboard')}
              className="bg-gradient-gold hover:shadow-glow px-6 py-3 rounded-lg transition-all duration-300 text-cinema-dark font-medium"
            >
              Browse Movies
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-semibold text-cinema-text">
                {favorites.length} Movie{favorites.length !== 1 ? 's' : ''}
              </h2>
            </div>
            
            <MovieGrid movies={favorites} onFavoriteChange={loadFavorites} />
          </div>
        )}
      </main>
    </div>
  );
};

export default Favorites;