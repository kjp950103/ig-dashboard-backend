const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Mock FEURA account metrics
app.get('/api/instagram/metrics', (req, res) => {
    res.json({
          success: true,
          data: {
                  followers: 125400,
                  engagement_rate: 8.50,
                  reach: 2340000,
                  impressions: 3500000,
                  avg_likes: 2890,
                  avg_comments: 1240
          },
          timestamp: new Date().toISOString()
    });
});

// Mock competitors data
app.get('/api/instagram/competitors', (req, res) => {
    res.json({
          success: true,
          data: [
            { rank: 1, brand_name: '에스네이처', followers: 450000, engagement_rate: 0.12, avg_comments: 450, avg_likes: 2800 },
            { rank: 2, brand_name: '이니스프리', followers: 380000, engagement_rate: 0.10, avg_comments: 350, avg_likes: 2200 },
            { rank: 3, brand_name: '올리브영', followers: 320000, engagement_rate: 0.09, avg_comments: 280, avg_likes: 1800 },
            { rank: 4, brand_name: '더페이스샵', followers: 290000, engagement_rate: 0.08, avg_comments: 220, avg_likes: 1500 },
            { rank: 5, brand_name: '아이오페', followers: 260000, engagement_rate: 0.11, avg_comments: 310, avg_likes: 1900 },
            { rank: 6, brand_name: '라네즈', followers: 240000, engagement_rate: 0.07, avg_comments: 180, avg_likes: 1200 },
            { rank: 7, brand_name: '보비브라운', followers: 210000, engagement_rate: 0.13, avg_comments: 380, avg_likes: 2400 },
            { rank: 8, brand_name: '엘라스틴', followers: 185000, engagement_rate: 0.06, avg_comments: 140, avg_likes: 900 },
            { rank: 9, brand_name: '오디너리', followers: 165000, engagement_rate: 0.09, avg_comments: 250, avg_likes: 1600 },
            { rank: 10, brand_name: '클리오', followers: 145000, engagement_rate: 0.10, avg_comments: 290, avg_likes: 1750 }
                ],
          timestamp: new Date().toISOString()
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(500).json({
          success: false,
          error: 'Internal Server Error',
          message: err.message
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
    console.log(`📊 Dashboard API: http://localhost:${PORT}`);
    console.log(`✅ Health check: http://localhost:${PORT}/health`);
});
