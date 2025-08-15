import React, { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { X, Filter } from 'lucide-react';
import { movieAPI, type Genre } from '@/lib/movieApi';

interface GenreFilterProps {
  selectedGenres: number[];
  onGenreChange: (genres: number[]) => void;
  onApplyFilter: () => void;
}

const GenreFilter: React.FC<GenreFilterProps> = ({ 
  selectedGenres, 
  onGenreChange, 
  onApplyFilter 
}) => {
  const [genres, setGenres] = useState<Genre[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGenres = async () => {
      try {
        const response = await movieAPI.getGenres();
        setGenres(response.genres);
      } catch (error) {
        console.error('Failed to fetch genres:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchGenres();
  }, []);

  const handleGenreToggle = (genreId: number) => {
    const updatedGenres = selectedGenres.includes(genreId)
      ? selectedGenres.filter(id => id !== genreId)
      : [...selectedGenres, genreId];
    
    onGenreChange(updatedGenres);
  };

  const handleClearAll = () => {
    onGenreChange([]);
  };

  if (loading) {
    return (
      <div className="bg-gradient-card border border-cinema-accent rounded-lg p-6">
        <div className="animate-pulse">
          <div className="h-6 w-32 bg-cinema-accent rounded mb-4"></div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {Array.from({ length: 12 }, (_, i) => (
              <div key={i} className="h-8 bg-cinema-accent rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-card border border-cinema-accent rounded-lg p-6 shadow-card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Filter className="h-5 w-5 text-cinema-gold" />
          <h3 className="text-lg font-semibold text-cinema-gold">Filter by Genres</h3>
        </div>
        
        <div className="flex items-center gap-2">
          {selectedGenres.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleClearAll}
              className="text-cinema-muted hover:text-cinema-text"
            >
              <X className="h-4 w-4 mr-1" />
              Clear All
            </Button>
          )}
          
          <Badge variant="outline" className="border-cinema-gold text-cinema-gold">
            {selectedGenres.length} selected
          </Badge>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 mb-4">
        {genres.map((genre) => {
          const isSelected = selectedGenres.includes(genre.id);
          return (
            <Button
              key={genre.id}
              variant={isSelected ? "default" : "outline"}
              size="sm"
              onClick={() => handleGenreToggle(genre.id)}
              className={`
                transition-all duration-300 text-xs
                ${isSelected 
                  ? 'bg-gradient-gold text-cinema-dark hover:shadow-glow' 
                  : 'border-cinema-accent text-cinema-text hover:border-cinema-gold hover:text-cinema-gold hover:bg-cinema-accent'
                }
              `}
            >
              {genre.name}
            </Button>
          );
        })}
      </div>

      {selectedGenres.length > 0 && (
        <div className="flex justify-between items-center pt-4 border-t border-cinema-accent">
          <div className="flex flex-wrap gap-1">
            {selectedGenres.map((genreId) => {
              const genre = genres.find(g => g.id === genreId);
              return (
                <Badge
                  key={genreId}
                  variant="secondary"
                  className="bg-cinema-gold/20 text-cinema-gold cursor-pointer hover:bg-cinema-gold/30"
                  onClick={() => handleGenreToggle(genreId)}
                >
                  {genre?.name}
                  <X className="h-3 w-3 ml-1" />
                </Badge>
              );
            })}
          </div>
          
          <Button
            onClick={onApplyFilter}
            className="bg-gradient-gold hover:shadow-glow transition-all duration-300"
          >
            Apply Filter
          </Button>
        </div>
      )}
    </div>
  );
};

export default GenreFilter;