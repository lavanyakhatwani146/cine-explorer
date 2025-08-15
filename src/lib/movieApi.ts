import axios from 'axios';

// Using a demo key - in production, this would be in an environment variable
const API_KEY = '50a0f3b853c1a800ec038bf6e2806fe7';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p';

export interface Movie {
  id: number;
  title: string;
  poster_path: string;
  backdrop_path: string;
  overview: string;
  vote_average: number;
  release_date: string;
  genre_ids: number[];
  popularity: number;
  adult: boolean;
  original_language: string;
  original_title: string;
  video: boolean;
  vote_count: number;
}

export interface MovieDetails extends Movie {
  genres: { id: number; name: string }[];
  runtime: number;
  budget: number;
  revenue: number;
  production_companies: { id: number; name: string; logo_path: string }[];
  production_countries: { iso_3166_1: string; name: string }[];
  spoken_languages: { english_name: string; iso_639_1: string; name: string }[];
  status: string;
  tagline: string;
}

export interface MovieResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

export interface Genre {
  id: number;
  name: string;
}

class MovieAPIService {
  private apiKey = API_KEY;
  private baseURL = BASE_URL;

  private async request<T>(endpoint: string, params?: Record<string, any>): Promise<T> {
    try {
      const response = await axios.get(`${this.baseURL}${endpoint}`, {
        params: {
          api_key: this.apiKey,
          ...params
        }
      });
      return response.data;
    } catch (error) {
      console.error('Movie API Error:', error);
      throw new Error('Failed to fetch movie data');
    }
  }

  async getPopularMovies(page = 1): Promise<MovieResponse> {
    return this.request<MovieResponse>('/movie/popular', { page });
  }

  async getTopRatedMovies(page = 1): Promise<MovieResponse> {
    return this.request<MovieResponse>('/movie/top_rated', { page });
  }

  async getUpcomingMovies(page = 1): Promise<MovieResponse> {
    return this.request<MovieResponse>('/movie/upcoming', { page });
  }

  async getDiscoverMovies(page = 1, genreIds?: number[]): Promise<MovieResponse> {
    const params: any = { page, sort_by: 'popularity.desc' };
    if (genreIds && genreIds.length > 0) {
      params.with_genres = genreIds.join(',');
    }
    return this.request<MovieResponse>('/discover/movie', params);
  }

  async getNowPlayingMovies(page = 1): Promise<MovieResponse> {
    return this.request<MovieResponse>('/movie/now_playing', { page });
  }

  async searchMovies(query: string, page = 1): Promise<MovieResponse> {
    return this.request<MovieResponse>('/search/movie', { query, page });
  }

  async getMovieDetails(movieId: number): Promise<MovieDetails> {
    return this.request<MovieDetails>(`/movie/${movieId}`);
  }

  async getGenres(): Promise<{ genres: Genre[] }> {
    return this.request<{ genres: Genre[] }>('/genre/movie/list');
  }

  async getMoviesByGenre(genreId: number, page = 1): Promise<MovieResponse> {
    return this.request<MovieResponse>('/discover/movie', {
      with_genres: genreId,
      page
    });
  }

  getImageURL(path: string, size: 'w200' | 'w300' | 'w400' | 'w500' | 'w780' | 'original' = 'w500'): string {
    if (!path) return '/placeholder.svg';
    return `${IMAGE_BASE_URL}/${size}${path}`;
  }

  getPosterURL(path: string): string {
    return this.getImageURL(path, 'w500');
  }

  getBackdropURL(path: string): string {
    return this.getImageURL(path, 'w780');
  }
}

export const movieAPI = new MovieAPIService();