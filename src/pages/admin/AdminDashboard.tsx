import { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { LogOut, Home, FileText, Youtube, Calendar, Package } from 'lucide-react';
import ContentManagement from './ContentManagement';
import VideoManagement from './VideoManagement';
import BookingManagement from './BookingManagement';
import ServicesPackagesManagement from './ServicesPackagesManagement';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
}

export default function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const { user, isAdmin, signOut, loading } = useAuth();
  const [activeTab, setActiveTab] = useState<'content' | 'videos' | 'bookings' | 'services'>('content');

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      onNavigate('admin-login');
    }
  }, [user, isAdmin, loading, onNavigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-premium-gold-500 text-xl">Loading...</div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return null;
  }

  const handleSignOut = async () => {
    await signOut();
    onNavigate('home');
  };

  return (
    <div className="min-h-screen bg-black pt-20">
      <div className="bg-gray-900 border-b border-premium-gold-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
            <div className="flex items-center space-x-4">
              <span className="text-gray-400 text-sm">{user.email}</span>
              <button
                onClick={() => onNavigate('home')}
                className="flex items-center space-x-2 text-gray-400 hover:text-premium-gold-500 transition-colors"
              >
                <Home className="h-5 w-5" />
                <span>Home</span>
              </button>
              <button
                onClick={handleSignOut}
                className="flex items-center space-x-2 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
              >
                <LogOut className="h-5 w-5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-900 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-1">
            <button
              onClick={() => setActiveTab('content')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition-colors ${
                activeTab === 'content'
                  ? 'text-premium-gold-500 border-b-2 border-premium-gold-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <FileText className="h-5 w-5" />
              <span>Site Content</span>
            </button>
            <button
              onClick={() => setActiveTab('videos')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition-colors ${
                activeTab === 'videos'
                  ? 'text-premium-gold-500 border-b-2 border-premium-gold-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Youtube className="h-5 w-5" />
              <span>Video Gallery</span>
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition-colors ${
                activeTab === 'bookings'
                  ? 'text-premium-gold-500 border-b-2 border-premium-gold-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Calendar className="h-5 w-5" />
              <span>Bookings</span>
            </button>
            <button
              onClick={() => setActiveTab('services')}
              className={`flex items-center space-x-2 px-6 py-4 font-semibold transition-colors ${
                activeTab === 'services'
                  ? 'text-premium-gold-500 border-b-2 border-premium-gold-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Package className="h-5 w-5" />
              <span>Services & Packages</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'content' ? <ContentManagement /> : activeTab === 'videos' ? <VideoManagement /> : activeTab === 'bookings' ? <BookingManagement onNavigate={onNavigate} /> : <ServicesPackagesManagement />}
      </div>
    </div>
  );
}
