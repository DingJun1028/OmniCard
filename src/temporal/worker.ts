/**
 * 🔮 JunAiKey Temporal Worker
 *
 * 運行 Activities 的 Worker 程序
 */

import { Worker } from '@temporalio/worker';
import * as activities from './activities';

export async function runWorker() {
  const worker = await Worker.create({
    workflowsPath: require.resolve('./soul-sync-workflow'),
    activities,
    taskQueue: 'junaikey-soul-archive',
    maxConcurrentWorkflowTaskExecutions: 100,
    maxConcurrentActivityTaskExecutions: 100
  });

  console.info('[Worker] 啟動 Temporal Worker...');
  await worker.run();
  console.info('[Worker] Worker 已關閉');
}

// 如果直接執行此檔案
if (require.main === module) {
  runWorker().catch(err => {
    console.error('[Worker] 錯誤:', err);
    process.exit(1);
  });
}
