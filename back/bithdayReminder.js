const { asc, sql } = require("drizzle-orm");
const db = require("./db");
const { member } = require("./schemas/memberSchema");
const pluralizeWord = require("./pluralizeWord");
const sendTelegramMessage = require("./telegram");

/** @returns {Promise<void>} */
async function bithdayReminder() {
  console.log(`Задача выполняется... Текущее время: ${new Date()}`);

  try {
    const birthdays = await db
      .select({ fio: member.fio })
      .from(member)
      .where(sql`DATE_FORMAT(${member.date_birth}, '%m-%d') = DATE_FORMAT(CURDATE(), '%m-%d')`)
      .orderBy(asc(member.fio));

    if (birthdays.length === 0) return;

    const names = birthdays.map(({ fio }) => fio).join(", ");
    const memberWord = pluralizeWord(birthdays.length, ["участника", "участников", "участников"]);
    const messageText = `Сегодня День Рождения у ${memberWord}: <b>${names}</b>`;
    sendTelegramMessage(messageText, "1663445325");
    sendTelegramMessage(messageText, "5004682600");
  } catch (error) {
    console.error("Ошибка напоминания о днях рождения:", error);
  }
}

module.exports = bithdayReminder;
