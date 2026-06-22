import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import logger from '../utils/logger.js';

export const generateToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

export const authMiddleware = asyncHandler(async (req, res, next) => {
  let token;
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  }

  if (!token) {
    logger.warn(`[Auth] Rejected ${req.method} ${req.originalUrl} — no token provided`);
    res.status(401);
    throw new Error('Not authorized — no token provided');
  }

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    logger.warn(`[Auth] Rejected ${req.method} ${req.originalUrl} — ${err.name}: ${err.message}`);
    res.status(401);
    if (err.name === 'TokenExpiredError') {
      throw new Error('Token expired — please log in again');
    }
    if (err.name === 'JsonWebTokenError') {
      throw new Error('Invalid token');
    }
    throw err;
  }

  let user;
  try {
    user = await User.findById(decoded.id);
  } catch (dbError) {
    logger.error(`[Auth] User lookup failed for ${req.method} ${req.originalUrl}: ${dbError.message}`);
    res.status(500);
    throw new Error('Authentication service unavailable');
  }

  if (!user || !user.isActive) {
    logger.warn(`[Auth] Rejected ${req.method} ${req.originalUrl} — user not found or inactive`);
    res.status(401);
    throw new Error('Not authorized — user not found or inactive');
  }

  req.user = user;
  next();
});

export const roleMiddleware = (...roles) => (req, res, next) => {
  if (!req.user) {
    res.status(401);
    throw new Error('Not authorized');
  }
  if (!roles.includes(req.user.role)) {
    res.status(403);
    throw new Error(`Role '${req.user.role}' is not authorized for this action`);
  }
  next();
};

export const protect = authMiddleware;
export const authorize = roleMiddleware;
