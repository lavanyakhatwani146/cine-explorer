import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, User, Heart, Film, LogOut, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/contexts/AuthContext';
import { themeService, themes, type Theme } from '@/lib/themes';

interface HeaderProps {
  onSearch?: (query: string) => void;
  searchQuery?: string;
}

const Header: React.FC<HeaderProps> = ({ onSearch, searchQuery = '' }) => {
  const [search, setSearch] = useState(searchQuery);
  const [currentTheme, setCurrentTheme] = useState(themeService.getCurrentTheme());
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      onSearch?.(search.trim());
      navigate(`/search?q=${encodeURIComponent(search.trim())}`);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleThemeChange = (theme: Theme) => {
    themeService.setTheme(theme);
    setCurrentTheme(theme);
  };

  return (
    <header className="sticky top-0 z-50 bg-gradient-card/95 backdrop-blur-md border-b border-cinema-accent shadow-elegant">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-2 hover:scale-105 transition-transform">
            <Film className="h-8 w-8 text-cinema-gold" />
            <span className="text-2xl font-bold text-glow">CineExplorer</span>
          </Link>

          {/* Search */}
          <form onSubmit={handleSearchSubmit} className="flex-1 max-w-2xl">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-cinema-muted" />
              <Input
                type="text"
                placeholder="Search movies..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10 bg-cinema-accent border-cinema-card text-cinema-text placeholder:text-cinema-muted focus:border-cinema-gold"
              />
            </div>
          </form>

          {/* User Menu */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-cinema-text hover:text-cinema-gold hover:bg-cinema-accent"
            >
              <Link to="/favorites">
                <Heart className="h-4 w-4 mr-2" />
                Favorites
              </Link>
            </Button>

            {/* Theme Selector */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-cinema-text hover:text-cinema-gold hover:bg-cinema-accent"
                >
                  <Palette className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-cinema-card border-cinema-accent">
                <DropdownMenuLabel className="text-cinema-gold">Themes</DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-cinema-accent" />
                {Object.entries(themes).map(([key, theme]) => (
                  <DropdownMenuItem
                    key={key}
                    onClick={() => handleThemeChange(key as Theme)}
                    className={`text-cinema-text hover:bg-cinema-accent ${
                      currentTheme === key ? 'bg-cinema-accent' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: theme.colors.primary }}
                      />
                      <div>
                        <div className="font-medium">{theme.name}</div>
                        <div className="text-xs text-cinema-muted">{theme.description}</div>
                      </div>
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* User Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-cinema-text hover:text-cinema-gold hover:bg-cinema-accent"
                >
                  <User className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-cinema-card border-cinema-accent">
                <DropdownMenuLabel className="text-cinema-gold">
                  {user?.name || user?.email}
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-cinema-accent" />
                <DropdownMenuItem 
                  onClick={handleLogout}
                  className="text-cinema-text hover:bg-cinema-accent"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;