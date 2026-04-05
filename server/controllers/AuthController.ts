import { google } from 'googleapis';
import { Request, Response } from 'express';
import dotenv from 'dotenv';

dotenv.config();

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_DRIVE_CLIENT_ID,
  process.env.GOOGLE_DRIVE_CLIENT_SECRET,
  process.env.GOOGLE_DRIVE_REDIRECT_URI
);

export const getAuthUrl = (req: Request, res: Response) => {
  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    scope: ['https://www.googleapis.com/auth/drive.readonly'],
    prompt: 'consent'
  });
  res.json({ url });
};

export const authCallback = async (req: Request, res: Response) => {
  const { code } = req.query;
  try {
    const { tokens } = await oauth2Client.getToken(code as string);
    
    // In a real production app, you'd save this to a database.
    // For this environment, we display it so the user can add it to their Settings.
    res.send(`
      <html>
        <body style="font-family: monospace; background: #050505; color: #06b6d4; padding: 40px;">
          <script>
            if (window.opener) {
              window.opener.postMessage({ type: 'OAUTH_AUTH_SUCCESS' }, '*');
            }
          </script>
          <h2 style="color: #fff;">GOOGLE DRIVE AUTHENTICATION SUCCESSFUL</h2>
          <p>Please copy this <b>Refresh Token</b> and add it to your AI Studio <b>Settings</b>:</p>
          <div style="background: #111; padding: 20px; border: 1px solid #222; border-radius: 8px; word-break: break-all; color: #fbbf24;">
            ${tokens.refresh_token}
          </div>
          <p style="margin-top: 20px; color: #666;">Variable Name: <code>GOOGLE_DRIVE_REFRESH_TOKEN</code></p>
          <button onclick="window.close()" style="margin-top: 20px; padding: 10px 20px; background: #06b6d4; border: none; border-radius: 4px; cursor: pointer; font-weight: bold;">CLOSE WINDOW</button>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Error getting tokens:', error);
    res.status(500).send('Authentication failed');
  }
};
