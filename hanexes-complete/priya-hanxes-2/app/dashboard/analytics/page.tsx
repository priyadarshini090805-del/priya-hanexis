'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface AnalyticsData {
  analytics: Array<{
    date: string;
    totalLeads: number;
    newLeads: number;
    contactedLeads: number;
    qualifiedLeads: number;
    convertedLeads: number;
    conversionRate: number;
    campaignsRun: number;
    messagesGenerated: number;
    tokensUsed: number;
  }>;
  leadStats: Record<string, number>;
  completedCampaigns: number;
  totalMessagesGenerated: number;
}

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateRange, setDateRange] = useState({ from: '2024-01-01', to: '2024-12-31' });

  useEffect(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    fetchAnalytics();
  }, [dateRange]);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('accessToken');
      const params = new URLSearchParams({
        dateFrom: dateRange.from,
        dateTo: dateRange.to,
      });

      const response = await fetch(`/api/analytics?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to fetch analytics');
      const result = await response.json();
      setData(result.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading analytics...</div>;
  if (!data) return <div className="p-8 text-center text-red-600">Failed to load analytics</div>;

  const latestMetrics = data.analytics[0] || {};
  const conversionRate = latestMetrics.convertedLeads && latestMetrics.totalLeads
    ? Math.round((latestMetrics.convertedLeads / latestMetrics.totalLeads) * 100)
    : 0;

  const kpis = [
    {
      label: 'Total Leads',
      value: data.leadStats?.NEW + data.leadStats?.CONTACTED + data.leadStats?.QUALIFIED + data.leadStats?.CONVERTED + data.leadStats?.LOST || 0,
      icon: '👥',
      trend: '+12%',
    },
    {
      label: 'Contacted Leads',
      value: data.leadStats?.CONTACTED || 0,
      icon: '💬',
      trend: '+8%',
    },
    {
      label: 'Conversion Rate',
      value: `${conversionRate}%`,
      icon: '📈',
      trend: '+3%',
    },
    {
      label: 'Campaigns Run',
      value: data.completedCampaigns || 0,
      icon: '🚀',
      trend: '+2',
    },
  ];

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-black">Analytics</h1>
            <p className="text-gray-600 mt-2">Track your sales and outreach performance</p>
          </div>
          <Link
            href="/dashboard/reports"
            className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800"
          >
            📊 Generate Report
          </Link>
        </div>

        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
            {error}
          </div>
        )}

        {/* Date Range Filter */}
        <div className="mb-8 flex gap-4">
          <input
            type="date"
            value={dateRange.from}
            onChange={e => setDateRange({ ...dateRange, from: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
          <input
            type="date"
            value={dateRange.to}
            onChange={e => setDateRange({ ...dateRange, to: e.target.value })}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {kpis.map((kpi, idx) => (
            <div key={idx} className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <div className="text-3xl mb-2">{kpi.icon}</div>
              <div className="text-gray-600 text-sm font-medium">{kpi.label}</div>
              <div className="text-3xl font-bold text-black mt-2">{kpi.value}</div>
              <div className="text-xs text-green-600 mt-2">{kpi.trend}</div>
            </div>
          ))}
        </div>

        {/* Lead Status Breakdown */}
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div className="border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-bold text-black mb-4">Lead Status Distribution</h2>
            <div className="space-y-3">
              {Object.entries(data.leadStats || {}).map(([status, count]) => (
                <div key={status}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-700">{status}</span>
                    <span className="font-semibold text-black">{count}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-black h-2 rounded-full"
                      style={{ width: `${(count / (Object.values(data.leadStats || {}).reduce((a, b) => a + b, 0) || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border border-gray-200 rounded-lg p-6">
            <h2 className="text-lg font-bold text-black mb-4">Campaign Performance</h2>
            <div className="space-y-4">
              <div>
                <div className="text-sm text-gray-600 mb-1">Completed Campaigns</div>
                <div className="text-3xl font-bold text-black">{data.completedCampaigns}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Messages Generated</div>
                <div className="text-3xl font-bold text-black">{data.totalMessagesGenerated}</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">AI Tokens Used</div>
                <div className="text-3xl font-bold text-black">{latestMetrics.tokensUsed || 0}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="border border-gray-200 rounded-lg p-6">
          <h2 className="text-lg font-bold text-black mb-4">Recent Metrics</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200">
                <tr>
                  <th className="px-4 py-2 text-left text-gray-700 font-semibold">Date</th>
                  <th className="px-4 py-2 text-left text-gray-700 font-semibold">New Leads</th>
                  <th className="px-4 py-2 text-left text-gray-700 font-semibold">Contacted</th>
                  <th className="px-4 py-2 text-left text-gray-700 font-semibold">Converted</th>
                  <th className="px-4 py-2 text-left text-gray-700 font-semibold">Conv. Rate</th>
                  <th className="px-4 py-2 text-left text-gray-700 font-semibold">Messages</th>
                </tr>
              </thead>
              <tbody>
                {data.analytics.slice(0, 10).map((metric, idx) => (
                  <tr key={idx} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-4 py-3 text-gray-600">
                      {new Date(metric.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>
                    <td className="px-4 py-3 font-medium text-black">{metric.newLeads}</td>
                    <td className="px-4 py-3 font-medium text-black">{metric.contactedLeads}</td>
                    <td className="px-4 py-3 font-medium text-black">{metric.convertedLeads}</td>
                    <td className="px-4 py-3 font-medium text-black">{Math.round(metric.conversionRate)}%</td>
                    <td className="px-4 py-3 font-medium text-black">{metric.messagesGenerated}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
