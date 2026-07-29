import React, { useState } from 'react';
import { RevenueChart, UserGrowthChart, SubscriptionDonutChart, AIUsageBarChart } from '../components/Charts';
import { DollarSign, Crown, UsersIcon, TrendingUp } from '../components/Icons';

export const Analytics: React.FC = () => {
  const [timeframe, setTimeframe] = useState('30 Days');

  const revenueMetrics = [
    { label: 'Total Revenue', value: '$148,450', change: '+18.4%', icon: DollarSign, color: 'text-emerald-400' },
    { label: 'Monthly Recurring Revenue (MRR)', value: '$24,850', change: '+22.1%', icon: DollarSign, color: 'text-emerald-400' },
    { label: 'Average Revenue Per User (ARPU)', value: '$32.40', change: '+4.2%', icon: Crown, color: 'text-purple-400' },
    { label: 'Annual Run Rate (ARR)', value: '$298,200', change: '+24.0%', icon: TrendingUp, color: 'text-indigo-400' },
  ];

  const subMetrics = [
    { label: 'Total Subscribers', value: '3,245', change: '+8.4%', isUp: true },
    { label: 'New Subscriptions', value: '+412', change: '+14.2%', isUp: true },
    { label: 'Cancelled Subscriptions', value: '34', change: '-4.1%', isUp: false },
    { label: 'Monthly Churn Rate', value: '1.2%', change: '-0.3%', isUp: false },
  ];

  const userMetrics = [
    { label: 'Total Registered Users', value: '12,540', change: '+15.2%' },
    { label: 'New Users This Period', value: '1,420', change: '+22.5%' },
    { label: 'Active Monthly Users (MAU)', value: '8,940', change: '+11.8%' },
    { label: 'Retention Rate', value: '92.4%', change: '+1.5%' },
  ];

  return (
    <div className="space-y-8 pb-12 selection:bg-indigo-500/30">

      {/* HEADER & DATE RANGE FILTERS */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-100 tracking-tight">
            System & Revenue Analytics
          </h1>
          <p className="text-xs md:text-sm text-slate-400 mt-1">
            In-depth performance metrics, financial growth, and AI usage insights.
          </p>
        </div>

        {/* Date Filter Bar */}
        <div className="flex flex-wrap items-center gap-1.5 bg-slate-900/80 p-1.5 rounded-2xl border border-slate-800 shadow-lg text-xs">
          {['7 Days', '30 Days', '3 Months', '6 Months', '1 Year', 'Custom'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${timeframe === tf
                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* REVENUE ANALYTICS GRID */}
      <div>
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-3">Revenue Analytics</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {revenueMetrics.map((m, i) => {
            const Icon = m.icon;
            return (
              <div key={i} className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-2 hover:-translate-y-1 transition-transform">
                <div className="flex justify-between items-center text-slate-400">
                  <span className="text-xs font-semibold">{m.label}</span>
                  <Icon size={18} className={m.color} />
                </div>
                <p className="text-2xl font-extrabold text-slate-100">{m.value}</p>
                <div className="flex items-center text-xs text-emerald-400 font-semibold">
                  <TrendingUp size={14} className="mr-1" />
                  <span>{m.change} vs last period</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MAIN CHARTS SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <RevenueChart />
        <UserGrowthChart />
      </div>

      {/* SUBSCRIPTION & USER ANALYTICS METRICS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Subscription Metrics Box */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800/80 space-y-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <Crown size={18} className="text-purple-400" />
            Subscription Performance
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {subMetrics.map((sm, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                <p className="text-[11px] text-slate-400 font-semibold">{sm.label}</p>
                <p className="text-xl font-extrabold text-slate-100">{sm.value}</p>
                <p className={`text-[11px] font-semibold ${sm.isUp ? 'text-emerald-400' : 'text-slate-400'}`}>
                  {sm.change}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* User Engagement Metrics Box */}
        <div className="glass-panel p-6 rounded-3xl border border-slate-800/80 space-y-4">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <UsersIcon size={18} className="text-indigo-400" />
            User Retention & Activity
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {userMetrics.map((um, i) => (
              <div key={i} className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800/80 space-y-1">
                <p className="text-[11px] text-slate-400 font-semibold">{um.label}</p>
                <p className="text-xl font-extrabold text-slate-100">{um.value}</p>
                <p className="text-[11px] text-emerald-400 font-semibold">{um.change}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI USAGE & SUBSCRIPTION DONUT */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SubscriptionDonutChart />
        <AIUsageBarChart />
      </div>

    </div>
  );
};

export default Analytics;