import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { userRepository } from '../repositories/user.repository';
import { tokenRepository } from '../repositories/token.repository';
import { AuthTokens, TokenPayload } from '../types';

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;
const ACCESS_EXPIRES = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

export const authService = {
  generateTokens(payload: TokenPayload): AuthTokens {
    const accessToken = jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES } as jwt.SignOptions);
    const refreshToken = jwt.sign(payload, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES } as jwt.SignOptions);
    return { accessToken, refreshToken };
  },

  verifyAccessToken(token: string): TokenPayload {
    return jwt.verify(token, ACCESS_SECRET) as TokenPayload;
  },

  verifyRefreshToken(token: string): TokenPayload {
    return jwt.verify(token, REFRESH_SECRET) as TokenPayload;
  },

  async register(email: string, password: string, name: string) {
    const existing = await userRepository.findByEmail(email);
    if (existing) throw new Error('Email already in use');

    const password_hash = await bcrypt.hash(password, 12);
    const user = await userRepository.create({ email, password_hash, name });

    const tokens = this.generateTokens({ userId: user.id, email: user.email });
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await tokenRepository.save(user.id, tokens.refreshToken, expiresAt);

    const { password_hash: _, ...publicUser } = user;
    return { user: publicUser, ...tokens };
  },

  async login(email: string, password: string) {
    const user = await userRepository.findByEmail(email);
    if (!user) throw new Error('Invalid credentials');

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) throw new Error('Invalid credentials');

    const tokens = this.generateTokens({ userId: user.id, email: user.email });
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await tokenRepository.save(user.id, tokens.refreshToken, expiresAt);

    const { password_hash: _, ...publicUser } = user;
    return { user: publicUser, ...tokens };
  },

  async refresh(refreshToken: string) {
    const stored = await tokenRepository.find(refreshToken);
    if (!stored) throw new Error('Invalid refresh token');

    const payload = this.verifyRefreshToken(refreshToken);
    const tokens = this.generateTokens({ userId: payload.userId, email: payload.email });

    await tokenRepository.delete(refreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await tokenRepository.save(payload.userId, tokens.refreshToken, expiresAt);

    return tokens;
  },

  async logout(refreshToken: string) {
    await tokenRepository.delete(refreshToken);
  }
};
