import { google } from 'googleapis';
import dotenv from 'dotenv';

dotenv.config();

export type DriveStatus = 'AUTHENTICATING' | 'IDLE' | 'SYNCING' | 'MOCK_DATA' | 'ERROR';

export interface DriveStatusInfo {
  status: DriveStatus;
  message?: string;
  lastSync?: string;
}

const isDriveConfigured = !!(
  (process.env.GOOGLE_DRIVE_CLIENT_ID &&
  process.env.GOOGLE_DRIVE_CLIENT_SECRET &&
  process.env.GOOGLE_DRIVE_REFRESH_TOKEN) ||
  process.env.GOOGLE_DRIVE_API_KEY
);

let currentStatus: DriveStatusInfo = {
  status: isDriveConfigured ? 'AUTHENTICATING' : 'MOCK_DATA',
  message: isDriveConfigured ? 'Initializing Google Drive client...' : 'Using fallback mock data.',
};

export const getDriveStatus = () => currentStatus;
export const setDriveStatus = (status: DriveStatus, message?: string) => {
  currentStatus = { 
    ...currentStatus, 
    status, 
    message, 
    lastSync: (status === 'IDLE' || status === 'SYNCING') ? new Date().toISOString() : currentStatus.lastSync 
  };
};

let drive: any = null;

const initializeDrive = () => {
  if (isDriveConfigured) {
    try {
      if (process.env.GOOGLE_DRIVE_REFRESH_TOKEN) {
        const oauth2Client = new google.auth.OAuth2(
          process.env.GOOGLE_DRIVE_CLIENT_ID,
          process.env.GOOGLE_DRIVE_CLIENT_SECRET,
          process.env.GOOGLE_DRIVE_REDIRECT_URI
        );

        oauth2Client.setCredentials({
          refresh_token: process.env.GOOGLE_DRIVE_REFRESH_TOKEN,
        });

        drive = google.drive({ version: 'v3', auth: oauth2Client });
      } else if (process.env.GOOGLE_DRIVE_API_KEY) {
        drive = google.drive({ version: 'v3', auth: process.env.GOOGLE_DRIVE_API_KEY });
      }
      setDriveStatus('IDLE', 'Google Drive client initialized successfully. Standing by for synchronization.');
    } catch (error: any) {
      console.error('Failed to initialize Google Drive:', error);
      setDriveStatus('ERROR', `Initialization failed: ${error.message}`);
    }
  } else {
    console.warn('Google Drive credentials not set. Falling back to mock data.');
    setDriveStatus('MOCK_DATA', 'Google Drive credentials not configured. Using mock data.');
  }
};

initializeDrive();

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  url: string;
  timestamp: string;
}

export const fetchFilesFromFolder = async (folderId: string): Promise<DriveFile[]> => {
  if (!isDriveConfigured || !drive) {
    // Return mock data if Drive is not configured
    const isDefence = folderId === (process.env.GOOGLE_DRIVE_DEFENCE_FOLDER_ID || '1AlpEZFutRe5_w1KSfQqK7fkEHlM_duUa');
    
    if (isDefence) {
      return [
        { id: 'mock-def-1', name: 'PERIMETER_ALERT_01.jpg', mimeType: 'image/jpeg', url: 'https://picsum.photos/seed/def1/800/600', timestamp: new Date().toISOString() },
        { id: 'mock-def-2', name: 'SECTOR_7_SCAN.jpg', mimeType: 'image/jpeg', url: 'https://picsum.photos/seed/def2/800/600', timestamp: new Date(Date.now() - 3600000).toISOString() },
        { id: 'mock-def-3', name: 'THERMAL_INTRUDER_DETECTED.jpg', mimeType: 'image/jpeg', url: 'https://picsum.photos/seed/def3/800/600', timestamp: new Date(Date.now() - 7200000).toISOString() },
      ];
    } else {
      return [
        { id: 'mock-cam-1', name: 'CAMPUS_PLAZA_LIVE.jpg', mimeType: 'image/jpeg', url: 'https://picsum.photos/seed/cam1/800/600', timestamp: new Date().toISOString() },
        { id: 'mock-cam-2', name: 'LIBRARY_ENTRANCE.jpg', mimeType: 'image/jpeg', url: 'https://picsum.photos/seed/cam2/800/600', timestamp: new Date(Date.now() - 1800000).toISOString() },
      ];
    }
  }

  try {
    const response = await drive.files.list({
      q: `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`,
      fields: 'files(id, name, mimeType, createdTime)',
    });

    const files = response.data.files || [];
    return files.map((file: any) => ({
      id: file.id!,
      name: file.name!,
      mimeType: file.mimeType!,
      url: `https://drive.google.com/uc?export=view&id=${file.id}`,
      timestamp: file.createdTime!,
    }));
  } catch (error) {
    console.error('Error fetching files from Google Drive:', error);
    return [];
  }
};
