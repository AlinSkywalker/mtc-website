const cron = require('node-cron');
const bithdayReminder = require('./bithdayReminder')

cron.schedule('0 5 * * *', () => {
    bithdayReminder();
});

console.log('Планировщик задач для уведомлений о днях рождениях запущен.');