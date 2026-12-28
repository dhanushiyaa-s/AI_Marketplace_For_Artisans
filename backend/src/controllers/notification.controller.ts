import { Request, Response, NextFunction } from 'express';
import { NotificationService } from '../services/notification.service.js';

export const getMyNotifications = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized', statusCode: 401 } });
      return;
    }

    const limit = parseInt(req.query.limit as string, 10) || 20;
    const offset = parseInt(req.query.offset as string, 10) || 0;

    const data = await NotificationService.getUserNotifications(req.user.userId, limit, offset);

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

export const getUnreadNotificationCount = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized', statusCode: 401 } });
      return;
    }

    const unreadCount = await NotificationService.getUnreadCount(req.user.userId);

    res.status(200).json({
      success: true,
      data: { unreadCount },
    });
  } catch (error) {
    next(error);
  }
};

export const markNotificationRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized', statusCode: 401 } });
      return;
    }

    const id = String(req.params.id);
    await NotificationService.markAsRead(id, req.user.userId);

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
    });
  } catch (error) {
    next(error);
  }
};

export const markAllNotificationsRead = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, error: { message: 'Unauthorized', statusCode: 401 } });
      return;
    }

    await NotificationService.markAllAsRead(req.user.userId);

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (error) {
    next(error);
  }
};
