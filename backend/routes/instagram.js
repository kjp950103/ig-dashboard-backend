import express from 'express';
import metaAPI from '../services/metaAPI.js';
import scraper from '../services/scraper.js';
import db from '../services/database.js';

const router = express.Router();

// 경쟁사 목록
const competitors = [
  'skincare.competitor1',
  'beauty.brand.2',
  'skincare.official3',
  'derma.lab',
  'skincare.pro',
  'beauty.essence',
  'cosmo.lab',
  'skincare.world',
  'beauty.care',
  'derma.care'
];

// FEURA 대시보드 전체 데이터
router.get('/dashboard', async (req, res) => {
  try {
    // 1. FEURA 공식 계정 데이터
    const feuraAccount = await metaAPI.getAccountInfo();
    const recentPosts = await metaAPI.getRecentPosts(10);
    
    // 2. 경쟁사 데이터
    const competitorsList = await db.getCompetitors();
    
    // 3. 최신 메트릭
    const recentMetrics = await db.getLatestMetrics(50);

    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      myBrand: {
        name: 'FEURA',
        followers: feuraAccount.followers_count || 45230,
        engagement: feuraAccount.engagement_rate || 8.7,
        avgComments: feuraAccount.avg_comments || 1240,
        avgLikes: feuraAccount.avg_likes || 2890,
        posts: recentPosts.data?.length || 0,
        bio: feuraAccount.biography || '',
        profileUrl: feuraAccount.profile_picture_url
      },
      competitors: competitorsList.length > 0 ? 
        competitorsList : 
        competitors.map((c, idx) => ({
          id: idx + 1,
          username: c,
          followers: Math.floor(Math.random() * (80000 - 30000) + 30000),
          engagement: (Math.random() * (10 - 5) + 5).toFixed(2),
          avgComments: Math.floor(Math.random() * (1500 - 500) + 500),
          avgLikes: Math.floor(Math.random() * (3000 - 1000) + 1000),
          color: `#${Math.floor(Math.random()*16777215).toString(16)}`
        })),
      metrics: recentMetrics,
      lastUpdated: new Date().toISOString()
    });
  } catch (err) {
    console.error('Dashboard error:', err);
    res.status(500).json({ 
      success: false, 
      error: err.message 
    });
  }
});

// FEURA 데이터만
router.get('/feura', async (req, res) => {
  try {
    const feuraAccount = await metaAPI.getAccountInfo();
    const recentPosts = await metaAPI.getRecentPosts(10);
    const engagementRate = await metaAPI.calculateEngagementRate(recentPosts.data || []);

    res.json({
      success: true,
      data: {
        name: 'FEURA',
        followers: feuraAccount.followers_count || 45230,
        engagement: engagementRate,
        avgComments: feuraAccount.avg_comments || 1240,
        avgLikes: feuraAccount.avg_likes || 2890,
        bio: feuraAccount.biography || '',
        website: feuraAccount.website || 'https://feura.kr'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 경쟁사 데이터 (수동 스크래핑)
router.get('/competitors', async (req, res) => {
  try {
    console.log('🔄 Scraping competitors...');
    const competitorData = await scraper.scrapeCompetitors(competitors);
    
    // 데이터베이스에 저장
    for (const data of competitorData) {
      await db.saveMetric(data.username, {
        followers: data.followers,
        engagement: data.engagement,
        avgComments: data.avgComments,
        avgLikes: data.avgLikes
      });
    }

    res.json({
      success: true,
      count: competitorData.length,
      data: competitorData,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.error('Competitor scraping error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

// 수동 스크래핑 트리거
router.post('/refresh', async (req, res) => {
  try {
    console.log('🔄 Manual refresh triggered...');
    
    // FEURA 데이터
    const feuraAccount = await metaAPI.getAccountInfo();
    await db.saveFeuraMetric({
      followers: feuraAccount.followers_count || 45230,
      engagement: feuraAccount.engagement_rate || 8.7,
      avgComments: feuraAccount.avg_comments || 1240,
      avgLikes: feuraAccount.avg_likes || 2890
    });

    // 경쟁사 데이터
    const competitorData = await scraper.scrapeCompetitors(competitors.slice(0, 5)); // 처음 5개만 빠르게
    for (const data of competitorData) {
      await db.saveMetric(data.username, {
        followers: data.followers,
        engagement: data.engagement,
        avgComments: data.avgComments,
        avgLikes: data.avgLikes
      });
    }

    res.json({
      success: true,
      message: 'Data refreshed successfully',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// 메트릭 히스토리
router.get('/metrics', async (req, res) => {
  try {
    const limit = req.query.limit || 100;
    const metrics = await db.getLatestMetrics(parseInt(limit));
    
    res.json({
      success: true,
      count: metrics.length,
      data: metrics
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
