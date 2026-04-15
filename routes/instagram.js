const express = require('express');
const router = express.Router();
const metaAPI = require('../services/metaAPI');
const scraper = require('../services/scraper');
const database = require('../services/database');

// 경쟁사 목록 (앞으로 DB에서 가져올 예정)
const COMPETITORS = [
  'nike', 'adidas', 'puma', 'newbalance', 'converse',
  'vans', 'reebok', 'underarmour', 'timberland', 'clarks',
  'asics', 'saucony', 'merrell', 'salomon', 'columbia',
  'thefacenorth', 'arcteryx', 'patagonia', 'mammut', 'osprey'
];

// GET /api/instagram/dashboard - 전체 대시보드 데이터
router.get('/dashboard', async (req, res) => {
  try {
    // FEURA 메트릭 가져오기
    const feuraMetrics = await metaAPI.getFEURAMetrics();
    await database.saveFEURAMetrics(feuraMetrics);

    // 경쟁사 데이터 가져오기
    const competitorData = await database.getAllCompetitors();

    // 최근 포스트 가져오기
    const recentPosts = await metaAPI.getRecentPosts();

    res.json({
      status: 'success',
      data: {
        feura: feuraMetrics,
        competitors: competitorData,
        recentPosts: recentPosts,
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// GET /api/instagram/feura - FEURA 메트릭만
router.get('/feura', async (req, res) => {
  try {
    const metrics = await metaAPI.getFEURAMetrics();
    res.json({
      status: 'success',
      data: metrics
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// GET /api/instagram/competitors - 경쟁사 데이터
router.get('/competitors', async (req, res) => {
  try {
    const competitors = await database.getAllCompetitors();
    res.json({
      status: 'success',
      data: competitors,
      count: competitors.length
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// GET /api/instagram/competitor/:username - 특정 경쟁사 데이터
router.get('/competitor/:username', async (req, res) => {
  try {
    const { username } = req.params;
    const data = await database.getCompetitorMetrics(username);

    if (!data) {
      return res.status(404).json({
        status: 'error',
        message: `Competitor ${username} not found`
      });
    }

    res.json({
      status: 'success',
      data: data
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// GET /api/instagram/metrics - FEURA 메트릭 히스토리
router.get('/metrics', async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const history = await database.getFEURAMetricsHistory(parseInt(days));

    res.json({
      status: 'success',
      data: history,
      days: parseInt(days)
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// POST /api/instagram/refresh - 수동 업데이트
router.post('/refresh', async (req, res) => {
  try {
    console.log('🔄 Manual refresh started...');

    // FEURA 메트릭 업데이트
    const feuraMetrics = await metaAPI.getFEURAMetrics();
    await database.saveFEURAMetrics(feuraMetrics);

    // 경쟁사 데이터 업데이트
    const competitorMetrics = await scraper.scrapeMultipleCompetitors(COMPETITORS);
    for (const metrics of competitorMetrics) {
      await database.saveCompetitorMetrics(metrics);
    }

    res.json({
      status: 'success',
      message: 'Data refresh completed',
      updatedAt: new Date().toISOString(),
      competitorsUpdated: competitorMetrics.length
    });
  } catch (error) {
    console.error('Refresh error:', error);
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

// GET /api/instagram/status - 상태 확인
router.get('/status', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Instagram Dashboard Backend',
    version: '1.0.0',
    database: database.isConnected ? 'connected' : 'disconnected (using mock)',
    competitors: COMPETITORS.length,
    timestamp: new Date().toISOString()
  });
});

module.exports = router;
