import React from 'react';
import { Movie } from '@/lib/movieApi';
import MovieCard from './MovieCard';

interface MovieGridProps {
  movies: Movie[];
  onFavoriteChange?: () => void;
}

const MovieGrid: React.FC<MovieGridProps> = ({ movies, onFavoriteChange }) => {
  if (movies.length === 0) {
    return (
      <div className="text-center py-12">
        <h3 className="text-xl text-cinema-muted">No movies found</h3>
        <p className="text-cinema-muted mt-2">Try adjusting your search or filters</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
      {movies.map((movie) => (
        <MovieCard
          key={movie.id}
          movie={movie}
          onFavoriteChange={onFavoriteChange}
        />
      ))}
    </div>
  );
};

export default MovieGrid;