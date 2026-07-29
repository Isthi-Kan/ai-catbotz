import React, { useState } from 'react';
import { planDistributions } from '../data/mockData';

// REVENUE AREA CHART
export const RevenueChart: React.FC = () => {
  const [timeframe, setTimeframe] = useState<'7D' | '30D' | '6M' | '1Y'>('6M');
  const [activePoint, setActivePoint] = useState<number | null>(null);

  const points = [
    { x: 30, y: 180, label: 'Jan', val: '$14,200', sub: '2,100 subs' },
    { x: 110, y: 145, label: 'Feb', val: '$16,800', sub: '2,450 subs' },
    { x: 190, y: 110, label: 'Mar', val: '$19,500', sub: '2,780 subs' },
    { x: 270, y: 85, label: 'Apr', val: '$21,300', sub: '2,980 subs' },
    { x: 350, y: 60, label: 'May', val: '$23,100', sub: '3,120 subs' },
    { x: 430, y: 35, label: 'Jun', val: '$24,850', sub: '3,245 subs' },
  ];

  const svgPath = `M 30 180 L 110 145 L 190 110 L 270 85 L 350 60 L 430 35 L 430 210 L 30 210 Z`;
  const linePath = `M 30 180 L 110 145 L 190 110 L 270 85 L 350 60 L 430 35`;

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h3 className="font-bold text-base text-slate-100">Revenue Overview</h3>
          <p className="text-xs text-slate-400">Monthly recurring revenue & subscription expansion</p>
        </div>

        {/* Timeframe Controls */}
        <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
          {(['7D', '30D', '6M', '1Y'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTimeframe(t)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${timeframe === t
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Chart Canvas */}
      <div className="relative pt-4">
        <svg className="w-full h-56 overflow-visible" viewBox="0 0 460 230">
          <defs>
            <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#818cf8" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines */}
          {[40, 90, 140, 190].map((y) => (
            <line key={y} x1="20" y1={y} x2="440" y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
          ))}

          {/* Area fill */}
          <path d={svgPath} fill="url(#revenueGrad)" />

          {/* Line */}
          <path d={linePath} fill="none" stroke="#818cf8" strokeWidth="3.5" strokeLinecap="round" />

          {/* Data Points */}
          {points.map((pt, idx) => (
            <g key={idx} onMouseEnter={() => setActivePoint(idx)} onMouseLeave={() => setActivePoint(null)}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={activePoint === idx ? 7 : 5}
                className="fill-indigo-500 stroke-white stroke-2 cursor-pointer transition-all duration-200"
              />
              <text x={pt.x} y="225" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="500">
                {pt.label}
              </text>
            </g>
          ))}
        </svg>

        {/* Hover Tooltip Overlay */}
        {activePoint !== null && (
          <div
            className="absolute top-8 bg-slate-900/95 border border-slate-700 text-slate-100 p-2.5 rounded-xl shadow-2xl text-xs pointer-events-none transition-all"
            style={{ left: `${(points[activePoint].x / 460) * 100}%`, transform: 'translateX(-50%)' }}
          >
            <p className="font-bold text-indigo-400">{points[activePoint].val}</p>
            <p className="text-[10px] text-slate-400">{points[activePoint].sub}</p>
          </div>
        )}
      </div>
    </div>
  );
};

// USER GROWTH LINE CHART
export const UserGrowthChart: React.FC = () => {
  const [filter, setFilter] = useState<'W' | 'M' | 'Y'>('W');

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h3 className="font-bold text-base text-slate-100">User Growth & Status</h3>
          <p className="text-xs text-slate-400">New vs Active vs Suspended account trends</p>
        </div>

        <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
          {(['W', 'M', 'Y'] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${filter === f
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              {f === 'W' ? 'Week' : f === 'M' ? 'Month' : 'Year'}
            </button>
          ))}
        </div>
      </div>

      <div className="relative pt-4">
        <svg className="w-full h-56 overflow-visible" viewBox="0 0 460 230">
          {[40, 90, 140, 190].map((y) => (
            <line key={y} x1="20" y1={y} x2="440" y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
          ))}

          {/* Active Users line (indigo) */}
          <path
            d="M 30 140 Q 100 90, 170 110 T 310 60 T 430 40"
            fill="none"
            stroke="#818cf8"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* New Users line (emerald) */}
          <path
            d="M 30 180 Q 100 160, 170 140 T 310 120 T 430 95"
            fill="none"
            stroke="#34d399"
            strokeWidth="3"
            strokeLinecap="round"
          />

          {/* Suspended Users line (rose) */}
          <path
            d="M 30 200 L 110 202 L 190 198 L 270 203 L 350 199 L 430 201"
            fill="none"
            stroke="#f43f5e"
            strokeWidth="2"
            strokeDasharray="3 3"
          />

          {/* Days labels */}
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => (
            <text key={day} x={30 + idx * 65} y="225" textAnchor="middle" fill="#94a3b8" fontSize="11">
              {day}
            </text>
          ))}
        </svg>

        {/* Legend */}
        <div className="flex items-center justify-center gap-6 mt-3 text-xs">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-indigo-500"></span>
            <span className="text-slate-300">Active Users</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-400"></span>
            <span className="text-slate-300">New Signups</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-500"></span>
            <span className="text-slate-300">Suspended</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// SUBSCRIPTION DONUT CHART
export const SubscriptionDonutChart: React.FC = () => {
  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-4">
      <div>
        <h3 className="font-bold text-base text-slate-100">Subscription Distribution</h3>
        <p className="text-xs text-slate-400">Plan tiers & recurring revenue split</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-6 py-2">
        {/* Donut SVG */}
        <div className="relative flex justify-center items-center">
          <svg className="w-44 h-44 -rotate-90 transform" viewBox="0 0 36 36">
            {/* Background ring */}
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="4"
            />
            {/* Free Tier (54.6%) */}
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="#64748b"
              strokeWidth="4.5"
              strokeDasharray="54.6, 100"
            />
            {/* Pro Tier (31.4%) */}
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="#818cf8"
              strokeWidth="4.5"
              strokeDasharray="31.4, 100"
              strokeDashoffset="-54.6"
            />
            {/* Premium Tier (14%) */}
            <path
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="#c084fc"
              strokeWidth="4.5"
              strokeDasharray="14, 100"
              strokeDashoffset="-86"
            />
          </svg>

          {/* Center Info Text */}
          <div className="absolute text-center">
            <p className="text-xl font-bold text-slate-100">12,540</p>
            <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">Total Users</p>
          </div>
        </div>

        {/* Legend Breakdown List */}
        <div className="space-y-3">
          {planDistributions.map((item) => (
            <div key={item.plan} className="flex justify-between items-center p-2.5 rounded-xl bg-slate-900/60 border border-slate-800/60">
              <div className="flex items-center gap-2.5">
                <span className="w-3 h-3 rounded-md" style={{ backgroundColor: item.color }} />
                <div>
                  <p className="text-xs font-bold text-slate-200">{item.plan} Plan</p>
                  <p className="text-[10px] text-slate-400">{item.count.toLocaleString()} subscribers</p>
                </div>
              </div>

              <div className="text-right">
                <p className="text-xs font-bold text-slate-200">{item.percentage}%</p>
                <p className="text-[10px] text-emerald-400 font-medium">${item.mrr.toLocaleString()}/mo</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// AI USAGE BAR CHART
export const AIUsageBarChart: React.FC = () => {
  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-4">
      <div>
        <h3 className="font-bold text-base text-slate-100">AI Resource Usage</h3>
        <p className="text-xs text-slate-400">Total prompts & image generations processed</p>
      </div>

      <div className="pt-2">
        <svg className="w-full h-48 overflow-visible" viewBox="0 0 400 180">
          {[30, 75, 120].map((y) => (
            <line key={y} x1="20" y1={y} x2="380" y2={y} stroke="rgba(255,255,255,0.06)" strokeDasharray="4 4" />
          ))}

          {/* Bar Groups */}
          {[
            { label: 'Text Chat', val: 120, height: 110, color: '#818cf8' },
            { label: 'Image Gen', val: 45, height: 60, color: '#c084fc' },
            { label: 'Voice AI', val: 18, height: 30, color: '#38bdf8' },
            { label: 'API Calls', val: 85, height: 90, color: '#34d399' },
          ].map((bar, i) => (
            <g key={bar.label} transform={`translate(${40 + i * 90}, 0)`}>
              <rect
                x="15"
                y={150 - bar.height}
                width="30"
                height={bar.height}
                rx="6"
                fill={bar.color}
                opacity="0.85"
                className="hover:opacity-100 transition-opacity cursor-pointer"
              />
              <text x="30" y="170" textAnchor="middle" fill="#94a3b8" fontSize="11" fontWeight="500">
                {bar.label}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
};
