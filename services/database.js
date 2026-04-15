const { createClient } = require('@supabase/supabase-js');

class Database {
  constructor() {
    this.supabaseUrl = process.env.SUPABASE_URL;
    this.supabaseKey = process.env.SUPABASE_KEY;

    if (this.supabaseUrl && this.supabaseKey) {
      this.client = createClient(this.supabaseUrl, this.supabaseKey);
      this.isConnected = true;
      console.log('✅ Supabase connected');
    } else {
      console.warn('⚠️  Supabase credentials not found, using mock database');
      this.client = null;
      this.isConnected = false;
      this.mockData = {
        competitors: [],
        metrics: []
      };
    }
  }

  async saveCompetitorMetrics(metrics) {
    if (!this.isConnected || !this.client) {
      return this.saveMockCompetitorMetrics(metrics);
    }

    try {
      const { data, error } = await this.client
        .from(process.env.SUPABASE_TABLE_COMPETITORS || 'competitors')
        .upsert({
          username: metrics.username,
          followers: metrics.followers,
          following: metrics.following,
          posts: metrics.posts,
          engagement: metrics.engagement,
          average_likes: metrics.averageLikes,
          average_comments: metrics.averageComments,
          last_update: metrics.lastUpdate
        }, { onConflict: 'username' });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error saving competitor metrics:', error);
      return this.saveMockCompetitorMetrics(metrics);
    }
  }

  async saveFEURAMetrics(metrics) {
    if (!this.isConnected || !this.client) {
      return this.saveMockFEURAMetrics(metrics);
    }

    try {
      const { data, error } = await this.client
        .from(process.env.SUPABASE_TABLE_INSTAGRAM_METRICS || 'instagram_metrics')
        .insert({
          account_name: 'FEURA',
          followers: metrics.followers,
          engagement: metrics.engagement,
          reach: metrics.reach,
          impressions: metrics.impressions,
          profile_views: metrics.profileViews,
          created_at: new Date().toISOString()
        });

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error saving FEURA metrics:', error);
      return this.saveMockFEURAMetrics(metrics);
    }
  }

  async getCompetitorMetrics(username) {
    if (!this.isConnected || !this.client) {
      return this.getMockCompetitorMetrics(username);
    }

    try {
      const { data, error } = await this.client
        .from(process.env.SUPABASE_TABLE_COMPETITORS || 'competitors')
        .select('*')
        .eq('username', username)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data || this.getMockCompetitorMetrics(username);
    } catch (error) {
      console.error('Error getting competitor metrics:', error);
      return this.getMockCompetitorMetrics(username);
    }
  }

  async getAllCompetitors() {
    if (!this.isConnected || !this.client) {
      return this.getMockAllCompetitors();
    }

    try {
      const { data, error } = await this.client
        .from(process.env.SUPABASE_TABLE_COMPETITORS || 'competitors')
        .select('*')
        .order('followers', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting all competitors:', error);
      return this.getMockAllCompetitors();
    }
  }

  async getFEURAMetricsHistory(days = 7) {
    if (!this.isConnected || !this.client) {
      return this.getMockFEURAHistory(days);
    }

    try {
      const daysAgo = new Date();
      daysAgo.setDate(daysAgo.getDate() - days);

      const { data, error } = await this.client
        .from(process.env.SUPABASE_TABLE_INSTAGRAM_METRICS || 'instagram_metrics')
        .select('*')
        .eq('account_name', 'FEURA')
        .gte('created_at', daysAgo.toISOString())
        .order('created_at', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting FEURA history:', error);
      return this.getMockFEURAHistory(days);
    }
  }

  // Mock database methods (offline fallback)
  saveMockCompetitorMetrics(metrics) {
    const index = this.mockData.competitors.findIndex(c => c.username === metrics.username);
    if (index >= 0) {
      this.mockData.competitors[index] = metrics;
    } else {
      this.mockData.competitors.push(metrics);
    }
    return metrics;
  }

  saveMockFEURAMetrics(metrics) {
    this.mockData.metrics.push({ ...metrics, timestamp: new Date().toISOString() });
    return metrics;
  }

  getMockCompetitorMetrics(username) {
    return this.mockData.competitors.find(c => c.username === username);
  }

  getMockAllCompetitors() {
    return this.mockData.competitors;
  }

  getMockFEURAHistory(days) {
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - days);
    return this.mockData.metrics.filter(m => new Date(m.timestamp) >= daysAgo);
  }
}

module.exports = new Database();
