import { authService } from '../services/authService.js';
import {
  clearRefreshCookie,
  REFRESH_COOKIE_NAME,
  setRefreshCookie
} from '../utils/tokenUtils.js';
import { asyncHandler } from '../utils/errorHandler.js';

export const authController = {
  register: asyncHandler(async (req, res) => {
    const result = await authService.register(req.body, {
      userAgent: req.headers['user-agent'],
      ip: req.ip
    });
    setRefreshCookie(res, result.refreshToken);
    res.status(201).json({
      accessToken: result.accessToken,
      user: result.user
    });
  }),

  login: asyncHandler(async (req, res) => {
    const result = await authService.login(req.body, {
      userAgent: req.headers['user-agent'],
      ip: req.ip
    });
    setRefreshCookie(res, result.refreshToken);
    res.status(200).json({
      accessToken: result.accessToken,
      user: result.user
    });
  }),

  logout: asyncHandler(async (req, res) => {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME];
    const result = await authService.logout(rawRefresh);
    clearRefreshCookie(res);
    res.status(200).json(result);
  }),

  refresh: asyncHandler(async (req, res) => {
    const rawRefresh = req.cookies?.[REFRESH_COOKIE_NAME];
    const result = await authService.refresh(rawRefresh, {
      userAgent: req.headers['user-agent'],
      ip: req.ip
    });
    setRefreshCookie(res, result.refreshToken);
    res.status(200).json({ accessToken: result.accessToken });
  }),

  forgotPassword: asyncHandler(async (req, res) => {
    const result = await authService.forgotPassword(req.body);
    res.status(200).json(result);
  }),

  resetPassword: asyncHandler(async (req, res) => {
    const result = await authService.resetPassword(req.body);
    clearRefreshCookie(res);
    res.status(200).json(result);
  }),

  googleAuth: asyncHandler(async (req, res) => {
    const result = await authService.googleLogin(req.body, {
      userAgent: req.headers['user-agent'],
      ip: req.ip
    });
    setRefreshCookie(res, result.refreshToken);
    res.status(200).json({
      accessToken: result.accessToken,
      user: result.user
    });
  })
};
