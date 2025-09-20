import { scheduleJob } from 'node-schedule';
import { scrapeDining } from './dining';
import { getWeather } from './weather';

scheduleJob('*/5 * * * *', () => scrapeDining().catch(console.error));
scheduleJob('*/5 * * * *', () => getWeather().catch(console.error));
