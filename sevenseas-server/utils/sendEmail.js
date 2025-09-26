const nodemailer = require('nodemailer');
const { emailConfig } = require('../config/env');

const transporter = nodemailer.createTransport({
  host: emailConfig.host,
  port: emailConfig.port,
  auth: {
    user: emailConfig.username,
    pass: emailConfig.password
  }
});

const sendEmail = async options => {
  const mailOptions = {
    from: 'Your App <noreply@yourapp.com>',
    to: options.email,
    subject: options.subject,
    text: options.message
  };

  await transporter.sendMail(mailOptions);
};

module.exports = sendEmail;