'use client';

import { useEffect, useState } from 'react';

interface Report {
  id: string;
  name: string;
  type: string;
  generatedAt: string;
  period: string;
}

interface ReportMetrics {
  totalLeads: number;
  totalCampaigns: number;
  totalMessages: number;
  openRate: number;
  clickRate: number;
  responseRate: number;
  conversionRate: number;
}

export default function ReportsPage() {
  const [metrics, setMetrics] = useState<ReportMetrics | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  useEffect(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    fetchMetrics();
    // eslint-disable-next-line react-hooks/exhaustive-deps
    fetchReports();
  }, []);

  const fetchMetrics = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('/api/reports/metrics', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to fetch metrics');
      const data = await response.json();
      setMetrics(data.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchReports = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('/api/reports', {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Failed to fetch reports');
      const data = await response.json();
      setReports(data.data?.reports || []);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const generateReport = async (type: string) => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          type,
          dateFrom: dateFrom || undefined,
          dateTo: dateTo || undefined,
          format: 'pdf',
        }),
      });

      if (!response.ok) throw new Error('Failed to generate report');
      const data = await response.json();
      const link = document.createElement('a');
      link.href = data.data?.downloadUrl;
      link.download = `report-${Date.now()}.pdf`;
      link.click();
      fetchReports();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b border-gray-200 px-6 py-4">
        <h1 className="text-2xl font-bold text-black">Reports & Analytics</h1>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {loading ? (
          <p className="text-center text-gray-500">Loading metrics...</p>
        ) : metrics ? (
          <>
            <div className="grid grid-cols-4 gap-4 mb-8">
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Total Leads</p>
                <p className="text-3xl font-bold text-black">{metrics.totalLeads}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Campaigns</p>
                <p className="text-3xl font-bold text-black">{metrics.totalCampaigns}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Messages Sent</p>
                <p className="text-3xl font-bold text-black">{metrics.totalMessages}</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-sm text-gray-600">Conversion Rate</p>
                <p className="text-3xl font-bold text-black">{metrics.conversionRate.toFixed(1)}%</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-8">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                <p className="text-sm text-blue-800 font-medium">Open Rate</p>
                <p className="text-2xl font-bold text-blue-900">{metrics.openRate.toFixed(1)}%</p>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 p-4 rounded-lg border border-green-200">
                <p className="text-sm text-green-800 font-medium">Click Rate</p>
                <p className="text-2xl font-bold text-green-900">{metrics.clickRate.toFixed(1)}%</p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
                <p className="text-sm text-purple-800 font-medium">Response Rate</p>
                <p className="text-2xl font-bold text-purple-900">{metrics.responseRate.toFixed(1)}%</p>
              </div>
            </div>
          </>
        ) : null}

        <div className="bg-gray-50 rounded-lg p-6 mb-8">
          <h2 className="text-lg font-semibold text-black mb-4">Generate Custom Report</h2>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <input
              type="date"
              value={dateFrom}
              onChange={e => setDateFrom(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
            />
            <input
              type="date"
              value={dateTo}
              onChange={e => setDateTo(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
            />
            <div />
          </div>
          <div className="grid grid-cols-4 gap-2">
            <button
              onClick={() => generateReport('SUMMARY')}
              className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-900 text-sm"
            >
              Summary Report
            </button>
            <button
              onClick={() => generateReport('CAMPAIGN')}
              className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-900 text-sm"
            >
              Campaign Report
            </button>
            <button
              onClick={() => generateReport('LEAD')}
              className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-900 text-sm"
            >
              Lead Report
            </button>
            <button
              onClick={() => generateReport('ANALYTICS')}
              className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-900 text-sm"
            >
              Analytics Report
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-lg font-semibold text-black mb-4">Generated Reports</h2>
          {reports.length > 0 ? (
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-black">Report Name</th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-black">Type</th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-black">Period</th>
                    <th className="text-left px-4 py-3 text-sm font-semibold text-black">Generated</th>
                    <th className="text-right px-4 py-3 text-sm font-semibold text-black">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map(r => (
                    <tr key={r.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-black">{r.name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{r.type}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">{r.period}</td>
                      <td className="px-4 py-3 text-sm text-gray-600">
                        {new Date(r.generatedAt).toLocaleDateString()}
                      </td>
                      <td className="text-right px-4 py-3 text-sm">
                        <button className="text-blue-600 hover:text-blue-800">Download</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No reports generated yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
