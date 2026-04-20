const axios = require('axios');

async function sendWhatsAppAlert(leadData) {
  const message = `New Lead Received!\n\n` +
    `Name: ${leadData.name}\n` +
    `Phone: ${leadData.phone}\n` +
    `Email: ${leadData.email}\n` +
    `Service: ${leadData.service}\n` +
    `Message: ${leadData.message}`;

  try {
    const response = await axios.post(
      process.env.WHATSAPP_API_URL,
      {
        token: process.env.WHATSAPP_TOKEN,
        to: process.env.RECEIVER_NUMBER,
        body: message
      },
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );
    console.log('WhatsApp alert sent successfully:', response.data);
  } catch (error) {
    console.error('Failed to send WhatsApp alert:', error.response?.data || error.message);
  }
}

module.exports = { sendWhatsAppAlert };