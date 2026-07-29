export type SubscriptionPlan = 'Free' | 'Pro' | 'Premium';

export type UserStatus = 'Active' | 'Suspended' | 'Pending';

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  plan: SubscriptionPlan;
  status: UserStatus;
  joinDate: string;
  lastActive: string;
  totalRequests: number;
  totalConversations: number;
  subscriptionStartDate?: string;
  subscriptionRenewalDate?: string;
  location?: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  description?: string;
  time: string;
  read: boolean;
  type: 'user' | 'subscription' | 'payment' | 'system' | 'cancel';
}

export interface ActivityItem {
  id: string;
  userName: string;
  userAvatar: string;
  description: string;
  timestamp: string;
  type: 'registration' | 'upgrade' | 'cancellation' | 'suspension' | 'payment';
  status: 'success' | 'warning' | 'info' | 'danger';
}

export interface StatCardData {
  title: string;
  value: string;
  change: string;
  isPositive: boolean;
  subtitle: string;
  iconName: 'users' | 'subscriptions' | 'revenue' | 'ai';
}

export interface RevenueDataPoint {
  label: string;
  revenue: number;
  subscriptions: number;
}

export interface UserGrowthPoint {
  label: string;
  newUsers: number;
  activeUsers: number;
  suspendedUsers: number;
}

export interface PlanDistribution {
  plan: SubscriptionPlan;
  count: number;
  percentage: number;
  mrr: number;
  color: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

// Runtime constants
export const NotificationItem = {};
export const User = {};
export const ActivityItem = {};
export const StatCardData = {};
export const RevenueDataPoint = {};
export const UserGrowthPoint = {};
export const PlanDistribution = {};
export const ToastMessage = {};
