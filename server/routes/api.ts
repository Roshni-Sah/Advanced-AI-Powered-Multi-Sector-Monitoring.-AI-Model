import { Router } from 'express';
import { getDriveImages, getDefenceData, getIndustryData, getCampusData } from '../controllers/DriveController';
import { triggerAlert, getHistory } from '../controllers/AlertController';
import { getAuthUrl, authCallback } from '../controllers/AuthController';
import { getRecords, createRecord } from '../controllers/DataController';
import { getDriveStatus } from '../services/DriveService';
import { Server } from 'socket.io';

export const createRoutes = (io: Server) => {
  const router = Router();

  router.get('/drive-images', getDriveImages);
  router.get('/defence-data', getDefenceData);
  router.get('/industry-data', getIndustryData);
  router.get('/campus-data', getCampusData);
  router.get('/alert-history', getHistory);
  router.get('/drive-status', (req, res) => {
    res.json(getDriveStatus());
  });

  // Industry Data Link Routes
  router.get('/industry/records', getRecords);
  router.post('/industry/records', createRecord);

  // Google OAuth Routes
  router.get('/auth/google/url', getAuthUrl);
  router.get('/auth/google/callback', authCallback);

  router.post('/defence/trigger-alert', triggerAlert(io));

  return router;
};
