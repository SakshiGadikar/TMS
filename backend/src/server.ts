import app from './app';
import { CronService } from './services/cronService';

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[Server] Running on port ${PORT}`);
  
  // Start the background cron scheduler
  CronService.init();
});
