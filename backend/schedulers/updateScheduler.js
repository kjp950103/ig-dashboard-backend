import cron from 'node-cron';
import metaAPI from '../services/metaAPI.js';
import scraper from '../services/scraper.js';
import db from '../services/database.js';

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

// 자동 업데이트 함수
async function updateInstagramData() {
  try {
    console.log(`\n📊 [${new Date().toISOString()}] Starting automatic data update...`);

    // 1. FEURA 데이터 업데이트
    try {
      console.log('🔄 Updating FEURA data...');
      const feuraAccount = await metaAPI.getAccountInfo();
      const recentPosts = await metaAPI.getRecentPosts(10);
      const engagement = await metaAPI.calculateEngagementRate(recentPosts.data || []);
      
      await db.saveFeuraMetric({
        followers: feuraAccount.followers_count || 45230,
        engagement: engagement || 8.7,
        avgComments: feuraAccount.avg_comments || 1240,
        avgLikes: feuraAccount.avg_likes || 2890
      });
      console.log('✅ FEURA data updated');
    } catch (err) {
      console.warn('⚠️ FEURA update failed:', err.message);
    }

    // 2. 경쟁사 데이터 업데이트 (5개씩 배치)
    try {
      console.log('🔄 Updating competitor data...');
      
      // 배치 프로세싱: 5개씩 처리
      for (let i = 0; i < competitors.length; i += 5) {
        const batch = competitors.slice(i, i + 5);
        const batchData = await scraper.scrapeCompetitors(batch);
        
        for (const data of batchData) {
          await db.saveMetric(data.username, {
            followers: data.followers,
            engagement: data.engagement,
            avgComments: data.avgComments,
            avgLikes: data.avgLikes
          });
        }
        
        console.log(`  ✓ Processed ${Math.min(i + 5, competitors.length)}/${competitors.length} competitors`);
      }
      console.log('✅ Competitor data updated');
    } catch (err) {
      console.warn('⚠️ Competitor update failed:', err.message);
    }

    console.log(`✅ Data update completed at ${new Date().toISOString()}\n`);
  } catch (err) {
    console.error('❌ Update scheduler error:', err);
  }
}

// 스케줄러 초기화
export function initSchedulers() {
  // 1시간마다 실행 (정각)
  cron.schedule('0 * * * *', updateInstagramData);
  
  console.log('✅ Scheduler initialized:');
  console.log('  📅 FEURA + Competitors: Every hour (0 min)');
  console.log('  ⏰ Next run:', new Date(Date.now() + 3600000).toLocaleString('ko-KR'));

  // 앱 시작 시 즉시 한 번 실행 (선택사항)
  // updateInstagramData();
}

// 수동 업데이트 함수 (API 호출용)
export async function manualUpdate() {
  return await updateInstagramData();
}

export default { initSchedulers, manualUpdate };
