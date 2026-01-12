import { Response, NextFunction } from 'express';
import * as invoicesService from '../services/invoicesService.js';
import { sendSuccess, sendCreated } from '../utils/response.js';
import { AuthenticatedRequest, InvoiceFilters } from '../types/index.js';
import { getPagination } from '../middleware/validate.js';

export const getInvoices = async (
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

    const filters: InvoiceFilters = {};
    if (req.query.serviceId) {
      filters.serviceId = req.query.serviceId as string;
    }
    if (req.query.isPaid !== undefined) {
      filters.isPaid = req.query.isPaid === 'true';
    }
    if (req.query.startDate) {
      filters.startDate = new Date(req.query.startDate as string);
    }
    if (req.query.endDate) {
      filters.endDate = new Date(req.query.endDate as string);
    }

    const result = await invoicesService.getInvoices(userId, page, limit, filters);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

export const getInvoice = async (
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
    const invoice = await invoicesService.getInvoiceById(id, userId);
    sendSuccess(res, invoice);
  } catch (error) {
    next(error);
  }
};

export const createInvoice = async (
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

    const { serviceId, amount, dueDate, period } = req.body;
    const invoice = await invoicesService.createInvoice(userId, {
      serviceId,
      amount: parseFloat(amount),
      dueDate: new Date(dueDate),
      period,
    });
    sendCreated(res, invoice, 'Invoice created successfully');
  } catch (error) {
    next(error);
  }
};

export const updateInvoice = async (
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
    const { amount, dueDate, period } = req.body;
    const invoice = await invoicesService.updateInvoice(id, userId, {
      amount: amount !== undefined ? parseFloat(amount) : undefined,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      period,
    });
    sendSuccess(res, invoice, 'Invoice updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteInvoice = async (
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
    await invoicesService.deleteInvoice(id, userId);
    sendSuccess(res, null, 'Invoice deleted successfully');
  } catch (error) {
    next(error);
  }
};

export const markAsPaid = async (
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
    const invoice = await invoicesService.markAsPaid(id, userId);
    sendSuccess(res, invoice, 'Invoice marked as paid');
  } catch (error) {
    next(error);
  }
};

export const getSpendingSummary = async (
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

    const summary = await invoicesService.getSpendingSummary(userId);
    sendSuccess(res, summary);
  } catch (error) {
    next(error);
  }
};

export const getSpendingByService = async (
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

    const spending = await invoicesService.getSpendingByService(userId);
    sendSuccess(res, spending);
  } catch (error) {
    next(error);
  }
};

export const getUpcomingInvoices = async (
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

    const days = parseInt(req.query.days as string, 10) || 30;
    const invoices = await invoicesService.getUpcomingInvoices(userId, days);
    sendSuccess(res, invoices);
  } catch (error) {
    next(error);
  }
};

export const getOverdueInvoices = async (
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

    const invoices = await invoicesService.getOverdueInvoices(userId);
    sendSuccess(res, invoices);
  } catch (error) {
    next(error);
  }
};
