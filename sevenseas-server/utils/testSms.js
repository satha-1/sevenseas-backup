const axios = require('axios');
require('dotenv').config();

const MOBITEL_URL = 'https://msmsenterpriseapi.mobitel.lk/EnterpriseSMSV3/esmsproxyURL.php';
const MOBITEL_USERNAME = process.env.MOBITEL_USERNAME;
const MOBITEL_PASSWORD = process.env.MOBITEL_PASSWORD;
const MOBITEL_ALIAS = process.env.MOBITEL_ALIAS;

async function sendTestSMS(recipient, message) {
  try {
    const payload = {
      username: MOBITEL_USERNAME,
      password: MOBITEL_PASSWORD,
      from: MOBITEL_ALIAS,
      to: recipient,
      text: message,
      messageType: 1
    };

    const response = await axios.post(MOBITEL_URL, payload, {
      headers: { 'Content-Type': 'application/json' }
    });

    // Show everything we get back
    console.log('HTTP Status:', response.status);
    console.log('Full Response:');
    console.log(response.data);

  } catch (error) {
    console.error('Error sending SMS:');
    if (error.response) {
      console.log('Status:', error.response.status);
      console.log('Headers:', error.response.headers);
      console.log('Data:', error.response.data);
    } else {
      console.log(error.message);
    }
  }
}

if (require.main === module) {
  const testNumber = '94766208824';
  const testMessage = 'Hello! This is a raw test SMS for debugging.';
  sendTestSMS(testNumber, testMessage);
}

module.exports = sendTestSMS;