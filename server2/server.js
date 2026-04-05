require('dotenv').config();
const express = require('express');
const cors = require('cors');
const twilio = require('twilio');

const app = express();
app.use(cors());
app.use(express.json());

const client = new twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

app.post('/alert', async (req, res) => {
  const { gasLevel } = req.body;

  if (gasLevel > 80) {
    await client.messages.create({
      body: ` Gas Level High: ${gasLevel}%`,
      from: 'whatsapp:+14155238886',
      to: 'whatsapp:+91XXXXXXXXXX'
    });
  }

  res.send("OK");
});

app.listen(5000, () => console.log("Server running on 5000"));