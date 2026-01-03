import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, CreditCard as Edit2, Trash2, X, Save, Eye, EyeOff, Youtube, RefreshCw, Link as LinkIcon } from 'lucide-react';

interface Video {
  id: string;
  title: string;
  description: string;
  youtube_url: string;
  youtube_video_id: string;
  thumbnail_url: string;
  display_order: number;
  is_active: boolean;
  created_at: string;
}

interface ChannelSettings {
  id: string;
  channel_url: string;
  channel_id: string | null;
  auto_sync: boolean;
  last_synced_at: string | null;
}

export default function VideoManagement() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingVideo, setEditingVideo] = useState<Video | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    youtube_url: '',
    display_order: 0,
    is_active: true,
  });
  const [urlError, setUrlError] = useState('');
  const [channelSettings, setChannelSettings] = useState<ChannelSettings | null>(null);
  const [channelUrl, setChannelUrl] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [showChannelModal, setShowChannelModal] = useState(false);

  useEffect(() => {
    fetchVideos();
    fetchChannelSettings();
  }, []);

  const fetchVideos = async () => {
    try {
      const { data } = await supabase
        .from('youtube_videos')
        .select('*')
        .order('display_order', { ascending: true });

      if (data) setVideos(data);
    } catch (error) {
      console.error('Error fetching videos:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchChannelSettings = async () => {
    try {
      const { data } = await supabase
        .from('youtube_channel_settings')
        .select('*')
        .maybeSingle();

      if (data) {
        setChannelSettings(data);
        setChannelUrl(data.channel_url);
      }
    } catch (error) {
      console.error('Error fetching channel settings:', error);
    }
  };

  const syncChannelVideos = async () => {
    if (!channelUrl) {
      alert('Please enter a YouTube channel URL');
      return;
    }

    setSyncing(true);
    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/fetch-youtube-channel`;
      const { data: { session } } = await supabase.auth.getSession();

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ channelUrl }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch channel videos');
      }

      if (!result.videos || result.videos.length === 0) {
        alert('No videos found in this channel');
        return;
      }

      const videosToInsert = result.videos.map((video: any, index: number) => ({
        title: video.title,
        description: video.description || '',
        youtube_url: `https://www.youtube.com/watch?v=${video.id}`,
        youtube_video_id: video.id,
        thumbnail_url: video.thumbnailUrl,
        display_order: index,
        is_active: true,
        synced_from_channel: true,
        published_at: video.publishedAt,
      }));

      const existingVideoIds = videos.map(v => v.youtube_video_id);
      const newVideos = videosToInsert.filter(v => !existingVideoIds.includes(v.youtube_video_id));

      if (newVideos.length === 0) {
        alert('All videos from this channel are already in your gallery');
      } else {
        const { error } = await supabase
          .from('youtube_videos')
          .insert(newVideos);

        if (error) throw error;

        alert(`Successfully synced ${newVideos.length} new videos!`);
      }

      if (channelSettings) {
        await supabase
          .from('youtube_channel_settings')
          .update({
            channel_id: result.channelId,
            last_synced_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          })
          .eq('id', channelSettings.id);
      } else {
        await supabase
          .from('youtube_channel_settings')
          .insert({
            channel_url: channelUrl,
            channel_id: result.channelId,
            last_synced_at: new Date().toISOString(),
          });
      }

      await fetchVideos();
      await fetchChannelSettings();
      setShowChannelModal(false);
    } catch (error) {
      console.error('Error syncing channel:', error);
      alert(`Error: ${error instanceof Error ? error.message : 'Failed to sync channel videos'}`);
    } finally {
      setSyncing(false);
    }
  };

  const extractYoutubeId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
      /^([a-zA-Z0-9_-]{11})$/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  const handleUrlChange = (url: string) => {
    setFormData({ ...formData, youtube_url: url });
    const videoId = extractYoutubeId(url);
    if (url && !videoId) {
      setUrlError('Invalid YouTube URL. Please use a valid YouTube video URL or ID.');
    } else {
      setUrlError('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const videoId = extractYoutubeId(formData.youtube_url);
    if (!videoId) {
      setUrlError('Invalid YouTube URL');
      return;
    }

    const thumbnailUrl = `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
    const fullYoutubeUrl = formData.youtube_url.includes('youtube.com') || formData.youtube_url.includes('youtu.be')
      ? formData.youtube_url
      : `https://www.youtube.com/watch?v=${videoId}`;

    try {
      if (editingVideo) {
        const { error } = await supabase
          .from('youtube_videos')
          .update({
            title: formData.title,
            description: formData.description,
            youtube_url: fullYoutubeUrl,
            youtube_video_id: videoId,
            thumbnail_url: thumbnailUrl,
            display_order: formData.display_order,
            is_active: formData.is_active,
            updated_at: new Date().toISOString(),
          })
          .eq('id', editingVideo.id);

        if (error) {
          console.error('Error updating video:', error);
          alert(`Failed to update video: ${error.message}`);
          return;
        }
      } else {
        const { error } = await supabase
          .from('youtube_videos')
          .insert([{
            title: formData.title,
            description: formData.description,
            youtube_url: fullYoutubeUrl,
            youtube_video_id: videoId,
            thumbnail_url: thumbnailUrl,
            display_order: formData.display_order,
            is_active: formData.is_active,
          }]);

        if (error) {
          console.error('Error adding video:', error);
          alert(`Failed to add video: ${error.message}`);
          return;
        }
      }

      alert('Video saved successfully!');
      setShowModal(false);
      setEditingVideo(null);
      resetForm();
      fetchVideos();
    } catch (error) {
      console.error('Error saving video:', error);
      alert(`An error occurred: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  };

  const handleEdit = (video: Video) => {
    setEditingVideo(video);
    setFormData({
      title: video.title,
      description: video.description,
      youtube_url: video.youtube_url,
      display_order: video.display_order,
      is_active: video.is_active,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this video?')) return;

    try {
      const { error } = await supabase
        .from('youtube_videos')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchVideos();
    } catch (error) {
      console.error('Error deleting video:', error);
    }
  };

  const toggleActive = async (video: Video) => {
    try {
      const { error } = await supabase
        .from('youtube_videos')
        .update({ is_active: !video.is_active })
        .eq('id', video.id);

      if (error) throw error;
      fetchVideos();
    } catch (error) {
      console.error('Error toggling video status:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      youtube_url: '',
      display_order: 0,
      is_active: true,
    });
    setUrlError('');
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingVideo(null);
    resetForm();
  };

  if (loading) {
    return <div className="text-white">Loading...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
            <Youtube className="h-7 w-7 text-premium-gold-500" />
            <span>Video Gallery Management</span>
          </h2>
          <p className="text-gray-400 text-sm mt-1">Manage YouTube training videos</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowChannelModal(true)}
            className="flex items-center space-x-2 bg-gray-800 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors font-semibold"
          >
            <LinkIcon className="h-5 w-5" />
            <span>Sync Channel</span>
          </button>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center space-x-2 bg-premium-gold-500 text-black px-4 py-2 rounded-lg hover:bg-premium-gold-400 transition-colors font-semibold"
          >
            <Plus className="h-5 w-5" />
            <span>Add Video</span>
          </button>
        </div>
      </div>

      {channelSettings && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Youtube className="h-5 w-5 text-premium-gold-500" />
              <div>
                <p className="text-white font-semibold">Synced Channel</p>
                <p className="text-gray-400 text-sm">{channelSettings.channel_url}</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              {channelSettings.last_synced_at && (
                <p className="text-gray-400 text-sm">
                  Last synced: {new Date(channelSettings.last_synced_at).toLocaleString()}
                </p>
              )}
              <button
                onClick={syncChannelVideos}
                disabled={syncing}
                className="flex items-center space-x-2 bg-premium-gold-500 text-black px-4 py-2 rounded-lg hover:bg-premium-gold-400 transition-colors font-semibold disabled:opacity-50"
              >
                <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
                <span>{syncing ? 'Syncing...' : 'Refresh'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {videos.length === 0 ? (
        <div className="bg-gray-900 rounded-lg p-12 text-center">
          <Youtube className="h-16 w-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No videos added yet</p>
          <p className="text-gray-500 text-sm mt-2">Click "Add Video" to get started</p>
        </div>
      ) : (
        <div className="bg-gray-900 rounded-lg overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-800 border-b border-gray-700">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Thumbnail
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Order
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {videos.map((video) => (
                <tr key={video.id} className="hover:bg-gray-800">
                  <td className="px-6 py-4">
                    <img
                      src={video.thumbnail_url}
                      alt={video.title}
                      className="w-24 h-14 object-cover rounded"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="text-sm font-semibold text-white">{video.title}</p>
                      {video.description && (
                        <p className="text-xs text-gray-400 mt-1 line-clamp-1">{video.description}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-300">{video.display_order}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => toggleActive(video)}
                      className={`px-3 py-1 text-xs font-semibold rounded-full flex items-center space-x-1 ${
                        video.is_active
                          ? 'bg-green-500 bg-opacity-20 text-green-500'
                          : 'bg-red-500 bg-opacity-20 text-red-500'
                      }`}
                    >
                      {video.is_active ? (
                        <>
                          <Eye className="h-3 w-3" />
                          <span>Active</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="h-3 w-3" />
                          <span>Hidden</span>
                        </>
                      )}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm space-x-2">
                    <a
                      href={video.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-400 hover:text-premium-gold-500 inline-block mr-3"
                    >
                      <Youtube className="h-5 w-5" />
                    </a>
                    <button
                      onClick={() => handleEdit(video)}
                      className="text-premium-gold-500 hover:text-premium-gold-400"
                    >
                      <Edit2 className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleDelete(video.id)}
                      className="text-red-500 hover:text-red-400 ml-3"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-800 sticky top-0 bg-gray-900">
              <h3 className="text-xl font-bold text-white">
                {editingVideo ? 'Edit Video' : 'Add New Video'}
              </h3>
              <button onClick={closeModal} className="text-gray-400 hover:text-white">
                <X className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-white text-sm font-semibold mb-2">
                  Video Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-premium-gold-500"
                  placeholder="e.g., Boxing Training Session"
                  required
                />
              </div>

              <div>
                <label className="block text-white text-sm font-semibold mb-2">
                  YouTube URL or Video ID *
                </label>
                <input
                  type="text"
                  value={formData.youtube_url}
                  onChange={(e) => handleUrlChange(e.target.value)}
                  className={`w-full px-4 py-2 bg-black border rounded-lg text-white focus:outline-none ${
                    urlError ? 'border-red-500' : 'border-gray-700 focus:border-premium-gold-500'
                  }`}
                  placeholder="https://www.youtube.com/watch?v=... or video ID"
                  required
                />
                {urlError && <p className="text-red-500 text-xs mt-1">{urlError}</p>}
                <p className="text-gray-400 text-xs mt-1">
                  Supported formats: Full URL, Share URL, or just the video ID
                </p>
              </div>

              <div>
                <label className="block text-white text-sm font-semibold mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-premium-gold-500 min-h-[100px]"
                  placeholder="Brief description of the video (optional)"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.display_order ?? ""}
                    onChange={(e) => setFormData({ ...formData, display_order: e.target.value === '' ? 0 : parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-premium-gold-500"
                    min="0"
                  />
                  <p className="text-gray-400 text-xs mt-1">Lower numbers appear first</p>
                </div>

                <div>
                  <label className="block text-white text-sm font-semibold mb-2">
                    Status
                  </label>
                  <div className="flex items-center space-x-2 mt-3">
                    <input
                      type="checkbox"
                      id="is_active"
                      checked={formData.is_active}
                      onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                      className="w-4 h-4 text-premium-gold-500 bg-black border-gray-700 rounded focus:ring-premium-gold-500"
                    />
                    <label htmlFor="is_active" className="text-white text-sm">
                      Show on website
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-800">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-6 py-2 border border-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!!urlError}
                  className="flex items-center space-x-2 px-6 py-2 bg-premium-gold-500 text-black font-semibold rounded-lg hover:bg-premium-gold-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Save className="h-5 w-5" />
                  <span>{editingVideo ? 'Update' : 'Add Video'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showChannelModal && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-lg max-w-2xl w-full">
            <div className="flex justify-between items-center p-6 border-b border-gray-800">
              <h3 className="text-xl font-bold text-white flex items-center space-x-2">
                <Youtube className="h-6 w-6 text-premium-gold-500" />
                <span>Sync YouTube Channel</span>
              </h3>
              <button onClick={() => setShowChannelModal(false)} className="text-gray-400 hover:text-white">
                <X className="h-6 w-6" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-white text-sm font-semibold mb-2">
                  YouTube Channel URL
                </label>
                <input
                  type="text"
                  value={channelUrl}
                  onChange={(e) => setChannelUrl(e.target.value)}
                  className="w-full px-4 py-2 bg-black border border-gray-700 rounded-lg text-white focus:outline-none focus:border-premium-gold-500"
                  placeholder="https://www.youtube.com/@channelname or https://www.youtube.com/channel/UC..."
                />
                <p className="text-gray-400 text-xs mt-2">
                  Enter your YouTube channel URL. All public videos from this channel will be synced to your gallery.
                </p>
              </div>

              <div className="bg-gray-800 border border-gray-700 rounded-lg p-4">
                <h4 className="text-white font-semibold mb-2 flex items-center space-x-2">
                  <LinkIcon className="h-4 w-4 text-premium-gold-500" />
                  <span>How to find your channel URL</span>
                </h4>
                <ul className="text-gray-400 text-sm space-y-1 list-disc list-inside">
                  <li>Go to your YouTube channel page</li>
                  <li>Copy the URL from your browser address bar</li>
                  <li>Paste it here and click "Sync Videos"</li>
                </ul>
              </div>

              <div className="flex justify-end space-x-3 pt-4 border-t border-gray-800">
                <button
                  type="button"
                  onClick={() => setShowChannelModal(false)}
                  className="px-6 py-2 border border-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors"
                  disabled={syncing}
                >
                  Cancel
                </button>
                <button
                  onClick={syncChannelVideos}
                  disabled={syncing || !channelUrl}
                  className="flex items-center space-x-2 px-6 py-2 bg-premium-gold-500 text-black font-semibold rounded-lg hover:bg-premium-gold-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RefreshCw className={`h-5 w-5 ${syncing ? 'animate-spin' : ''}`} />
                  <span>{syncing ? 'Syncing...' : 'Sync Videos'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
