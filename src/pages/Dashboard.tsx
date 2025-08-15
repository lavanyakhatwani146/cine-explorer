import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Shuffle, TrendingUp, Star, Calendar, Play } from 'lucide-react';
import Header from '@/components/Header';
import MovieGrid from '@/components/MovieGrid';
import LoadingSkeleton from '@/components/LoadingSkeleton';
import GenreFilter from '@/components/GenreFilter';
import { movieAPI, type Movie } from '@/lib/movieApi';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('discover');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [selectedGenres, setSelectedGenres] = useState<number[]>([]);
  const [showGenreFilter, setShowGenreFilter] = useState(false);
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
    }
  }, [isAuthenticated, navigate]);

  const fetchMovies = async (tabType: string, pageNum = 1, append = false, genreIds?: number[]) => {
    try {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      let response;
      switch (tabType) {
        case 'top-rated':
          response = await movieAPI.getTopRatedMovies(pageNum);
          break;
        case 'upcoming':
          response = await movieAPI.getUpcomingMovies(pageNum);
          break;
        case 'now-playing':
          response = await movieAPI.getNowPlayingMovies(pageNum);
          break;
        case 'popular':
          response = await movieAPI.getPopularMovies(pageNum);
          break;
        case 'discover':
        default:
          response = await movieAPI.getDiscoverMovies(pageNum, genreIds);
      }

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
        description: 'Failed to fetch movies',
        variant: 'destructive'
      });
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    setPage(1);
    setSelectedGenres([]);
    setShowGenreFilter(tab === 'discover');
    if (tab === 'discover') {
      fetchMovies(tab, 1, false, selectedGenres);
    } else {
      fetchMovies(tab, 1, false);
    }
  };

  const handleLoadMore = () => {
    if (hasMore && !loadingMore) {
      const genreIds = activeTab === 'discover' ? selectedGenres : undefined;
      fetchMovies(activeTab, page + 1, true, genreIds);
    }
  };

  const handleGenreFilterApply = () => {
    setPage(1);
    fetchMovies('discover', 1, false, selectedGenres);
  };

  const handleSearch = (query: string) => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
  };

  useEffect(() => {
    // Start with discover/random movies
    setShowGenreFilter(true);
    fetchMovies('discover');
  }, []);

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
  }, [hasMore, loadingMore, loading, page, activeTab]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-hero">
      <Header onSearch={handleSearch} />

      <main className="container mx-auto px-4 py-8">
        {/* Enhanced Hero Section */}
        <div className="text-center mb-12 relative">
          <div className="absolute inset-0 bg-gradient-backdrop opacity-50 rounded-2xl"></div>
          <div className="relative z-10 py-12">
            <h1 className="text-6xl font-bold text-glow mb-6 animate-fade-in">
              Discover Amazing Movies
            </h1>
            <p className="text-xl text-cinema-muted max-w-3xl mx-auto leading-relaxed">
              Explore an endless world of cinema with our intelligent discovery system.
              <br />Find your next favorite movie from millions of possibilities.
            </p>
          </div>
        </div>

        {/* Genre Filter */}
        {showGenreFilter && (
          <div className="mb-8 animate-fade-in">
            <GenreFilter
              selectedGenres={selectedGenres}
              onGenreChange={setSelectedGenres}
              onApplyFilter={handleGenreFilterApply}
            />
          </div>
        )}

        {/* Movie Categories */}
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
          <div className="flex justify-center mb-8">
            <TabsList className="bg-cinema-card border border-cinema-accent p-1 shadow-elegant">
              <TabsTrigger
                value="discover"
                className="data-[state=active]:bg-gradient-gold data-[state=active]:text-cinema-dark transition-all duration-300"
              >
                <Shuffle className="h-4 w-4 mr-2" />
                Discover
              </TabsTrigger>
              <TabsTrigger
                value="popular"
                className="data-[state=active]:bg-gradient-gold data-[state=active]:text-cinema-dark transition-all duration-300"
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Popular
              </TabsTrigger>
              <TabsTrigger
                value="top-rated"
                className="data-[state=active]:bg-gradient-gold data-[state=active]:text-cinema-dark transition-all duration-300"
              >
                <Star className="h-4 w-4 mr-2" />
                Top Rated
              </TabsTrigger>
              <TabsTrigger
                value="upcoming"
                className="data-[state=active]:bg-gradient-gold data-[state=active]:text-cinema-dark transition-all duration-300"
              >
                <Calendar className="h-4 w-4 mr-2" />
                Upcoming
              </TabsTrigger>
              <TabsTrigger
                value="now-playing"
                className="data-[state=active]:bg-gradient-gold data-[state=active]:text-cinema-dark transition-all duration-300"
              >
                <Play className="h-4 w-4 mr-2" />
                Now Playing
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="space-y-8">
            <TabsContent value={activeTab} className="mt-0">
              {loading ? (
                <LoadingSkeleton count={20} />
              ) : (
                <>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-3xl font-semibold text-cinema-text">
                      {activeTab === 'discover' && (
                        <span className="flex items-center gap-2">
                          <Shuffle className="h-6 w-6 text-cinema-gold" />
                          {selectedGenres.length > 0 ? 'Filtered Discovery' : 'Discover Movies'}
                        </span>
                      )}
                      {activeTab === 'popular' && (
                        <span className="flex items-center gap-2">
                          <TrendingUp className="h-6 w-6 text-cinema-gold" />
                          Popular Movies
                        </span>
                      )}
                      {activeTab === 'top-rated' && (
                        <span className="flex items-center gap-2">
                          <Star className="h-6 w-6 text-cinema-gold" />
                          Top Rated Movies
                        </span>
                      )}
                      {activeTab === 'upcoming' && (
                        <span className="flex items-center gap-2">
                          <Calendar className="h-6 w-6 text-cinema-gold" />
                          Upcoming Movies
                        </span>
                      )}
                      {activeTab === 'now-playing' && (
                        <span className="flex items-center gap-2">
                          <Play className="h-6 w-6 text-cinema-gold" />
                          Now Playing
                        </span>
                      )}
                    </h2>
                    <Badge variant="outline" className="border-cinema-gold text-cinema-gold text-lg px-3 py-1">
                      {movies.length} movies
                    </Badge>
                  </div>

                  <MovieGrid movies={movies} />

                  {loadingMore && (
                    <div className="mt-8">
                      <LoadingSkeleton count={5} />
                    </div>
                  )}

                  {!hasMore && movies.length > 0 && (
                    <div className="text-center mt-8">
                      <p className="text-cinema-muted">No more movies to load</p>
                    </div>
                  )}
                </>
              )}
            </TabsContent>
          </div>
        </Tabs>
      </main>
    </div>
  );
};

export default Dashboard;