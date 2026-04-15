const axios = require('axios');

const META_API_VERSION = 'v18.0';
const GRAPH_API_BASE = `https://graph.instagram.com/${META_API_VERSION}`;

class MetaAPI {
  constructor() {
    this.accessToken = process.env.META_ACCESS_TOKEN;
    this.businessAccountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID;
  }

  async getFEURAMetrics() {
    try {
      if (!this.accessToken || !this.businessAccountId) {
        console.warn('Meta API credentials not configured, using mock data');
        return this.getMockMetrics();
      }

      // Get account insights
      const insightsUrl = `${GRAPH_API_BASE}/${this.businessAccountId}/insights`;
      const params = {
        metric: 'impressions,reach,follower_count,profile_views',
        access_token: this.accessToken
      };

      const response = await axios.get(insightsUrl, { params });
      return this.parseFEURAMetrics(response.data);
    } catch (error) {
      console.error('Meta API error:', error.message);
      return this.getMockMetrics();
    }
  }

  async getRecentPosts() {
    try {
      if (!this.accessToken || !this.businessAccountId) {
        return this.getMockPosts();
      }

      const fieldsUrl = `${GRAPH_API_BASE}/${this.businessAccountId}`;
      const params = {
        fields: 'ig_hashtag_search,media.limit(10){id,caption,media_type,timestamp,like_count,comments_count,ig_id}',
        access_token: this.accessToken
      };

      const response = await axios.get(fieldsUrl, { params });
      return this.parseRecentPosts(response.data.media.data);
    } catch (error) {
      console.error('Meta API posts error:', error.message);
      return this.getMockPosts();
    }
  }

  parseFEURAMetrics(data) {
    const metrics = {
      followers: 0,
      engagement: 0,
      reach: 0,
      impressions: 0,
      profileViews: 0,
      lastUpdate: new Date().toISOString()
    };

    if (data.data && Array.isArray(data.data)) {
      data.data.forEach(item => {
        switch (item.name) {
          case 'follower_count':
            metrics.followers = item.values[0]?.value || 0;
            break;
          case 'reach':
            metrics.reach = item.values[0]?.value || 0;
            break;
          case 'impressions':
            metrics.impressions = item.values[0]?.value || 0;
            break;
          case 'profile_views':
            metrics.profileViews = item.values[0]?.value || 0;
            break;
        }
      });
    }

    metrics.engagement = Math.round((metrics.reach > 0 ? (metrics.followers / metrics.reach) * 100 : 0) * 10) / 10;

    return metrics;
  }

  parseRecentPosts(posts) {
    return (posts || []).slice(0, 5).map(post => ({
      id: post.id,
      caption: post.caption || '',
      mediaType: post.media_type,
      timestamp: post.timestamp,
      likes: post.like_count || 0,
      comments: post.comments_count || 0
    }));
  }

  getMockMetrics() {
    return {
      followers: 15420,
      engagement: 8.5,
      reach: 180000,
      impressions: 220000,
      profileViews: 12500,
      lastUpdate: new Date().toISOString()
    };
  }

  getMockPosts() {
    return [
      {
        id: 'post_1',
        caption: 'FEURA 새로운 컬렉션 출시 🌟',
        mediaType: 'IMAGE',
        timestamp: new Date().toISOString(),
        likes: 2400,
        comments: 180
      },
      {
        id: 'post_2',
        caption: '고객 스타일링 후기',
        mediaType: 'CAROUSEL',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        likes: 1850,
        comments: 92
      }
    ];
  }
}

module.exports = new MetaAPI();
