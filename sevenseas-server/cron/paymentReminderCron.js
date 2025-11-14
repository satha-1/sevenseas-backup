const cron = require('node-cron');
const axios = require('axios');
require('dotenv').config();

const Agreement = require('../models/Agreement');
const Client = require('../models/Client');

// Mobitel credentials (JSON API)
const MOBITEL_URL = 'https://msmsenterpriseapi.mobitel.lk/EnterpriseSMSV3/esmsproxyURL.php';
const MOBITEL_USERNAME = process.env.MOBITEL_USERNAME;
const MOBITEL_PASSWORD = process.env.MOBITEL_PASSWORD;
const MOBITEL_ALIAS = process.env.MOBITEL_ALIAS;

/**
 * ✅ Helper function — send an SMS via Mobitel Enterprise API
 */
async function sendMobitelSMS(recipient, message) {
  const payload = {
    username: MOBITEL_USERNAME,
    password: MOBITEL_PASSWORD,
    from: MOBITEL_ALIAS,
    to: recipient,
    text: message,
    messageType: 0, // Non-promotional
  };

  try {
    const response = await axios.post(MOBITEL_URL, payload, {
      headers: { 'Content-Type': 'application/json' },
    });

    console.log('Mobitel API response:', response.data);
    return response.data?.resultcode || response.status;
  } catch (error) {
    console.error(`❌ Mobitel SMS error to ${recipient}:`, error.response?.data || error.message);
    return null;
  }
}

/**
 * 🔁 Helper — fetch agreements and send reminders
 * @param {number} dayOffset 0 for due date, 2 for two days before
 * @param {string} type 'upcoming' or 'due_today'
 */
async function sendPaymentReminders(dayOffset, type) {
  const today = new Date();
  const targetDate = new Date(today);
  targetDate.setDate(today.getDate() + dayOffset);

  const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
  const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

  // choose which notification flag to check
  const flagField = type === 'upcoming' ? 'notificationSentOnce' : 'notificationSentTwice';

  const agreements = await Agreement.find({
    nextPaymentDate: { $gte: startOfDay, $lte: endOfDay },
    status: { $in: ['Signed', 'Reserved'] },
    [flagField]: { $ne: true },
  }).populate('buyerId', 'title fullName lastName mobile');

  if (agreements.length === 0) {
    console.log(`📭 No ${type} reminders to send.`);
    return;
  }

  console.log(`📄 Found ${agreements.length} ${type} reminder(s) to send.`);

  for (const ag of agreements) {
    const buyer = ag.buyerId;
    if (!buyer?.mobile) {
      console.warn(`⚠️ No mobile number for buyer of agreement ${ag._id}`);
      continue;
    }

    const dueDate = new Date(ag.nextPaymentDate).toLocaleDateString('en-LK');

    let message;
    if (type === 'upcoming') {
      message = `Dear ${buyer.title} ${buyer.lastName}, your next payment for your SevenSeas agreement is due on ${dueDate}. Please make the payment on time.`;
    } else {
      message = `Dear ${buyer.title} ${buyer.lastName}, today is your payment due date for your SevenSeas agreement. Please make your payment before the end of the day.`;
    }

    const responseCode = await sendMobitelSMS(buyer.mobile, message);

    if (responseCode === '200' || responseCode === 200) {
      console.log(`✅ ${type} reminder sent to ${buyer.mobile}`);
      ag[flagField] = true;
      await ag.save();
    } else {
      console.warn(`⚠️ Failed to send SMS to ${buyer.mobile} — code: ${responseCode}`);
    }
  }
}

/**
 * 🕒 CRON 1 — Two days before due date (runs every minute for testing)
 */
cron.schedule('* * * * *', async () => {
  console.log('⏰ Running 2-days-before payment reminder job...');
  await sendPaymentReminders(2, 'upcoming');
});

/**
 * 🕒 CRON 2 — On due date (runs every minute for testing)
 */
cron.schedule('* * * * *', async () => {
  console.log('⏰ Running due-date payment reminder job...');
  await sendPaymentReminders(0, 'due_today');
});

console.log('✅ Payment reminder cron jobs scheduled.');