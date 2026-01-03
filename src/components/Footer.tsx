import { Zap, Mail, Phone, MapPin, Facebook, Instagram, Twitter, Linkedin, Youtube } from 'lucide-react';

interface FooterProps {
  onNavigate: (page: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { name: 'Home', path: 'home' },
    { name: 'About', path: 'about' },
    { name: 'Services', path: 'services' },
    { name: 'Testimonials', path: 'testimonials' },
    { name: 'Contact', path: 'contact' },
  ];

  const socialLinks = [
    { icon: Instagram, href: 'https://instagram.com', label: 'Instagram' },
    { icon: Facebook, href: 'https://facebook.com', label: 'Facebook' },
    { icon: Twitter, href: 'https://twitter.com', label: 'TikTok' },
    { icon: Youtube, href: 'https://www.youtube.com/@AbzOfficialFit', label: 'YouTube' },
    { icon: Linkedin, href: 'https://linkedin.com', label: 'LinkedIn' },
  ];

  const handleNavigate = (path: string) => {
    onNavigate(path);
    window.scrollTo(0, 0);
  };

  return (
    <footer className="bg-black text-white border-t border-premium-gold-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div className="md:col-span-2">
            <div className="flex items-center space-x-3 mb-4">
              <div className="bg-premium-gold-500 p-2 rounded-lg">
                <Zap className="h-8 w-8 text-black fill-black" />
              </div>
              <div>
                <span className="text-2xl font-bold text-white">Abz</span>
                <span className="text-2xl font-bold text-premium-gold-500 ml-1">OFFICIAL FIT</span>
              </div>
            </div>
            <p className="text-gray-400 mb-6 max-w-md">
              Specialized coaching in boxing, strength, and muscle development for real, measurable results.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social, index) => (
                <a
                  key={index}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="bg-gray-900 p-3 rounded-lg hover:bg-premium-gold-500 hover:text-black transition-all transform hover:scale-110"
                >
                  <social.icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 text-premium-gold-500 uppercase">Quick Links</h3>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <button
                    onClick={() => handleNavigate(link.path)}
                    className="text-gray-400 hover:text-premium-gold-500 transition-colors"
                  >
                    {link.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-lg font-bold mb-4 text-premium-gold-500 uppercase">Contact</h3>
            <ul className="space-y-3">
              <li>
                <button
                  onClick={() => handleNavigate('contact')}
                  className="flex items-start space-x-3 text-gray-400 hover:text-premium-gold-500 transition-colors"
                >
                  <Mail className="h-5 w-5 flex-shrink-0 mt-0.5" />
                  <span className="text-sm">Send us a message</span>
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400 text-sm">
              {currentYear} Abz Official Fit. All rights reserved.
            </p>
            <div className="flex space-x-6 text-sm">
              <button className="text-gray-400 hover:text-premium-gold-500 transition-colors">
                Privacy Policy
              </button>
              <button className="text-gray-400 hover:text-premium-gold-500 transition-colors">
                Terms of Service
              </button>
              <button
                onClick={() => handleNavigate('admin-login')}
                className="text-gray-400 hover:text-premium-gold-500 transition-colors"
              >
                Admin
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
