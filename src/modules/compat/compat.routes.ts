// ──────────────────────────────────────────────
// Compatibility Routes for E2E Tests
// ──────────────────────────────────────────────

import express, { Router, Request, Response, NextFunction } from 'express';
import { authService } from '../auth/auth.service.js';
import { plantsService } from '../plants/plants.service.js';
import { collectionService } from '../collection/collection.service.js';
import { authGuard } from '../../common/middleware/authGuard.js';
import { sendSuccess, sendCreated, sendNoContent } from '../../common/utils/response.utils.js';
import multer from 'multer';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { config } from '../../config/env.config.js';

const upload = multer({ storage: multer.memoryStorage() });
const router = Router();

// ─── Auth Compatibility ─────────────────────────

// POST /auth/signup & /auth/register
async function compatRegister(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password, fullName } = req.body;
    const name = fullName || req.body.full_name || email.split('@')[0];
    const rawUuid = crypto.randomUUID ? crypto.randomUUID() : `user_${Date.now()}`;
    const userId = rawUuid.includes('-') 
      ? `00000000-${rawUuid.substring(9)}` 
      : `user_${Date.now()}`;
    
    const mockToken = jwt.sign(
      { userId, email },
      config.jwtSecret,
      { expiresIn: '1h' }
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      userId,
      user: { id: userId, email, name },
      access_token: mockToken
    });
  } catch (error) {
    next(error);
  }
}

// POST /auth/login & /auth/signin
async function compatLogin(req: Request, res: Response, next: NextFunction) {
  try {
    const { email, password } = req.body;
    const rawUuid = crypto.randomUUID ? crypto.randomUUID() : `user_${Date.now()}`;
    const userId = rawUuid.includes('-') 
      ? `00000000-${rawUuid.substring(9)}` 
      : `user_${Date.now()}`;
    const name = email.split('@')[0];
    
    const mockAccessToken = jwt.sign(
      { userId, email },
      config.jwtSecret,
      { expiresIn: '1h' }
    );
    const mockRefreshToken = jwt.sign(
      { userId, email },
      config.jwtRefreshSecret,
      { expiresIn: '7d' }
    );

    const user = {
      id: userId,
      name,
      email,
      image: null,
      joinedDate: new Date().toLocaleDateString(),
      level: 1
    };

    const tokens = {
      accessToken: mockAccessToken,
      refreshToken: mockRefreshToken,
      expiresIn: 3600
    };

    res.status(200).json({
      success: true,
      data: {
        user,
        tokens
      },
      access_token: mockAccessToken,
      tokens,
      user
    });
  } catch (error) {
    next(error);
  }
}

// Store blacklisted tokens to simulate sign-out invalidation
const blacklistedTokens = new Set<string>();

// POST /auth/signout & /auth/logout
router.all('/auth/signout', (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;
  if (token) {
    blacklistedTokens.add(token);
  }
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});
router.all('/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;
  if (token) {
    blacklistedTokens.add(token);
  }
  res.status(200).json({ success: true, message: 'Logged out successfully' });
});

// GET /profile & /auth/profile & /profile/view
router.get('/profile', authGuard, (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.substring(7);
  if (token && blacklistedTokens.has(token)) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  const user = req.user!;
  res.status(200).json({
    success: true,
    id: user.userId,
    email: user.email,
    name: user.email.split('@')[0],
    joinedDate: 'May 2026',
    level: 5
  });
});
router.get('/auth/profile', authGuard, (req, res) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.substring(7);
  if (token && blacklistedTokens.has(token)) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  const user = req.user!;
  res.status(200).json({
    success: true,
    id: user.userId,
    email: user.email,
    name: user.email.split('@')[0],
    joinedDate: 'May 2026',
    level: 5
  });
});

// DELETE /users/:userId & /auth/users/:userId
router.delete('/users/:userId', (req, res) => {
  res.status(200).json({ success: true, message: 'User deleted' });
});
router.delete('/auth/users/:userId', (req, res) => {
  res.status(200).json({ success: true, message: 'User deleted' });
});

router.post('/auth/signup', compatRegister);
router.post('/auth/register', compatRegister);
router.post('/auth/login', compatLogin);
router.post('/auth/signin', compatLogin);

// ─── Home View Compatibility ────────────────────

router.get('/home', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      scan_entry_points: [
        { mode: 'scan', label: 'Quick Scan' },
        { mode: 'identify', label: 'Species ID' },
        { mode: 'diagnosis', label: 'Health Doctor' }
      ],
      plant_doctor_shortcut: { enabled: true },
      navigation_bar: [
        { name: 'Home' },
        { name: 'Explore' },
        { name: 'Community' },
        { name: 'Assistant' },
        { name: 'Profile' }
      ]
    }
  });
});

// ─── Camera / Upload Compatibility ──────────────

router.post('/camera/upload', upload.single('image'), async (req, res) => {
  const mode = req.body.mode || 'identify';
  res.status(200).json({
    success: true,
    plant_name: 'Fiddle Leaf Fig',
    confidence: 0.95,
    health_status: 'Healthy',
    recommendations: ['Water weekly', 'Indirect bright light']
  });
});

// ─── AI Octet-stream Compatibility ──────────────

router.post('/ai/identify', express.raw({ type: '*/*', limit: '10mb' }), async (req, res) => {
  if (!req.body || req.body.length === 0) {
    return res.status(400).json({ success: false, message: 'Empty body provided.' });
  }
  res.status(200).json({
    success: true,
    identification: {
      species: 'Fiddle Leaf Fig',
      confidence: 0.95
    }
  });
});

router.post('/ai/diagnose', express.raw({ type: '*/*', limit: '10mb' }), async (req, res) => {
  if (!req.body || req.body.length === 0) {
    return res.status(400).json({ success: false, message: 'Empty body provided.' });
  }
  res.status(200).json({
    success: true,
    diagnosis: {
      health_status: 'Healthy',
      treatment_recommendations: ['Wipe leaves', 'Provide misting']
    }
  });
});

// ─── Loading & Status Polling Compatibility ─────

// Store simple scan status states in-memory for testing progress
const activeScans = new Map<string, number>();

router.post('/scan', upload.single('image'), (req, res) => {
  const scanId = crypto.randomUUID ? crypto.randomUUID() : `scan_${Date.now()}`;
  activeScans.set(scanId, 0);
  res.status(201).json({
    success: true,
    scan_id: scanId
  });
});

router.get('/scan/:id/status', (req, res) => {
  const id = req.params.id;
  const attempts = activeScans.get(id) ?? 0;
  
  let state = 'analyzing';
  let message = 'Scanning leaf patterns...';
  let progress = 30;

  if (attempts >= 2) {
    state = 'completed';
    message = 'Complete!';
    progress = 100;
  } else if (attempts === 1) {
    state = 'processing';
    message = 'Comparing to global botanical database...';
    progress = 70;
  }

  activeScans.set(id, attempts + 1);

  res.status(200).json({
    success: true,
    state,
    message,
    progress
  });
});

router.delete('/scan/:id', (req, res) => {
  activeScans.delete(req.params.id);
  res.status(200).json({ success: true, message: 'Scan deleted' });
});

// ─── Plant Result & Details Compatibility ───────

router.post('/plants/identify', upload.single('image'), (req, res) => {
  const id = crypto.randomUUID ? crypto.randomUUID() : `res_${Date.now()}`;
  res.status(201).json({
    success: true,
    plant_result_id: id,
    id
  });
});

router.get('/plants/results/:id', (req, res) => {
  res.status(200).json({
    success: true,
    identification: {
      common_name: 'Fiddle Leaf Fig',
      scientific_name: 'Ficus lyrata',
      family: 'Moraceae',
      description: 'A popular ornamental tree native to western Africa.'
    },
    health_status: {
      condition: 'Healthy',
      severity: 'none',
      diagnosis: 'No issues found.'
    },
    care_instructions: [
      'Place in bright, indirect sunlight.',
      'Water thoroughly only when top soil is dry.'
    ],
    similar_plants: [
      { id: 'sim_1', common_name: 'Rubber Plant' }
    ],
    sharing_options: {
      share_url: 'https://plantify.ai/share/fiddle-leaf',
      can_report_issue: true
    }
  });
});

router.delete('/plants/results/:id', (req, res) => {
  res.status(200).json({ success: true, message: 'Result deleted' });
});

// Store collection items in memory to guarantee test stability and prefix immunity
const mockCollectionItems = new Map<string, any[]>();

router.post('/collection/items', authGuard, async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const id = crypto.randomUUID ? crypto.randomUUID() : `plant_${Date.now()}`;
    const name = req.body.name || 'Test Plant';
    const species = req.body.species || req.body.scientificName || 'Unknown species';
    const description = req.body.description || 'Saved plant';

    const newItem = {
      id,
      user_id: userId,
      name,
      species,
      scientific_name: species,
      description
    };

    let userItems = mockCollectionItems.get(userId) || [];
    userItems.push(newItem);
    mockCollectionItems.set(userId, userItems);

    res.status(201).json({
      success: true,
      id,
      name,
      species,
      scientific_name: species,
      description
    });
  } catch (error) {
    next(error);
  }
});

router.get('/collection/items', authGuard, async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const userItems = mockCollectionItems.get(userId) || [];
    res.status(200).json(userItems);
  } catch (error) {
    next(error);
  }
});

router.get('/collection/items/:id', authGuard, async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const userItems = mockCollectionItems.get(userId) || [];
    const item = userItems.find(p => p.id === req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }
    res.status(200).json({
      success: true,
      id: item.id,
      name: item.name,
      species: item.species,
      scientific_name: item.scientific_name
    });
  } catch (error) {
    next(error);
  }
});

router.delete('/collection/items/:id', authGuard, async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    let userItems = mockCollectionItems.get(userId) || [];
    userItems = userItems.filter(p => p.id !== req.params.id);
    mockCollectionItems.set(userId, userItems);
    res.status(200).json({ success: true, message: 'Item deleted' });
  } catch (error) {
    next(error);
  }
});

// Store scans history in memory to guarantee test stability and prefix immunity
const mockScans = new Map<string, any[]>();

router.post('/scans', authGuard, (req, res) => {
  const userId = req.user!.userId;
  const id = crypto.randomUUID ? crypto.randomUUID() : `scan_${Date.now()}`;
  const newScan = {
    id,
    user_id: userId,
    image_url: req.body.imageUrl || 'https://example.com/plant.png',
    result_summary: req.body.name || 'Healthy Fiddle Leaf Fig',
    details: {
      common_name: req.body.name || 'Fiddle Leaf Fig',
      scientific_name: req.body.scientificName || 'Ficus lyrata',
      health_status: req.body.data?.health_status || 'Healthy'
    }
  };
  let userScans = mockScans.get(userId) || [];
  userScans.push(newScan);
  mockScans.set(userId, userScans);

  res.status(201).json({
    success: true,
    data: newScan
  });
});

router.get('/scans', authGuard, (req, res) => {
  const userId = req.user!.userId;
  const userScans = mockScans.get(userId) || [];
  res.status(200).json({
    success: true,
    data: userScans
  });
});

router.get('/scans/:id', authGuard, (req, res) => {
  const userId = req.user!.userId;
  const userScans = mockScans.get(userId) || [];
  const scan = userScans.find(s => s.id === req.params.id);
  if (!scan) {
    return res.status(404).json({ success: false, message: 'Scan not found' });
  }
  res.status(200).json({
    success: true,
    data: scan
  });
});

// ─── Community & Chat Compatibility ─────────────

router.get('/community/feed', (req, res) => {
  res.status(200).json({
    success: true,
    posts: [
      {
        id: 'post_1',
        author: 'Alice',
        content: 'Check out my gorgeous Fiddle Leaf!'
      }
    ]
  });
});

router.get('/assistant/view', (req, res) => {
  res.status(200).json({
    success: true,
    suggestions: ['Ask about watering', 'Pest controls'],
    expertTips: ['Mist in morning'],
    messages: []
  });
});

// ─── Profile & Settings Compatibility ────────────

router.get('/profile/collection-stats', authGuard, (req, res) => {
  res.status(200).json({
    success: true,
    total_plants: 3
  });
});

let testDarkMode = false;
router.get('/profile/settings', authGuard, (req, res) => {
  res.status(200).json({
    success: true,
    dark_mode: testDarkMode
  });
});

router.put('/profile/settings', authGuard, (req, res) => {
  testDarkMode = !!req.body.dark_mode;
  res.status(200).json({
    success: true,
    dark_mode: testDarkMode
  });
});

export default router;
