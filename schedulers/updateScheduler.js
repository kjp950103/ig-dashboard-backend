const cron = require('node-cron');
const metaAPI = require('../services/metaAPI');
const scraper = require('../services/scraper');
const database = require('../services/database');

const COMPETITORS = [
  'nike', 'adidas', 'puma', 'newbalance', 'converse',
  'vans', 'reebok', 'underarmour', 'timberland', 'clarks',
  'asics', 'saucony', 'merrell', 'salomon', 'columbia',
  'thefacenorth', 'arcteryx', 'patagonia', 'mammut', 'osprey'
];

async function updateData() {
  try {
    const startTime = new Date();
    console.log(`\n📊 Starting scheduled update at ${startTime.toLocaleString()}`);

    // 1. FEURA 메트릭 업데이트
    console.log('🔄 Updating FEURA metrics...');
    const feuraMetrics = await metaAPI.getFEURAMetrics();
    await database.saveFEURAMetrics(feuraMetrics);
    console.log('✅ FEURA metrics updated');

    // 2. 경쟁사 데이터 배치 업데이트 (한 번에 5개씩)
    console.log(`🔄 Updating ${COMPETITORS.length} competitors...`);
    const batchSize = 5;

    for (let i = 0; i < COMPETITORS.length; i += batchSize) {
      const batch = COMPETITORS.slice(i, i + batchSize);
      console.log(`📥 Processing batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(COMPETITORS.length / batchSize)}: ${batch.join(', ')}`);

      const batchMetrics = await scraper.scrapeMultipleCompetitors(batch);

      for (const metrics of batchMetrics) {
        await database.saveCompetitorMetrics(metrics);
      }

      console.log(`✅ Batch ${Math.floor(i / batchSize) + 1} completed`);

      // 배치 간 지연
      if (i + batchSize < COMPETITORS.length) {
        console.log('⏳ Waiting before next batch...');
        await new Promise(resolve => setTimeout(resolve, 5000));
      }
    }

    const endTime = new Date();
    const duration = Math.round((endTime - startTime) / 1000);

    console.log(`\n✨ Scheduled update completed in ${duration}s at ${endTime.toLocaleString()}`);
    console.log('📈 Next update: 1 hour later');
  } catch (error) {
    console.error('❌ Scheduled update error:', error);
  }
}

function startScheduler() {
  console.log('🚀 Update Scheduler initialized');

  // 매 시간 정각에 실행 (0 * * * *)
  // 개발 환경에서는 매 분에 한 번 테스트: (* * * * *)
  const schedule = process.env.NODE_ENV === 'production' ? '0 * * * *' : '*/1 * * * *';

  cron.schedule(schedule, updateData);
  console.log(`⏰ Schedule set: ${schedule} (UTC/KST)`);

  // 시작 시 한 번 실행
  console.log('🔄 Running initial update...');
  updateData().then(() => {
    console.log('✨ Initial update completed');
  });
}

module.exports = { startScheduler, updateData };
