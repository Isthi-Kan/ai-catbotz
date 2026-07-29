import type { User, NotificationItem, ActivityItem, PlanDistribution, RevenueDataPoint, UserGrowthPoint } from '../types';

export const initialUsers: User[] = [
  {
    id: 'usr_1',
    name: 'Alex Doe',
    email: 'alex.doe@example.com',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256',
    plan: 'Premium',
    status: 'Active',
    joinDate: '2024-01-15',
    lastActive: '2 mins ago',
    totalRequests: 1420,
    totalConversations: 184,
    subscriptionStartDate: '2024-01-15',
    subscriptionRenewalDate: '2025-01-15',
    location: 'San Francisco, CA'
  },
  {
    id: 'usr_2',
    name: 'Sarah Jenkins',
    email: 'sarah.j@techspark.io',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=256',
    plan: 'Pro',
    status: 'Active',
    joinDate: '2024-02-01',
    lastActive: '15 mins ago',
    totalRequests: 890,
    totalConversations: 92,
    subscriptionStartDate: '2024-02-01',
    subscriptionRenewalDate: '2025-02-01',
    location: 'London, UK'
  },
  {
    id: 'usr_3',
    name: 'Michael Chen',
    email: 'm.chen@ai-labs.org',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=256',
    plan: 'Premium',
    status: 'Active',
    joinDate: '2023-11-20',
    lastActive: '1 hour ago',
    totalRequests: 3240,
    totalConversations: 412,
    subscriptionStartDate: '2023-11-20',
    subscriptionRenewalDate: '2024-11-20',
    location: 'Toronto, Canada'
  },
  {
    id: 'usr_4',
    name: 'Emma Watson',
    email: 'emma.w@designflow.com',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=256',
    plan: 'Free',
    status: 'Pending',
    joinDate: '2024-03-10',
    lastActive: '3 hours ago',
    totalRequests: 45,
    totalConversations: 8,
    location: 'Sydney, Australia'
  },
  {
    id: 'usr_5',
    name: 'David Miller',
    email: 'david.m@cybercloud.net',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=256',
    plan: 'Pro',
    status: 'Suspended',
    joinDate: '2023-12-05',
    lastActive: '2 days ago',
    totalRequests: 512,
    totalConversations: 64,
    subscriptionStartDate: '2023-12-05',
    subscriptionRenewalDate: '2024-12-05',
    location: 'Berlin, Germany'
  },
  {
    id: 'usr_6',
    name: 'Sophia Martinez',
    email: 'sophia.martinez@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=256',
    plan: 'Premium',
    status: 'Active',
    joinDate: '2024-02-18',
    lastActive: '5 mins ago',
    totalRequests: 2150,
    totalConversations: 280,
    subscriptionStartDate: '2024-02-18',
    subscriptionRenewalDate: '2025-02-18',
    location: 'Madrid, Spain'
  },
  {
    id: 'usr_7',
    name: 'James Wilson',
    email: 'j.wilson@nexusai.io',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=256',
    plan: 'Free',
    status: 'Active',
    joinDate: '2024-03-01',
    lastActive: '1 day ago',
    totalRequests: 120,
    totalConversations: 19,
    location: 'New York, NY'
  },
  {
    id: 'usr_8',
    name: 'Olivia Taylor',
    email: 'olivia.t@futuretech.co',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&q=80&w=256',
    plan: 'Pro',
    status: 'Active',
    joinDate: '2024-01-28',
    lastActive: '30 mins ago',
    totalRequests: 940,
    totalConversations: 110,
    subscriptionStartDate: '2024-01-28',
    subscriptionRenewalDate: '2025-01-28',
    location: 'Austin, TX'
  }
];

export const initialNotifications: NotificationItem[] = [
  {
    id: 'notif_1',
    title: 'New Pro Subscription',
    description: 'Sophia Martinez upgraded to Pro plan ($19.99/mo).',
    time: '5 minutes ago',
    read: false,
    type: 'subscription'
  },
  {
    id: 'notif_2',
    title: 'Payment Received',
    description: 'Received $49.99 payment from Michael Chen (Premium Plan).',
    time: '25 minutes ago',
    read: false,
    type: 'payment'
  },
  {
    id: 'notif_3',
    title: 'System Alert: High Load',
    description: 'Neural Node 4 CPU usage spiked above 92%.',
    time: '1 hour ago',
    read: false,
    type: 'system'
  },
  {
    id: 'notif_4',
    title: 'New User Signup',
    description: 'Emma Watson registered a new account.',
    time: '3 hours ago',
    read: true,
    type: 'user'
  },
  {
    id: 'notif_5',
    title: 'Subscription Cancelled',
    description: 'David Miller cancelled Pro subscription renewal.',
    time: '1 day ago',
    read: true,
    type: 'cancel'
  }
];

export const recentActivities: ActivityItem[] = [
  {
    id: 'act_1',
    userName: 'Sophia Martinez',
    userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=256',
    description: 'Upgraded to Premium Plan ($49.99/mo)',
    timestamp: '5 minutes ago',
    type: 'upgrade',
    status: 'success'
  },
  {
    id: 'act_2',
    userName: 'Alex Doe',
    userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256',
    description: 'Processed 500 AI text & image prompts',
    timestamp: '18 minutes ago',
    type: 'registration',
    status: 'info'
  },
  {
    id: 'act_3',
    userName: 'David Miller',
    userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=256',
    description: 'Account flagged & suspended for policy violation',
    timestamp: '1 hour ago',
    type: 'suspension',
    status: 'danger'
  },
  {
    id: 'act_4',
    userName: 'Emma Watson',
    userAvatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=256',
    description: 'Completed email verification & registered',
    timestamp: '3 hours ago',
    type: 'registration',
    status: 'success'
  },
  {
    id: 'act_5',
    userName: 'Michael Chen',
    userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=256',
    description: 'Renewed Annual Premium subscription ($499.00)',
    timestamp: '5 hours ago',
    type: 'payment',
    status: 'success'
  }
];

export const planDistributions: PlanDistribution[] = [
  { plan: 'Free', count: 6850, percentage: 54.6, mrr: 0, color: '#64748b' },
  { plan: 'Pro', count: 3940, percentage: 31.4, mrr: 78760, color: '#818cf8' },
  { plan: 'Premium', count: 1750, percentage: 14.0, mrr: 87480, color: '#c084fc' }
];

export const revenueDataPoints: RevenueDataPoint[] = [
  { label: 'Jan', revenue: 14200, subscriptions: 2100 },
  { label: 'Feb', revenue: 16800, subscriptions: 2450 },
  { label: 'Mar', revenue: 19500, subscriptions: 2780 },
  { label: 'Apr', revenue: 21300, subscriptions: 2980 },
  { label: 'May', revenue: 23100, subscriptions: 3120 },
  { label: 'Jun', revenue: 24850, subscriptions: 3245 },
];

export const userGrowthPoints: UserGrowthPoint[] = [
  { label: 'Mon', newUsers: 140, activeUsers: 2410, suspendedUsers: 2 },
  { label: 'Tue', newUsers: 185, activeUsers: 2680, suspendedUsers: 1 },
  { label: 'Wed', newUsers: 210, activeUsers: 2890, suspendedUsers: 3 },
  { label: 'Thu', newUsers: 245, activeUsers: 3120, suspendedUsers: 0 },
  { label: 'Fri', newUsers: 310, activeUsers: 3450, suspendedUsers: 2 },
  { label: 'Sat', newUsers: 280, activeUsers: 3210, suspendedUsers: 1 },
  { label: 'Sun', newUsers: 220, activeUsers: 2980, suspendedUsers: 0 },
];
