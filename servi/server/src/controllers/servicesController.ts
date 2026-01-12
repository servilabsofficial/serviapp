import { Response, NextFunction } from 'express';
import * as servicesService from '../services/servicesService.js';
import { sendSuccess, sendCreated } from '../utils/response.js';
import { AuthenticatedRequest } from '../types/index.js';
import { getPagination } from '../middleware/validate.js';

export const getServices = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { page, limit } = getPagination(req);
    const result = await servicesService.getServices(userId, page, limit);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

export const getAllServices = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const services = await servicesService.getAllServices(userId);
    sendSuccess(res, services);
  } catch (error) {
    next(error);
  }
};

export const getService = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const service = await servicesService.getServiceById(id, userId);
    sendSuccess(res, service);
  } catch (error) {
    next(error);
  }
};

export const createService = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { name, type, provider, accountNumber } = req.body;
    const service = await servicesService.createService(userId, {
      name,
      type,
      provider,
      accountNumber,
    });
    sendCreated(res, service, 'Service created successfully');
  } catch (error) {
    next(error);
  }
};

export const updateService = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const { name, type, provider, accountNumber } = req.body;
    const service = await servicesService.updateService(id, userId, {
      name,
      type,
      provider,
      accountNumber,
    });
    sendSuccess(res, service, 'Service updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteService = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    await servicesService.deleteService(id, userId);
    sendSuccess(res, null, 'Service deleted successfully');
  } catch (error) {
    next(error);
  }
};

export const getServiceStats = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ success: false, message: 'Unauthorized' });
      return;
    }

    const { id } = req.params;
    const stats = await servicesService.getServiceStats(id, userId);
    sendSuccess(res, stats);
  } catch (error) {
    next(error);
  }
};
