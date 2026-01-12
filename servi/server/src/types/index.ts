import { Request } from 'express';
import { ServiceType } from '@prisma/client';

export interface JwtPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

export interface AuthenticatedRequest extends Request {
  user?: JwtPayload;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: ValidationError[];
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface UserCreateInput {
  email: string;
  password: string;
  name: string;
  language?: string;
}

export interface UserUpdateInput {
  name?: string;
  language?: string;
}

export interface ServiceCreateInput {
  name: string;
  type: ServiceType;
  provider: string;
  accountNumber?: string;
}

export interface ServiceUpdateInput {
  name?: string;
  type?: ServiceType;
  provider?: string;
  accountNumber?: string;
}

export interface InvoiceCreateInput {
  serviceId: string;
  amount: number;
  dueDate: Date;
  period: string;
}

export interface InvoiceUpdateInput {
  amount?: number;
  dueDate?: Date;
  period?: string;
}

export interface InvoiceFilters {
  serviceId?: string;
  isPaid?: boolean;
  startDate?: Date;
  endDate?: Date;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput extends UserCreateInput {}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface SpendingSummary {
  totalSpent: number;
  totalPending: number;
  invoiceCount: number;
  paidCount: number;
  pendingCount: number;
  averageMonthly: number;
}

export interface SpendingByService {
  serviceId: string;
  serviceName: string;
  serviceType: ServiceType;
  totalSpent: number;
  invoiceCount: number;
}
