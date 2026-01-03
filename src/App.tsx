import { useState } from 'react';
import { AuthProvider } from './contexts/AuthContext';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import CookieConsent from './components/CookieConsent';
import Home from './pages/Home';
import About from './pages/About';
import Services from './pages/Services';
import VideoGallery from './pages/VideoGallery';
import Testimonials from './pages/Testimonials';
import Contact from './pages/Contact';
import Booking from './pages/Booking';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';

function App() {
  const [currentPage, setCurrentPage] = useState('home');

  const renderPage = () => {
    const pageProps = { onNavigate: setCurrentPage };

    switch (currentPage) {
      case 'home':
        return <Home {...pageProps} />;
      case 'about':
        return <About {...pageProps} />;
      case 'services':
        return <Services {...pageProps} />;
      case 'videos':
        return <VideoGallery {...pageProps} />;
      case 'testimonials':
        return <Testimonials {...pageProps} />;
      case 'contact':
        return <Contact {...pageProps} />;
      case 'booking':
        return <Booking {...pageProps} />;
      case 'admin-login':
        return <AdminLogin {...pageProps} />;
      case 'admin-dashboard':
        return <AdminDashboard {...pageProps} />;
      default:
        return <Home {...pageProps} />;
    }
  };

  const isAdminPage = currentPage.startsWith('admin');

  return (
    <AuthProvider>
      <div className="min-h-screen bg-black">
        {!isAdminPage && <Navigation currentPage={currentPage} onNavigate={setCurrentPage} />}
        {renderPage()}
        {!isAdminPage && <Footer onNavigate={setCurrentPage} />}
        {!isAdminPage && <CookieConsent />}
      </div>
    </AuthProvider>
  );
}

export default App;
