'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface Activity {
  id: string;
  type: string;
  createdAt: string;
}

interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  company?: string;
  phone?: string;
  title?: string;
  location?: string;
  status: string;
  tags?: string[];
  activities: Activity[];
  createdAt: string;
}

export default function LeadDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [lead, setLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newTag, setNewTag] = useState('');

  useEffect(() => {
    if (id) {
      // eslint-disable-next-line react-hooks/exhaustive-deps
      fetchLead();
    }
  }, [id]);

  const fetchLead = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`/api/leads/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Lead not found');
      const data = await response.json();
      setLead(data.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const addTag = async () => {
    if (!newTag.trim()) return;

    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`/api/leads/${id}/tags`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ tag: newTag, action: 'add' }),
      });

      if (!response.ok) throw new Error('Failed to add tag');
      setNewTag('');
      fetchLead();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const removeTag = async (tag: string) => {
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`/api/leads/${id}/tags`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ tag, action: 'remove' }),
      });

      if (!response.ok) throw new Error('Failed to remove tag');
      fetchLead();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading lead...</div>;
  if (!lead) return <div className="p-8 text-center text-red-600">Lead not found</div>;

  return (
    <div className="min-h-screen bg-white">
      <div className="border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-black">{lead.firstName} {lead.lastName}</h1>
          <Link href="/dashboard/leads" className="text-gray-600 hover:text-black">
            ← Back
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-lg mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-3 gap-8 mb-8">
          <div className="col-span-2">
            <div className="bg-gray-50 rounded-lg p-6">
              <h2 className="font-semibold text-black mb-4">Contact Information</h2>
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-gray-600">Email</p>
                  <p className="text-black">{lead.email}</p>
                </div>
                {lead.phone && (
                  <div>
                    <p className="text-sm text-gray-600">Phone</p>
                    <p className="text-black">{lead.phone}</p>
                  </div>
                )}
                {lead.company && (
                  <div>
                    <p className="text-sm text-gray-600">Company</p>
                    <p className="text-black">{lead.company}</p>
                  </div>
                )}
                {lead.title && (
                  <div>
                    <p className="text-sm text-gray-600">Title</p>
                    <p className="text-black">{lead.title}</p>
                  </div>
                )}
                {lead.location && (
                  <div>
                    <p className="text-sm text-gray-600">Location</p>
                    <p className="text-black">{lead.location}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div>
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="font-semibold text-black mb-4">Status</h3>
              <p className={`px-3 py-1 rounded-full text-sm font-semibold inline-block ${
                lead.status === 'NEW' ? 'bg-gray-100 text-gray-800' :
                lead.status === 'CONTACTED' ? 'bg-blue-100 text-blue-800' :
                lead.status === 'RESPONDED' ? 'bg-green-100 text-green-800' :
                lead.status === 'CONVERTED' ? 'bg-purple-100 text-purple-800' :
                'bg-red-100 text-red-800'
              }`}>
                {lead.status}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mb-8">
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="font-semibold text-black mb-4">Tags</h3>
            <div className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTag}
                  onChange={e => setNewTag(e.target.value)}
                  placeholder="Add tag..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
                />
                <button
                  onClick={addTag}
                  className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-900"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {lead.tags?.map(tag => (
                  <span key={tag} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center gap-2">
                    {tag}
                    <button onClick={() => removeTag(tag)} className="hover:text-blue-900">
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="font-semibold text-black mb-4">Activity</h3>
            {lead.activities.length > 0 ? (
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {lead.activities.map(a => (
                  <div key={a.id} className="text-sm border-l-2 border-gray-300 pl-3 py-1">
                    <p className="font-medium text-black">{a.type}</p>
                    <p className="text-xs text-gray-600">
                      {new Date(a.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No activity yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
