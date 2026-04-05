import twilio from 'twilio';
import dotenv from 'dotenv';

dotenv.config();

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const fromWhatsApp = process.env.TWILIO_WHATSAPP_FROM; // e.g., 'whatsapp:+14155238886'
const toWhatsApp = process.env.TWILIO_WHATSAPP_TO; // e.g., 'whatsapp:+1234567890'

let client: any = null;

if (accountSid && authToken) {
  try {
    client = twilio(accountSid, authToken);
    console.log('Twilio client initialized for WhatsApp alerts.');
  } catch (error) {
    console.error('Failed to initialize Twilio client:', error);
  }
} else {
  console.warn('Twilio credentials not set. WhatsApp alerts will be simulated in logs.');
}

export const sendWhatsAppAlert = async (message: string, severity: string, zone: string) => {
  const formattedMessage = `🚨 Sentrix Alert 🚨\n\nSeverity: ${severity}\nIssue: ${message}\nLocation: ${zone}\n\n_Sentrix Automated Security System_`;

  if (client && fromWhatsApp && toWhatsApp) {
    try {
      const response = await client.messages.create({
        body: formattedMessage,
        from: fromWhatsApp,
        to: toWhatsApp,
      });
      console.log(`WhatsApp alert sent successfully. SID: ${response.sid}`);
      return response;
    } catch (error: any) {
      console.error('Failed to send WhatsApp alert via Twilio:', error.message);
      return null;
    }
  } else {
    console.log('--- SIMULATED WHATSAPP ALERT ---');
    console.log(`To: ${toWhatsApp || 'NOT_SET'}`);
    console.log(`Body: ${formattedMessage}`);
    console.log('--------------------------------');
    return { sid: 'simulated-sid' };
  }
};
