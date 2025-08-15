import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Heart, Star, Clock, Calendar, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import Header from '@/components/Header';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import { movieAPI, type MovieDetails } from '@/lib/movieApi';
import { favoritesService } from '@/lib/favorites';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const MovieDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<MovieDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorite, setIsFavorite] = useState(false);
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const fetchMovieDetails = async () => {
    if (!id) return;

    try {
      setLoading(true);
      const movieData = await movieAPI.getMovieDetails(parseInt(id));
      setMovie(movieData);
      setIsFavorite(favoritesService.isFavorite(movieData.id));
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to load movie details',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleFavoriteToggle = () => {
    if (!movie) return;

    const newFavoriteStatus = favoritesService.toggleFavorite(movie);
    setIsFavorite(newFavoriteStatus);
    
    toast({
      title: newFavoriteStatus ? 'Added to favorites' : 'Removed from favorites',
      description: movie.title
    });
  };

  const handleSearch = (query: string) => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  useEffect(() => {
    fetchMovieDetails();
  }, [id]);

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-hero">
        <Header onSearch={handleSearch} />
        <main className="container mx-auto px-4 py-8">
          <LoadingSkeleton count={1} />
        </main>
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-screen bg-gradient-hero">
        <Header onSearch={handleSearch} />
        <main className="container mx-auto px-4 py-8">
          <div className="text-center py-12">
            <h1 className="text-2xl text-cinema-text mb-4">Movie not found</h1>
            <Button onClick={() => navigate('/dashboard')} variant="outline">
              Back to Dashboard
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatRuntime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Header onSearch={handleSearch} />

      <main className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate(-1)}
          className="mb-6 text-cinema-text hover:text-cinema-gold"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        {/* Movie Hero Section */}
        <div className="relative mb-8 rounded-xl overflow-hidden">
          {movie.backdrop_path && (
            <div className="relative h-[500px]">
              <img
                src={movieAPI.getBackdropURL(movie.backdrop_path)}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-overlay" />
              
              <div className="absolute bottom-6 left-6 right-6">
                <div className="flex flex-col md:flex-row gap-6">
                  <img
                    src={movieAPI.getPosterURL(movie.poster_path)}
                    alt={movie.title}
                    className="w-48 h-72 object-cover rounded-lg shadow-elegant hidden md:block"
                  />
                  
                  <div className="flex-1 space-y-4">
                    <h1 className="text-4xl md:text-5xl font-bold text-glow">
                      {movie.title}
                    </h1>
                    
                    {movie.tagline && (
                      <p className="text-xl text-cinema-gold italic">
                        "{movie.tagline}"
                      </p>
                    )}
                    
                    <div className="flex flex-wrap gap-3">
                      <Badge className="bg-cinema-gold/20 text-cinema-gold">
                        <Star className="h-3 w-3 mr-1 fill-current" />
                        {movie.vote_average.toFixed(1)}
                      </Badge>
                      
                      <Badge variant="outline" className="border-cinema-accent text-cinema-text">
                        <Calendar className="h-3 w-3 mr-1" />
                        {new Date(movie.release_date).getFullYear()}
                      </Badge>
                      
                      {movie.runtime && (
                        <Badge variant="outline" className="border-cinema-accent text-cinema-text">
                          <Clock className="h-3 w-3 mr-1" />
                          {formatRuntime(movie.runtime)}
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {movie.genres.map((genre) => (
                        <Badge
                          key={genre.id}
                          variant="secondary"
                          className="bg-cinema-accent text-cinema-text"
                        >
                          {genre.name}
                        </Badge>
                      ))}
                    </div>

                    <Button
                      onClick={handleFavoriteToggle}
                      className={`${
                        isFavorite 
                          ? 'bg-red-500 hover:bg-red-600' 
                          : 'bg-gradient-gold hover:shadow-glow'
                      } transition-all duration-300`}
                    >
                      <Heart className={`h-4 w-4 mr-2 ${isFavorite ? 'fill-current' : ''}`} />
                      {isFavorite ? 'Remove from Favorites' : 'Add to Favorites'}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Movie Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-gradient-card border-cinema-accent">
              <CardContent className="p-6">
                <h2 className="text-2xl font-semibold text-cinema-gold mb-4">Overview</h2>
                <p className="text-cinema-text leading-relaxed text-lg">
                  {movie.overview}
                </p>
              </CardContent>
            </Card>

            {/* Production Companies */}
            {movie.production_companies.length > 0 && (
              <Card className="bg-gradient-card border-cinema-accent">
                <CardContent className="p-6">
                  <h2 className="text-2xl font-semibold text-cinema-gold mb-4">
                    Production Companies
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {movie.production_companies.map((company) => (
                      <div key={company.id} className="flex items-center gap-3">
                        {company.logo_path && (
                          <img
                            src={movieAPI.getImageURL(company.logo_path, 'w200')}
                            alt={company.name}
                            className="w-12 h-12 object-contain bg-white rounded p-1"
                          />
                        )}
                        <span className="text-cinema-text">{company.name}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card className="bg-gradient-card border-cinema-accent">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold text-cinema-gold mb-4">Movie Facts</h3>
                <div className="space-y-4">
                  <div>
                    <span className="text-cinema-muted">Status</span>
                    <p className="text-cinema-text font-medium">{movie.status}</p>
                  </div>
                  
                  <div>
                    <span className="text-cinema-muted">Original Language</span>
                    <p className="text-cinema-text font-medium uppercase">
                      {movie.original_language}
                    </p>
                  </div>

                  {movie.budget > 0 && (
                    <div>
                      <span className="text-cinema-muted">Budget</span>
                      <p className="text-cinema-text font-medium">
                        {formatCurrency(movie.budget)}
                      </p>
                    </div>
                  )}

                  {movie.revenue > 0 && (
                    <div>
                      <span className="text-cinema-muted">Revenue</span>
                      <p className="text-cinema-text font-medium">
                        {formatCurrency(movie.revenue)}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Poster for mobile */}
            <div className="md:hidden">
              <img
                src={movieAPI.getPosterURL(movie.poster_path)}
                alt={movie.title}
                className="w-full rounded-lg shadow-elegant"
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MovieDetail;