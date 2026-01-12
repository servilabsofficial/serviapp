import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { ServiceCreateInput, ServiceUpdateInput, PaginatedResponse } from '../types/index.js';
import { Service } from '@prisma/client';

export const getServices = async (
  userId: string,
  page: number,
  limit: number
): Promise<PaginatedResponse<Service>> => {
  const offset = (page - 1) * limit;

  const [services, total] = await Promise.all([
    prisma.service.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip: offset,
      take: limit,
    }),
    prisma.service.count({ where: { userId } }),
  ]);

  return {
    items: services,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
};

export const getAllServices = async (userId: string): Promise<Service[]> => {
  return prisma.service.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
  });
};

export const getServiceById = async (serviceId: string, userId: string): Promise<Service> => {
  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      userId,
    },
    include: {
      invoices: {
        orderBy: { dueDate: 'desc' },
        take: 5,
      },
    },
  });

  if (!service) {
    throw new AppError('Service not found', 404);
  }

  return service;
};

export const createService = async (userId: string, data: ServiceCreateInput): Promise<Service> => {
  return prisma.service.create({
    data: {
      ...data,
      userId,
    },
  });
};

export const updateService = async (
  serviceId: string,
  userId: string,
  data: ServiceUpdateInput
): Promise<Service> => {
  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      userId,
    },
  });

  if (!service) {
    throw new AppError('Service not found', 404);
  }

  return prisma.service.update({
    where: { id: serviceId },
    data,
  });
};

export const deleteService = async (serviceId: string, userId: string): Promise<void> => {
  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      userId,
    },
  });

  if (!service) {
    throw new AppError('Service not found', 404);
  }

  await prisma.service.delete({
    where: { id: serviceId },
  });
};

export const getServiceStats = async (
  serviceId: string,
  userId: string
): Promise<{
  totalInvoices: number;
  totalSpent: number;
  averageAmount: number;
  lastInvoice: { amount: number; dueDate: Date; isPaid: boolean } | null;
}> => {
  const service = await prisma.service.findFirst({
    where: {
      id: serviceId,
      userId,
    },
  });

  if (!service) {
    throw new AppError('Service not found', 404);
  }

  const invoices = await prisma.invoice.findMany({
    where: { serviceId },
    orderBy: { dueDate: 'desc' },
  });

  const totalInvoices = invoices.length;
  const totalSpent = invoices
    .filter((inv) => inv.isPaid)
    .reduce((sum, inv) => sum + Number(inv.amount), 0);
  const averageAmount = totalInvoices > 0 ? totalSpent / totalInvoices : 0;
  const lastInvoice = invoices[0]
    ? {
        amount: Number(invoices[0].amount),
        dueDate: invoices[0].dueDate,
        isPaid: invoices[0].isPaid,
      }
    : null;

  return {
    totalInvoices,
    totalSpent,
    averageAmount,
    lastInvoice,
  };
};
