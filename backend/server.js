import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

// 라우터 import
import instagramRoutes from './routes/instagram.js';
import { initSchedulers } from './schedulers/updateScheduler.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// 미들웨어
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

// 헬스 체크
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// API 라우트
app.use('/api/instagram', instagramRoutes);

// 에러 핸들러
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: 'Internal Server Error',
    message: err.message 
  });
});

// 서버 시작
app.listen(PORT, async () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📊 Dashboard API: http://localhost:${PORT}`);
  
  // 자동 업데이트 스케줄러 시작
  try {
    initSchedulers();
    console.log('✅ Data update scheduler initialized');
  } catch (err) {
    console.warn('⚠️ Scheduler initialization failed:', err.message);
  }
});
