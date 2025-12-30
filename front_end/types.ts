export enum ModelType {
  SECURITY = 'MODEL_1_SECURITY',
  THREAT = 'MODEL_2_THREAT',
  DASHCAM = 'MODEL_3_DASHCAM',
  ANALYTICS = 'MODEL_4_ANALYTICS',
  ASSETS = 'MODEL_5_ASSETS',
}

export interface User {
  id: string;
  name: string;
  email: string;
  isPro: boolean;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  type: 'info' | 'warning' | 'danger';
  message: string;
  model: ModelType;
}

export interface AnalyticsData {
  name: string;
  value: number;
}

export interface Visitor {
  id: string;
  name: string;
  role: 'Family' | 'Staff' | 'Guest' | 'Unknown';
  status: 'In' | 'Out';
  entryTime: string;
  exitTime?: string;
}

export interface Plan {
  id: string;
  name: string;
  price: number;
  features: string[];
  recommended?: boolean;
}