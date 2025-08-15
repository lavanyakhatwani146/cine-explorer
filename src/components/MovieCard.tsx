import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Movie } from '@/lib/movieApi';
import { favoritesService } from '@/lib/favorites';
import { movieAPI } from '@/lib/movieApi';
import { useToast } from '@/hooks/use-toast';

interface MovieCardProps {
  movie: Movie;
  onFavoriteChange?: () => void;
}

const MovieCard: React.FC<MovieCardProps> = ({ movie, onFavoriteChange }) => {
  const { toast } = useToast();
  const [isFavorite, setIsFavorite] = React.useState(
    favoritesService.isFavorite(movie.id)
  );

  const handleFavoriteToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const newFavoriteStatus = favoritesService.toggleFavorite(movie);
    setIsFavorite(newFavoriteStatus);
    
    toast({
      title: newFavoriteStatus ? 'Added to favorites' : 'Removed from favorites',
      description: movie.title
    });
    
    onFavoriteChange?.();
  };

  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : '';
  const rating = movie.vote_average.toFixed(1);

  return (
    <Link to={`/movie/${movie.id}`}>
      <Card className="movie-card group cursor-pointer bg-gradient-card border-cinema-accent hover:border-cinema-gold">
        <div className="relative">
          <img
            src={movieAPI.getPosterURL(movie.poster_path)}
            alt={movie.title}
            className="w-full h-[400px] object-cover rounded-t-lg"
            loading="lazy"
          />
          
          {/* Overlay with actions */}
          <div className="absolute inset-0 bg-gradient-overlay opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-t-lg">
            <div className="absolute top-3 right-3 flex gap-2">
              <Button
                size="sm"
                variant="secondary"
                onClick={handleFavoriteToggle}
                className={`p-2 rounded-full transition-all duration-300 ${
                  isFavorite 
                    ? 'bg-red-500 hover:bg-red-600 text-white' 
                    : 'bg-cinema-card/80 hover:bg-cinema-accent text-cinema-text'
                }`}
              >
                <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
              </Button>
            </div>
            
            <div className="absolute bottom-3 left-3 right-3">
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary" className="bg-cinema-gold/20 text-cinema-gold">
                  <Star className="h-3 w-3 mr-1 fill-current" />
                  {rating}
                </Badge>
                {year && (
                  <Badge variant="outline" className="border-cinema-accent text-cinema-text">
                    {year}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
        
        <CardContent className="p-4">
          <h3 className="font-semibold text-cinema-text line-clamp-2 group-hover:text-cinema-gold transition-colors">
            {movie.title}
          </h3>
          <p className="text-sm text-cinema-muted line-clamp-3 mt-2">
            {movie.overview}
          </p>
          
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 text-cinema-gold fill-current" />
              <span className="text-sm text-cinema-text">{rating}</span>
            </div>
            {year && (
              <span className="text-sm text-cinema-muted">{year}</span>
            )}
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default MovieCard;