import { useState, useEffect } from 'react';
import { Play, ExternalLink } from 'lucide-react';
import { supabase } from '../lib/supabase';

interface VideoGalleryProps {
  onNavigate: (page: string) => void;
}

interface Video {
  id: string;
  title: string;
  description: string;
  youtube_url: string;
  youtube_video_id: string;
  thumbnail_url: string;
  display_order: number;
}

export default function VideoGallery({ onNavigate }: VideoGalleryProps) {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);

  useEffect(() => {
    fetchVideos();
  }, []);

  const fetchVideos = async () => {
    try {
      const { data, error } = await supabase
        .from('youtube_videos')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true });

      if (error) throw error;
      setVideos(data || []);
    } catch (error) {
      console.error('Error fetching videos:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEmbedUrl = (videoId: string) => {
    return `https://www.youtube.com/embed/${videoId}`;
  };

  return (
    <div className="min-h-screen pt-20 bg-black">
      <section className="py-24 bg-gradient-to-b from-black to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-block bg-premium-gold-500 px-4 py-2 rounded-full mb-6">
            <span className="text-black font-bold uppercase text-sm tracking-wider">Training Videos</span>
          </div>
          <h1 className="text-6xl font-black text-white mb-6 uppercase tracking-tight">
            Watch Abz <span className="text-premium-gold-500">In Action</span>
          </h1>
          <div className="w-24 h-1 bg-premium-gold-500 mx-auto mb-8"></div>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto">
            Get a glimpse of professional training techniques and real results
          </p>
        </div>
      </section>

      <section className="py-20 bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {loading ? (
            <div className="text-center py-20">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-premium-gold-500"></div>
              <p className="text-gray-400 mt-4">Loading videos...</p>
            </div>
          ) : videos.length === 0 ? (
            <div className="text-center py-20">
              <Play className="h-16 w-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-xl">No videos available yet</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {videos.map((video) => (
                <div
                  key={video.id}
                  className="bg-black border-2 border-gray-800 rounded-2xl overflow-hidden hover:border-premium-gold-500 transition-all group cursor-pointer"
                  onClick={() => setSelectedVideo(video)}
                >
                  <div className="relative aspect-video">
                    <img
                      src={video.thumbnail_url}
                      alt={video.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-40 flex items-center justify-center group-hover:bg-opacity-60 transition-all">
                      <div className="bg-premium-gold-500 rounded-full p-4 group-hover:scale-110 transition-transform">
                        <Play className="h-8 w-8 text-black fill-black" />
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-white mb-2 uppercase">{video.title}</h3>
                    {video.description && (
                      <p className="text-gray-400 text-sm line-clamp-2">{video.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {selectedVideo && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedVideo(null)}
        >
          <div
            className="bg-gray-900 rounded-2xl max-w-5xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-video">
              <iframe
                src={getEmbedUrl(selectedVideo.youtube_video_id)}
                title={selectedVideo.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>
            <div className="p-6">
              <h2 className="text-2xl font-black text-white mb-2 uppercase">{selectedVideo.title}</h2>
              {selectedVideo.description && (
                <p className="text-gray-400 mb-4">{selectedVideo.description}</p>
              )}
              <div className="flex justify-between items-center">
                <a
                  href={selectedVideo.youtube_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 text-premium-gold-500 hover:text-premium-gold-400 font-bold"
                >
                  <span>Watch on YouTube</span>
                  <ExternalLink className="h-4 w-4" />
                </a>
                <button
                  onClick={() => setSelectedVideo(null)}
                  className="bg-gray-800 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-all font-bold uppercase"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <section className="py-20 bg-black">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-5xl font-black text-white mb-6 uppercase tracking-tight">
            Ready To Start <span className="text-premium-gold-500">Your Journey?</span>
          </h2>
          <p className="text-xl text-gray-300 mb-10">
            Join Abz and experience world-class training that delivers real results
          </p>
          <div className="flex flex-col sm:flex-row justify-center space-y-4 sm:space-y-0 sm:space-x-4">
            <button
              onClick={() => onNavigate('booking')}
              className="bg-premium-gold-500 text-black px-10 py-4 rounded-lg text-lg font-bold hover:bg-premium-gold-400 transition-all uppercase tracking-wide"
            >
              Get Started
            </button>
            <button
              onClick={() => onNavigate('services')}
              className="bg-transparent border-2 border-premium-gold-500 text-premium-gold-500 px-10 py-4 rounded-lg text-lg font-bold hover:bg-premium-gold-500 hover:text-black transition-all uppercase tracking-wide"
            >
              View Services
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
