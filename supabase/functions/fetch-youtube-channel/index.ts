import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface YouTubeVideo {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  publishedAt: string;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { channelUrl } = await req.json();
    
    if (!channelUrl) {
      return new Response(
        JSON.stringify({ error: "Channel URL is required" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const YOUTUBE_API_KEY = Deno.env.get("YOUTUBE_API_KEY");
    
    if (!YOUTUBE_API_KEY) {
      return new Response(
        JSON.stringify({ error: "YouTube API key not configured" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const channelId = extractChannelId(channelUrl);
    
    if (!channelId) {
      return new Response(
        JSON.stringify({ error: "Invalid YouTube channel URL" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const uploadsPlaylistId = await getUploadsPlaylistId(channelId, YOUTUBE_API_KEY);
    
    if (!uploadsPlaylistId) {
      return new Response(
        JSON.stringify({ error: "Could not find channel uploads" }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const videos = await fetchPlaylistVideos(uploadsPlaylistId, YOUTUBE_API_KEY);

    return new Response(
      JSON.stringify({ videos, channelId }),
      {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error fetching YouTube videos:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

function extractChannelId(url: string): string | null {
  const patterns = [
    /youtube\.com\/channel\/([a-zA-Z0-9_-]+)/,
    /youtube\.com\/c\/([a-zA-Z0-9_-]+)/,
    /youtube\.com\/@([a-zA-Z0-9_-]+)/,
    /^([a-zA-Z0-9_-]{24})$/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }
  return null;
}

async function getUploadsPlaylistId(channelId: string, apiKey: string): Promise<string | null> {
  try {
    let url = `https://www.googleapis.com/youtube/v3/channels?key=${apiKey}&part=contentDetails`;
    
    if (channelId.startsWith('UC')) {
      url += `&id=${channelId}`;
    } else {
      url += `&forUsername=${channelId}`;
    }

    const response = await fetch(url);
    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      const handleUrl = `https://www.googleapis.com/youtube/v3/search?key=${apiKey}&part=snippet&type=channel&q=${channelId}&maxResults=1`;
      const handleResponse = await fetch(handleUrl);
      const handleData = await handleResponse.json();
      
      if (handleData.items && handleData.items.length > 0) {
        const realChannelId = handleData.items[0].snippet.channelId;
        return getUploadsPlaylistId(realChannelId, apiKey);
      }
      
      return null;
    }

    return data.items[0].contentDetails.relatedPlaylists.uploads;
  } catch (error) {
    console.error("Error getting uploads playlist:", error);
    return null;
  }
}

async function fetchPlaylistVideos(playlistId: string, apiKey: string, maxResults: number = 50): Promise<YouTubeVideo[]> {
  const videos: YouTubeVideo[] = [];
  let nextPageToken = "";

  try {
    do {
      const url = `https://www.googleapis.com/youtube/v3/playlistItems?key=${apiKey}&playlistId=${playlistId}&part=snippet&maxResults=${maxResults}${nextPageToken ? `&pageToken=${nextPageToken}` : ""}`;
      
      const response = await fetch(url);
      const data = await response.json();

      if (!data.items) break;

      for (const item of data.items) {
        const snippet = item.snippet;
        if (snippet.title !== "Private video" && snippet.title !== "Deleted video") {
          videos.push({
            id: snippet.resourceId.videoId,
            title: snippet.title,
            description: snippet.description,
            thumbnailUrl: snippet.thumbnails.maxres?.url || snippet.thumbnails.high?.url || snippet.thumbnails.medium?.url || snippet.thumbnails.default?.url,
            publishedAt: snippet.publishedAt,
          });
        }
      }

      nextPageToken = data.nextPageToken || "";
    } while (nextPageToken && videos.length < maxResults);

    return videos;
  } catch (error) {
    console.error("Error fetching playlist videos:", error);
    return videos;
  }
}