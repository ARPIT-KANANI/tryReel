import { NextResponse } from 'next/server';

export async function GET() {
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const userId = process.env.INSTAGRAM_USER_ID;

  // Fallback to mock data if credentials are not provided
  if (!accessToken || !userId) {
    return NextResponse.json({ 
      error: "Meta Graph API credentials not found. Please set INSTAGRAM_ACCESS_TOKEN and INSTAGRAM_USER_ID in your .env file.",
      usingFallback: true 
    });
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/v25.0/${userId}/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink&access_token=${accessToken}`
    );

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error.message);
    }

    // Filter for Video/Reels and map to our internal format
    const reels = data.data
      .filter(item => item.media_type === 'VIDEO')
      .map(item => ({
        id: item.id,
        videoUrl: item.media_url,
        thumbnail: item.thumbnail_url || item.media_url,
        username: `@${item.username || 'instagram_user'}`,
        caption: item.caption || '',
        likes: "100K+", // Graph API basic media endpoint doesn't return likes without additional permissions
        comments: "1K+",
        permalink: item.permalink
      }));

    return NextResponse.json({ data: reels });
  } catch (error) {
    console.error("Graph API Error:", error);
    return NextResponse.json({ error: error.message, usingFallback: true }, { status: 500 });
  }
}
