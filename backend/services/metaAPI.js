import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const GRAPH_API_VERSION = 'v18.0';
const GRAPH_API_URL = 'https://graph.instagram.com';

const accessToken = process.env.META_ACCESS_TOKEN;
const instagramBusinessAccountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;

// Mock 데이터 (실제 API 키가 없을 때 사용)
const mockFeuraData = {
  followers_count: 45230,
  ig_username: 'feura_official',
  biography: '5세대 리버스 퍼스트 세럼의 턴',
  website: 'https://feura.kr',
  profile_picture_url: 'https://via.placeholder.com/150',
  engagement_rate: 8.7,
  avg_comments: 1240,
  avg_likes: 2890
};

export const metaAPI = {
  // FEURA 계정 정보 조회
  async getAccountInfo() {
    if (\!accessToken || \!instagramBusinessAccountId) {
      console.warn('⚠️ Meta API credentials not configured - using mock data');
      return mockFeuraData;
    }

    try {
      const fields = 'username,name,biography,website,profile_picture_url,followers_count,ig_id';
      const url = `${GRAPH_API_URL}/${instagramBusinessAccountId}?fields=${fields}&access_token=${accessToken}`;
      
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      return response.data;
    } catch (err) {
      console.error('Failed to fetch account info:', err.message);
      return mockFeuraData;
    }
  },

  // 최근 포스트 조회
  async getRecentPosts(limit = 10) {
    if (\!accessToken || \!instagramBusinessAccountId) {
      console.warn('⚠️ Using mock posts data');
      return {
        data: [
          { 
            id: 'post1', 
            caption: 'New FEURA Product Launch', 
            timestamp: new Date().toISOString(),
            like_count: 1890,
            comments_count: 245
          }
        ]
      };
    }

    try {
      const fields = 'id,caption,timestamp,like_count,comments_count,media_type';
      const url = `${GRAPH_API_URL}/${instagramBusinessAccountId}/media?fields=${fields}&limit=${limit}&access_token=${accessToken}`;
      
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      return response.data;
    } catch (err) {
      console.error('Failed to fetch recent posts:', err.message);
      return { data: [] };
    }
  },

  // 인사이트 데이터 조회 (고급 메트릭)
  async getInsights() {
    if (\!accessToken || \!instagramBusinessAccountId) {
      return mockFeuraData;
    }

    try {
      const metrics = 'impressions,reach,profile_visits,follower_count';
      const url = `${GRAPH_API_URL}/${instagramBusinessAccountId}/insights?metric=${metrics}&period=day&access_token=${accessToken}`;
      
      const response = await axios.get(url, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
      });

      return response.data;
    } catch (err) {
      console.error('Failed to fetch insights:', err.message);
      return null;
    }
  },

  // 평균 참여도 계산
  async calculateEngagementRate(posts = []) {
    if (posts.length === 0) {
      return 8.7; // Mock 기본값
    }

    let totalEngagement = 0;
    posts.forEach(post => {
      const engagement = (post.like_count || 0) + (post.comments_count || 0);
      totalEngagement += engagement;
    });

    return (totalEngagement / posts.length / 100).toFixed(2);
  }
};

export default metaAPI;
