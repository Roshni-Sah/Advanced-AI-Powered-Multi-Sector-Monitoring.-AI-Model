import { Request, Response } from 'express';
import { fetchFilesFromFolder } from '../services/DriveService';
import dotenv from 'dotenv';

dotenv.config();

export const getDriveImages = async (req: Request, res: Response) => {
  try {
    const defenceFolderId = process.env.GOOGLE_DRIVE_DEFENCE_FOLDER_ID || '1AlpEZFutRe5_w1KSfQqK7fkEHlM_duUa';
    const campusFolderId = process.env.GOOGLE_DRIVE_CAMPUS_FOLDER_ID || '1WIpQk5lLTBGtmVP07wsWPTO1-R5i1dcl';

    const [defenceFiles, campusFiles] = await Promise.all([
      fetchFilesFromFolder(defenceFolderId),
      fetchFilesFromFolder(campusFolderId),
    ]);

    const allFiles = [...defenceFiles, ...campusFiles].sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    res.json(allFiles);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch drive images' });
  }
};

export const getDefenceData = async (req: Request, res: Response) => {
  try {
    const defenceFolderId = process.env.GOOGLE_DRIVE_DEFENCE_FOLDER_ID || '1AlpEZFutRe5_w1KSfQqK7fkEHlM_duUa';
    const files = await fetchFilesFromFolder(defenceFolderId);

    const defenceData = files.map((file) => {
      let threat: 'LOW' | 'MEDIUM' | 'HIGH' = 'LOW';
      if (file.name.toLowerCase().includes('intruder')) threat = 'HIGH';
      else if (file.name.toLowerCase().includes('movement')) threat = 'MEDIUM';

      return {
        ...file,
        threat,
        zone: 'Border Sector 7', // Mock zone mapping
      };
    });

    res.json(defenceData);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch defence data' });
  }
};

export const getIndustryData = async (req: Request, res: Response) => {
  try {
    const industryFolderId = process.env.GOOGLE_DRIVE_INDUSTRY_FOLDER_ID || '1XIpRk5lLTBGtmVP07wsWPTO1-R5i1dcl';
    const files = await fetchFilesFromFolder(industryFolderId);

    const industryData = files.map((file) => ({
      ...file,
      threat: file.name.toLowerCase().includes('leak') ? 'HIGH' : 'LOW',
      zone: 'Industrial Sector A',
    }));

    res.json(industryData);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch industry data' });
  }
};

export const getCampusData = async (req: Request, res: Response) => {
  try {
    const campusFolderId = process.env.GOOGLE_DRIVE_CAMPUS_FOLDER_ID || '1WIpQk5lLTBGtmVP07wsWPTO1-R5i1dcl';
    const files = await fetchFilesFromFolder(campusFolderId);

    const campusData = files.map((file) => ({
      ...file,
      threat: file.name.toLowerCase().includes('alert') ? 'HIGH' : 'LOW',
      zone: 'Main Campus',
    }));

    res.json(campusData);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch campus data' });
  }
};
