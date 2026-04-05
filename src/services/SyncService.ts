import { fetchFilesFromFolder, setDriveStatus, getDriveStatus } from './DriveService';
import { processAIAlert } from './AlertService';
import { Server } from 'socket.io';
import dotenv from 'dotenv';

dotenv.config();

const processedFileIds = new Set<string>();
const MAX_PROCESSED_IDS = 1000;

export const startAutoSync = (io: Server) => {
  const defenceFolderId = process.env.GOOGLE_DRIVE_DEFENCE_FOLDER_ID || '1AlpEZFutRe5_w1KSfQqK7fkEHlM_duUa';
  const campusFolderId = process.env.GOOGLE_DRIVE_CAMPUS_FOLDER_ID || '1WIpQk5lLTBGtmVP07wsWPTO1-R5i1dcl';
  const industryFolderId = process.env.GOOGLE_DRIVE_INDUSTRY_FOLDER_ID || '1XIpRk5lLTBGtmVP07wsWPTO1-R5i1dcl';

  setInterval(async () => {
    const prevStatus = getDriveStatus();
    if (prevStatus.status !== 'MOCK_DATA' && prevStatus.status !== 'ERROR') {
      setDriveStatus('SYNCING', 'Synchronizing data with Google Drive...');
    }

    try {
      const [defenceFiles, campusFiles, industryFiles] = await Promise.all([
        fetchFilesFromFolder(defenceFolderId),
        fetchFilesFromFolder(campusFolderId),
        fetchFilesFromFolder(industryFolderId),
      ]);

      for (const file of defenceFiles) {
        if (!processedFileIds.has(file.id)) {
          processedFileIds.add(file.id);
          // Keep set size manageable
          if (processedFileIds.size > MAX_PROCESSED_IDS) {
            const firstId = processedFileIds.values().next().value;
            if (firstId) processedFileIds.delete(firstId);
          }
          await processAIAlert(file.name, 'Defence Sector', io);
        }
      }

      for (const file of campusFiles) {
        if (!processedFileIds.has(file.id)) {
          processedFileIds.add(file.id);
          // Keep set size manageable
          if (processedFileIds.size > MAX_PROCESSED_IDS) {
            const firstId = processedFileIds.values().next().value;
            if (firstId) processedFileIds.delete(firstId);
          }
          await processAIAlert(file.name, 'Campus Sector', io);
        }
      }

      for (const file of industryFiles) {
        if (!processedFileIds.has(file.id)) {
          processedFileIds.add(file.id);
          // Keep set size manageable
          if (processedFileIds.size > MAX_PROCESSED_IDS) {
            const firstId = processedFileIds.values().next().value;
            if (firstId) processedFileIds.delete(firstId);
          }
          await processAIAlert(file.name, 'Industry Sector', io);
        }
      }

      // Random Gas Sensor Simulation
      const gasLevel = (Math.random() * 0.1).toFixed(4);
      io.emit('gas_update', { level: gasLevel, timestamp: new Date() });

      if (prevStatus.status !== 'MOCK_DATA' && prevStatus.status !== 'ERROR') {
        setDriveStatus('IDLE', 'Data synchronization complete. Standing by.');
      }
    } catch (error: any) {
      console.error('Auto-sync error:', error);
      if (prevStatus.status !== 'MOCK_DATA') {
        setDriveStatus('ERROR', `Sync failed: ${error.message}`);
      }
    }
  }, 15000); // Increased interval to 15s for better visibility of status changes
};
