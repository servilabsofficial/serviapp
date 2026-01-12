export const colors = {
  primary: {
    DEFAULT: '#10B981',
    light: '#D1FAE5',
    dark: '#047857',
  },
  text: {
    primary: '#111827',
    secondary: '#6B7280',
    tertiary: '#9CA3AF',
  },
  background: '#F9FAFB',
  surface: '#F3F4F6',
  white: '#FFFFFF',
  black: '#000000',
  border: '#E5E7EB',
  error: '#EF4444',
  warning: '#F59E0B',
  success: '#10B981',
} as const;

export const typography = {
  fontFamily: {
    regular: 'AeonikPro-Regular',
    medium: 'AeonikPro-Medium',
    bold: 'AeonikPro-Bold',
    black: 'AeonikPro-Black',
  },
  fontSize: {
    xs: 12,
    sm: 14,
    base: 16,
    lg: 18,
    xl: 20,
    heading: 24,
    title: 28,
    display: 32,
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 32,
  '4xl': 40,
  '5xl': 48,
  '6xl': 64,
} as const;

export const borderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  '2xl': 20,
  full: 9999,
} as const;

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000/api';

export const SERVICE_TYPE_LABELS = {
  ELECTRICITY: {
    es: 'Electricidad',
    en: 'Electricity',
    pt: 'Eletricidade',
  },
  WATER: {
    es: 'Agua',
    en: 'Water',
    pt: 'Água',
  },
  GAS: {
    es: 'Gas',
    en: 'Gas',
    pt: 'Gás',
  },
  INTERNET: {
    es: 'Internet',
    en: 'Internet',
    pt: 'Internet',
  },
  PHONE: {
    es: 'Teléfono',
    en: 'Phone',
    pt: 'Telefone',
  },
  OTHER: {
    es: 'Otro',
    en: 'Other',
    pt: 'Outro',
  },
} as const;

export const SERVICE_TYPE_ICONS = {
  ELECTRICITY: 'Zap',
  WATER: 'Droplets',
  GAS: 'Flame',
  INTERNET: 'Wifi',
  PHONE: 'Phone',
  OTHER: 'MoreHorizontal',
} as const;

export type ServiceType = keyof typeof SERVICE_TYPE_LABELS;
export type Language = 'es' | 'en' | 'pt';
