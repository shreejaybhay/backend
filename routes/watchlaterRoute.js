import express from 'express';
import { addToWatchLater, removeFromWatchLater, getWatchLater } from '../controllers/watchlaterController.js';
import { isAuthenticated } from '../middleware/isAuthenticated.js';

const router = express.Router();

router.post('/add', isAuthenticated, addToWatchLater);
router.post('/remove', isAuthenticated, removeFromWatchLater);
router.post('/get', isAuthenticated, getWatchLater);

export default router;