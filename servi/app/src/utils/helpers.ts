import { Language } from './constants';

export const formatCurrency = (amount: number, locale: Language = 'es'): string => {
  const localeMap: Record<Language, string> = {
    es: 'es-ES',
    en: 'en-US',
    pt: 'pt-BR',
  };

  const currencyMap: Record<Language, string> = {
    es: 'EUR',
    en: 'USD',
    pt: 'BRL',
  };

  return new Intl.NumberFormat(localeMap[locale], {
    style: 'currency',
    currency: currencyMap[locale],
  }).format(amount);
};

export const formatDate = (date: Date | string, locale: Language = 'es'): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  const localeMap: Record<Language, string> = {
    es: 'es-ES',
    en: 'en-US',
    pt: 'pt-BR',
  };

  return new Intl.DateTimeFormat(localeMap[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(dateObj);
};

export const formatShortDate = (date: Date | string, locale: Language = 'es'): string => {
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  const localeMap: Record<Language, string> = {
    es: 'es-ES',
    en: 'en-US',
    pt: 'pt-BR',
  };

  return new Intl.DateTimeFormat(localeMap[locale], {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(dateObj);
};

export const getDaysUntilDue = (dueDate: Date | string): number => {
  const dateObj = typeof dueDate === 'string' ? new Date(dueDate) : dueDate;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  dateObj.setHours(0, 0, 0, 0);
  const diffTime = dateObj.getTime() - now.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const isOverdue = (dueDate: Date | string): boolean => {
  return getDaysUntilDue(dueDate) < 0;
};

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): { valid: boolean; message?: string } => {
  if (password.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters' };
  }
  return { valid: true };
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
};

export const delay = (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

export const capitalizeFirst = (str: string): string => {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const getInitials = (name: string): string => {
  if (!name) return '';
  const parts = name.trim().split(' ');
  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
};
