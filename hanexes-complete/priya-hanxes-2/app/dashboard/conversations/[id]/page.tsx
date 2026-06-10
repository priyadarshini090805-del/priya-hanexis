'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';

interface Message {
  id: string;
  sender: 'user' | 'lead';
  content: string;
  isAiSuggested: boolean;
  createdAt: string;
}

interface Conversation {
  id: string;
  lead?: {
    firstName: string;
    lastName: string;
    email: string;
    company?: string;
  };
  messages: Message[];
}

export default function ConversationDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [messageInput, setMessageInput] = useState('');
  const [sending, setSending] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/exhaustive-deps
    fetchConversation();
  }, [id]);

  const fetchConversation = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('accessToken');
      const response = await fetch(`/api/conversations/${id}/messages`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error('Conversation not found');
      const data = await response.json();
      setConversation(data.data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim()) return;

    try {
      setSending(true);
      const token = localStorage.getItem('accessToken');

      const response = await fetch(`/api/conversations/${id}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          sender: 'user',
          content: messageInput,
        }),
      });

      if (!response.ok) throw new Error('Failed to send message');
      const data = await response.json();

      setConversation(prev => {
        if (!prev) return null;
        return {
          ...prev,
          messages: [...prev.messages, data.data],
        };
      });

      setMessageInput('');
      generateAISuggestions();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const generateAISuggestions = async () => {
    // In a real implementation, this would call an AI endpoint
    // For now, we'll show placeholder suggestions
    setAiSuggestions([
      'That sounds great! When would be a good time to discuss?',
      "I'd love to learn more about your current setup.",
      'Happy to help! What are your main priorities right now?',
    ]);
  };

  const selectAISuggestion = (suggestion: string) => {
    setMessageInput(suggestion);
  };

  if (loading) return <div className="p-8 text-center text-gray-500">Loading conversation...</div>;
  if (!conversation) return <div className="p-8 text-center text-red-600">Conversation not found</div>;

  return (
    <div className="flex h-screen bg-white">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <Link href="/dashboard/conversations" className="text-gray-600 hover:text-black mb-4 text-sm">
            ← Back
          </Link>
          <h2 className="text-xl font-bold text-black mt-4">
            {conversation.lead?.firstName} {conversation.lead?.lastName}
          </h2>
          <p className="text-sm text-gray-600">{conversation.lead?.email}</p>
          {conversation.lead?.company && (
            <p className="text-sm text-gray-600">{conversation.lead?.company}</p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          <h3 className="font-semibold text-black text-sm mb-3">🤖 AI Suggestions</h3>
          <div className="space-y-2">
            {aiSuggestions.map((suggestion, idx) => (
              <button
                key={idx}
                onClick={() => selectAISuggestion(suggestion)}
                className="w-full text-left p-3 bg-blue-50 text-blue-900 text-xs rounded-lg hover:bg-blue-100 transition-colors"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat */}
      <div className="flex-1 flex flex-col">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {conversation.messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-gray-500">
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            conversation.messages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-3 rounded-lg ${
                    msg.sender === 'user'
                      ? 'bg-black text-white'
                      : 'bg-gray-100 text-black'
                  }`}
                >
                  <p className="text-sm">{msg.content}</p>
                  {msg.isAiSuggested && (
                    <p className="text-xs mt-1 opacity-70">✨ AI Generated</p>
                  )}
                  <p className="text-xs mt-2 opacity-70">
                    {new Date(msg.createdAt).toLocaleTimeString('en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input */}
        <form onSubmit={sendMessage} className="p-6 border-t border-gray-200">
          {error && (
            <div className="mb-3 p-2 bg-red-50 text-red-600 text-sm rounded">
              {error}
            </div>
          )}
          <div className="flex gap-2">
            <input
              type="text"
              value={messageInput}
              onChange={e => setMessageInput(e.target.value)}
              placeholder="Type your message..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
            />
            <button
              type="submit"
              disabled={sending || !messageInput.trim()}
              className="px-6 py-2 bg-black text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
            >
              {sending ? 'Sending...' : 'Send'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}  