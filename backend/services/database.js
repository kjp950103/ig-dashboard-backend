import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

let supabase = null;

if (supabaseUrl && supabaseKey) {
  supabase = createClient(supabaseUrl, supabaseKey);
} else {
  console.warn('⚠️ Supabase credentials not configured - using mock database');
}

// Mock 데이터 (Supabase 없을 때 사용)
const mockDatabase = {
  competitors: [
    { id: 1, username: 'competitor_a', followers: 68500, engagement: 6.2 },
    { id: 2, username: 'competitor_b', followers: 52100, engagement: 7.5 },
    { id: 3, username: 'competitor_c', followers: 38900, engagement: 9.1 },
  ],
  metrics: []
};

export const db = {
  // 경쟁사 정보 가져오기
  async getCompetitors() {
    if (\!supabase) return mockDatabase.competitors;
    
    try {
      const { data, error } = await supabase
        .from('competitors')
        .select('*');
      
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Failed to fetch competitors:', err);
      return mockDatabase.competitors;
    }
  },

  // 경쟁사 메트릭 저장
  async saveMetric(competitorId, metric) {
    if (\!supabase) {
      mockDatabase.metrics.push({ ...metric, competitorId, timestamp: new Date() });
      return { success: true };
    }

    try {
      const { data, error } = await supabase
        .from('instagram_metrics')
        .insert([{
          competitor_id: competitorId,
          followers: metric.followers,
          engagement_rate: metric.engagement,
          avg_comments: metric.avgComments,
          avg_likes: metric.avgLikes,
          timestamp: new Date().toISOString()
        }]);
      
      if (error) throw error;
      return { success: true, data };
    } catch (err) {
      console.error('Failed to save metric:', err);
      return { success: false, error: err.message };
    }
  },

  // FEURA 메트릭 저장
  async saveFeuraMetric(metric) {
    if (\!supabase) {
      mockDatabase.metrics.push({ ...metric, account: 'FEURA', timestamp: new Date() });
      return { success: true };
    }

    try {
      const { data, error } = await supabase
        .from('instagram_metrics')
        .insert([{
          account_name: 'FEURA',
          followers: metric.followers,
          engagement_rate: metric.engagement,
          avg_comments: metric.avgComments,
          avg_likes: metric.avgLikes,
          timestamp: new Date().toISOString()
        }]);
      
      if (error) throw error;
      return { success: true, data };
    } catch (err) {
      console.error('Failed to save FEURA metric:', err);
      return { success: false, error: err.message };
    }
  },

  // 최신 메트릭 조회
  async getLatestMetrics(limit = 100) {
    if (\!supabase) {
      return mockDatabase.metrics.slice(-limit);
    }

    try {
      const { data, error } = await supabase
        .from('instagram_metrics')
        .select('*')
        .order('timestamp', { ascending: false })
        .limit(limit);
      
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.error('Failed to fetch metrics:', err);
      return [];
    }
  }
};

export default db;
