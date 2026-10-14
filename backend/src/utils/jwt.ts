import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { Role } from '@prisma/client';

export interface TokenPayload {
  userId: string;
  role: Role;
  email: string;
}

export const signToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: '7d',
  });
};

export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, config.jwtSecret) as TokenPayload;
};
