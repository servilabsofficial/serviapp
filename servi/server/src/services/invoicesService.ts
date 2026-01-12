import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  InvoiceCreateInput,
  InvoiceUpdateInput,
  InvoiceFilters,
  PaginatedResponse,
  SpendingSummary,
  SpendingByService,
} from '../types/index.js';
import { Invoice, Prisma } from '@prisma/client';

type InvoiceWithService = Invoice & {
  service: {
    id: string;
    name: string;
    type: string;
    provider: string;
  };
};

export const getInvoices = async (
  userId: string,
  page: number,
  limit: number,
  filters?: InvoiceFilters
): Promise<PaginatedResponse<InvoiceWithService>> => {
  const offset = (page - 1) * limit;

  const where: Prisma.InvoiceWhereInput = {
    userId,
    ...(filters?.serviceId && { serviceId: filters.serviceId }),
    ...(filters?.isPaid !== undefined && { isPaid: filters.isPaid }),
    ...(filters?.startDate &&
      filters?.endDate && {
        dueDate: {
          gte: filters.startDate,
          lte: filters.endDate,
        },
      }),
  };

  const [invoices, total] = await Promise.all([
    prisma.invoice.findMany({
      where,
      include: {
        service: {
          select: {
            id: true,
            name: true,
            type: true,
            provider: true,
          },
        },
      },
      orderBy: { dueDate: 'desc' },
      skip: offset,
      take: limit,
    }),
    prisma.invoice.count({ where }),
  ]);

  return {
    items: invoices,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

export const getInvoiceById = async (invoiceId: string, userId: string): Promise<InvoiceWithService> => {
  const invoice = await prisma.invoice.findFirst({
    where: {
      id: invoiceId,
      userId,
    },
    include: {
      service: {
        select: {
          id: true,
          name: true,
          type: true,
          provider: true,
        },
      },
    },
  });

  if (!invoice) {
    throw new AppError('Invoice not found', 404);
  }

  return invoice;
};

export const createInvoice = async (userId: string, data: InvoiceCreateInput): Promise<Invoice> => {
  // Verify service belongs to user
  const service = await prisma.service.findFirst({
    where: {
      id: data.serviceId,
      userId,
    },
  });

  if (!service) {
    throw new AppError('Service not found', 404);
  }

  return prisma.invoice.create({
    data: {
      userId,
      serviceId: data.serviceId,
      amount: new Prisma.Decimal(data.amount),
      dueDate: data.dueDate,
      period: data.period,
    },
  });
};

export const updateInvoice = async (
  invoiceId: string,
  userId: string,
  data: InvoiceUpdateInput
): Promise<Invoice> => {
  const invoice = await prisma.invoice.findFirst({
    where: {
      id: invoiceId,
      userId,
    },
  });

  if (!invoice) {
    throw new AppError('Invoice not found', 404);
  }

  return prisma.invoice.update({
    where: { id: invoiceId },
    data: {
      ...(data.amount !== undefined && { amount: new Prisma.Decimal(data.amount) }),
      ...(data.dueDate !== undefined && { dueDate: data.dueDate }),
      ...(data.period !== undefined && { period: data.period }),
    },
  });
};

export const deleteInvoice = async (invoiceId: string, userId: string): Promise<void> => {
  const invoice = await prisma.invoice.findFirst({
    where: {
      id: invoiceId,
      userId,
    },
  });

  if (!invoice) {
    throw new AppError('Invoice not found', 404);
  }

  await prisma.invoice.delete({
    where: { id: invoiceId },
  });
};

export const markAsPaid = async (invoiceId: string, userId: string): Promise<Invoice> => {
  const invoice = await prisma.invoice.findFirst({
    where: {
      id: invoiceId,
      userId,
    },
  });

  if (!invoice) {
    throw new AppError('Invoice not found', 404);
  }

  if (invoice.isPaid) {
    throw new AppError('Invoice is already paid', 400);
  }

  return prisma.invoice.update({
    where: { id: invoiceId },
    data: {
      isPaid: true,
      paidAt: new Date(),
    },
  });
};

export const getSpendingSummary = async (userId: string): Promise<SpendingSummary> => {
  const invoices = await prisma.invoice.findMany({
    where: { userId },
  });

  const paidInvoices = invoices.filter((inv) => inv.isPaid);
  const pendingInvoices = invoices.filter((inv) => !inv.isPaid);

  const totalSpent = paidInvoices.reduce((sum, inv) => sum + Number(inv.amount), 0);
  const totalPending = pendingInvoices.reduce((sum, inv) => sum + Number(inv.amount), 0);

  // Calculate average monthly spending (last 6 months)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const recentPaidInvoices = paidInvoices.filter((inv) => inv.paidAt && inv.paidAt >= sixMonthsAgo);
  const averageMonthly = recentPaidInvoices.length > 0 ? totalSpent / 6 : 0;

  return {
    totalSpent,
    totalPending,
    invoiceCount: invoices.length,
    paidCount: paidInvoices.length,
    pendingCount: pendingInvoices.length,
    averageMonthly,
  };
};

export const getSpendingByService = async (userId: string): Promise<SpendingByService[]> => {
  const services = await prisma.service.findMany({
    where: { userId },
    include: {
      invoices: {
        where: { isPaid: true },
      },
    },
  });

  return services.map((service) => ({
    serviceId: service.id,
    serviceName: service.name,
    serviceType: service.type,
    totalSpent: service.invoices.reduce((sum, inv) => sum + Number(inv.amount), 0),
    invoiceCount: service.invoices.length,
  }));
};

export const getUpcomingInvoices = async (userId: string, days = 30): Promise<Invoice[]> => {
  const now = new Date();
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);

  return prisma.invoice.findMany({
    where: {
      userId,
      isPaid: false,
      dueDate: {
        gte: now,
        lte: futureDate,
      },
    },
    include: {
      service: {
        select: {
          id: true,
          name: true,
          type: true,
          provider: true,
        },
      },
    },
    orderBy: { dueDate: 'asc' },
  });
};

export const getOverdueInvoices = async (userId: string): Promise<Invoice[]> => {
  const now = new Date();

  return prisma.invoice.findMany({
    where: {
      userId,
      isPaid: false,
      dueDate: { lt: now },
    },
    include: {
      service: {
        select: {
          id: true,
          name: true,
          type: true,
          provider: true,
        },
      },
    },
    orderBy: { dueDate: 'asc' },
  });
};
