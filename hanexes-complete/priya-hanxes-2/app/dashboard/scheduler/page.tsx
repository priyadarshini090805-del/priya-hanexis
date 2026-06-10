'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import SchedulePostModal from '@/components/SchedulePostModal';

interface ScheduledContent {
  id: string;
  title: string;
  platform: string;
  scheduledFor: string;
  status: string;
}

export default function SchedulerPage() {
  const router = useRouter();
  const [scheduled, setScheduled] = useState<ScheduledContent[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [currentMonth, setCurrentMonth] = useState(new Date());

  useEffect(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    fetchScheduled();
  }, [currentMonth]);

  const fetchScheduled = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('accessToken');
      const response = await fetch(
        `/api/scheduler?month=${currentMonth.getMonth() + 1}&year=${currentMonth.getFullYear()}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!response.ok) throw new Error('Failed to fetch scheduled content');

      const data = await response.json();
      setScheduled(data.data?.scheduled || []);
      setStats(data.data?.stats);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1));
  };

  const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
  const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Loading scheduler...</div>;
  }

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-black">Content Scheduler</h1>
        <button onClick={() => setShowModal(true)}
          className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 font-medium">
          + Schedule Post
        </button>
      </div>
      {showModal && (
        <SchedulePostModal onClose={() => setShowModal(false)} onScheduled={fetchScheduled} />
      )}

      <div className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {stats && (
          <div className="grid grid-cols-4 gap-4 mb-8">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-black">{stats.pending}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Published</p>
              <p className="text-2xl font-bold text-black">{stats.published}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Cancelled</p>
              <p className="text-2xl font-bold text-black">{stats.cancelled}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-600">Total</p>
              <p className="text-2xl font-bold text-black">{stats.total}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-3 gap-8">
          <div className="col-span-2">
            <div className="border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-black">
                  {currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </h2>
                <div className="space-x-2">
                  <button
                    onClick={handlePrevMonth}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:border-black"
                  >
                    ← Previous
                  </button>
                  <button
                    onClick={handleNextMonth}
                    className="px-4 py-2 border border-gray-300 rounded-lg hover:border-black"
                  >
                    Next →
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2 mb-4">
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="text-center font-semibold text-sm text-gray-600 py-2">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                  <div key={`empty-${i}`} className="aspect-square" />
                ))}
                {Array.from({ length: daysInMonth }).map((_, i) => {
                  const day = i + 1;
                  const dayScheduled = scheduled.filter(s => {
                    const d = new Date(s.scheduledFor);
                    return d.getDate() === day;
                  });

                  return (
                    <div
                      key={day}
                      className="aspect-square border border-gray-200 rounded p-2 hover:border-black cursor-pointer transition"
                    >
                      <p className="text-sm font-semibold text-black">{day}</p>
                      {dayScheduled.length > 0 && (
                        <p className="text-xs text-blue-600 mt-1">{dayScheduled.length} items</p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="col-span-1">
            <div className="bg-gray-50 rounded-lg p-4 sticky top-8">
              <h3 className="font-semibold text-black mb-4">Upcoming</h3>
              <div className="space-y-3">
                {scheduled.slice(0, 5).map(item => (
                  <div key={item.id} className="bg-white p-3 rounded border border-gray-200 text-sm">
                    <p className="font-medium text-black truncate">{item.title}</p>
                    <p className="text-xs text-gray-600 mt-1">{item.platform}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(item.scheduledFor).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
