import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Header from '@/components/Header';
import MovieGrid from '@/components/MovieGrid';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import { movieAPI, type Movie, type Genre } from '@/lib/movieApi';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const SearchResults = () => {
  const [searchParams] = useSearchParams();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [genres, setGenres] = useState<Genre[]>([]);
  const [selectedGenre, setSelectedGenre] = useState<string>('all');
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const query = searchParams.get('q') || '';
  const genreId = searchParams.get('genre');

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const fetchGenres = async () => {
    try {
      const response = await movieAPI.getGenres();
      setGenres(response.genres);
    } catch (error) {
      console.error('Failed to fetch genres:', error);
    }
  };

  const searchMovies = async (searchQuery: string, pageNum = 1, append = false) => {
    try {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await movieAPI.searchMovies(searchQuery, pageNum);

      if (append) {
        setMovies(prev => [...prev, ...response.results]);
      } else {
        setMovies(response.results);
      }

      setHasMore(pageNum < response.total_pages);
      setPage(pageNum);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to search movies',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const fetchMoviesByGenre = async (genreId: string, pageNum = 1, append = false) => {
    try {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await movieAPI.getMoviesByGenre(parseInt(genreId), pageNum);

      if (append) {
        setMovies(prev => [...prev, ...response.results]);
      } else {
        setMovies(response.results);
      }

      setHasMore(pageNum < response.total_pages);
      setPage(pageNum);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch movies by genre',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleLoadMore = () => {
    if (hasMore && !loadingMore) {
      if (query) {
        searchMovies(query, page + 1, true);
      } else if (selectedGenre) {
        fetchMoviesByGenre(selectedGenre, page + 1, true);
      }
    }
  };

  const handleSearch = (newQuery: string) => {
    navigate(`/search?q=${encodeURIComponent(newQuery)}`);
  };

  const handleGenreChange = (genreId: string) => {
    setSelectedGenre(genreId);
    setPage(1);
    if (genreId && genreId !== "all") {
      navigate(`/search?genre=${genreId}`);
      fetchMoviesByGenre(genreId, 1, false);
    } else {
      navigate('/search');
    }
  };

  useEffect(() => {
    fetchGenres();
  }, []);

  useEffect(() => {
    if (query) {
      setSelectedGenre('all');
      searchMovies(query, 1, false);
    } else if (genreId) {
      setSelectedGenre(genreId);
      fetchMoviesByGenre(genreId, 1, false);
    }
  }, [query, genreId]);

  // Infinite scroll
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 1000 &&
        hasMore &&
        !loadingMore &&
        !loading
      ) {
        handleLoadMore();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, loadingMore, loading, page, query, selectedGenre]);

  if (!isAuthenticated) {
    return null;
  }

  const getPageTitle = () => {
    if (query) return `Search results for "${query}"`;
    if (selectedGenre) {
      const genre = genres.find(g => g.id.toString() === selectedGenre);
      return `${genre?.name || 'Genre'} Movies`;
    }
    return 'Search Movies';
  };

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Header onSearch={handleSearch} searchQuery={query} />

      <main className="container mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-cinema-text mb-2">
              {getPageTitle()}
            </h1>
            {!loading && (
              <Badge variant="outline" className="border-cinema-gold text-cinema-gold">
                {movies.length} results
              </Badge>
            )}
          </div>

          {/* Genre Filter */}
          <div className="w-full sm:w-auto">
            <Select value={selectedGenre} onValueChange={handleGenreChange}>
              <SelectTrigger className="w-full sm:w-[200px] bg-cinema-card border-cinema-accent text-cinema-text">
                <SelectValue placeholder="Filter by genre" />
              </SelectTrigger>
              <SelectContent className="bg-cinema-card border-cinema-accent">
                <SelectItem value="all" className="text-cinema-text">All Genres</SelectItem>
                {genres.map((genre) => (
                  <SelectItem 
                    key={genre.id} 
                    value={genre.id.toString()}
                    className="text-cinema-text hover:bg-cinema-accent"
                  >
                    {genre.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <LoadingSkeleton count={20} />
        ) : (
          <>
            <MovieGrid movies={movies} />

            {loadingMore && (
              <div className="mt-8">
                <LoadingSkeleton count={5} />
              </div>
            )}

            {!hasMore && movies.length > 0 && (
              <div className="text-center mt-8">
                <p className="text-cinema-muted">No more results to load</p>
              </div>
            )}

            {movies.length === 0 && !loading && (
              <div className="text-center py-12">
                <h3 className="text-xl text-cinema-muted mb-2">No movies found</h3>
                <p className="text-cinema-muted">Try a different search term or browse by genre</p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default SearchResults;