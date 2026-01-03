import { useState } from 'react';
import { Menu, X, Zap } from 'lucide-react';

interface NavigationProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Navigation({ currentPage, onNavigate }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { name: 'Home', path: 'home' },
    { name: 'About', path: 'about' },
    { name: 'PACKAGES AND SERVICE', path: 'services' },
    { name: 'Video Gallery', path: 'videos' },
    { name: 'Testimonials', path: 'testimonials' },
    { name: 'Contact', path: 'contact' },
  ];

  const handleNavigate = (path: string) => {
    onNavigate(path);
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 bg-black shadow-lg z-50 border-b border-premium-gold-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div
            className="flex items-center space-x-3 cursor-pointer group"
            onClick={() => handleNavigate('home')}
          >
            <div className="bg-premium-gold-500 p-2 rounded-lg group-hover:bg-premium-gold-400 transition-colors">
              <Zap className="h-8 w-8 text-black fill-black" />
            </div>
            <div>
              <span className="text-2xl font-bold text-white tracking-tight">Abz</span>
              <span className="text-2xl font-bold text-premium-gold-500 ml-1">OFFICIAL FIT</span>
            </div>
          </div>

          <div className="hidden lg:flex items-center space-x-8">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => handleNavigate(item.path)}
                className={`text-sm font-semibold transition-colors uppercase tracking-wide ${
                  currentPage === item.path
                    ? 'text-premium-gold-500'
                    : 'text-gray-300 hover:text-premium-gold-400'
                }`}
              >
                {item.name}
              </button>
            ))}
            <button
              onClick={() => handleNavigate('booking')}
              className="bg-premium-gold-500 text-black px-6 py-3 rounded-lg hover:bg-premium-gold-400 transition-all font-bold uppercase tracking-wide transform hover:scale-105"
            >
              Book Now
            </button>
          </div>

          <button
            className="lg:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="h-6 w-6 text-white" />
            ) : (
              <Menu className="h-6 w-6 text-white" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden bg-black border-t border-premium-gold-500">
          <div className="px-4 py-4 space-y-3">
            {navItems.map((item) => (
              <button
                key={item.path}
                onClick={() => handleNavigate(item.path)}
                className={`block w-full text-left px-4 py-3 rounded-lg text-base font-semibold uppercase ${
                  currentPage === item.path
                    ? 'bg-premium-gold-500 text-black'
                    : 'text-gray-300 hover:bg-gray-900'
                }`}
              >
                {item.name}
              </button>
            ))}
            <button
              onClick={() => handleNavigate('booking')}
              className="w-full bg-premium-gold-500 text-black px-6 py-4 rounded-lg hover:bg-premium-gold-400 transition-all font-bold uppercase"
            >
              Book Now
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}
