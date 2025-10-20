'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '../lib/api';
import { User, Ticket } from '../lib/types';
import Link from 'next/link';

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
  });
  const router = useRouter();

  useEffect(() => {
    checkAuthAndLoadData();
  }, []);

  const checkAuthAndLoadData = async () => {
    try {
      const userData = await apiClient.getCurrentUser();
      setUser(userData);
      
      const ticketsData = await apiClient.getTickets();
      setTickets(ticketsData);
      calculateStats(ticketsData);
    } catch (error) {
      console.error('Authentication failed:', error);
      router.push('/login');
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (ticketsData: Ticket[]) => {
    const stats = {
      total: ticketsData.length,
      open: ticketsData.filter(t => t.status === 'open').length,
      inProgress: ticketsData.filter(t => t.status === 'in_progress').length,
      resolved: ticketsData.filter(t => t.status === 'resolved').length,
      closed: ticketsData.filter(t => t.status === 'closed').length,
    };
    setStats(stats);
  };

  const handleLogout = async () => {
    try {
      await apiClient.logout();
      router.push('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-blue-100 text-blue-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-3xl font-bold text-gray-900">Support Dashboard</h1>
              <span className="ml-4 px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm font-medium">
                {user?.role === 'admin' ? 'Administrator' : 'Customer'}
              </span>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-gray-700">Welcome, {user?.name}</span>
              <button
                onClick={handleLogout}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        {/* Stats Cards */}
        <div className="px-4 py-6 sm:px-0">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Total Tickets</dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-900">{stats.total}</dd>
              </div>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Open</dt>
                <dd className="mt-1 text-3xl font-semibold text-green-600">{stats.open}</dd>
              </div>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">In Progress</dt>
                <dd className="mt-1 text-3xl font-semibold text-yellow-600">{stats.inProgress}</dd>
              </div>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Resolved</dt>
                <dd className="mt-1 text-3xl font-semibold text-blue-600">{stats.resolved}</dd>
              </div>
            </div>
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <dt className="text-sm font-medium text-gray-500 truncate">Closed</dt>
                <dd className="mt-1 text-3xl font-semibold text-gray-600">{stats.closed}</dd>
              </div>
            </div>
          </div>
        </div>

        {/* Actions Bar */}
        <div className="px-4 py-6 sm:px-0">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Recent Tickets</h2>
            <Link
              href="/tickets/create"
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Create New Ticket
            </Link>
          </div>

          {/* Tickets List */}
          <div className="bg-white shadow overflow-hidden sm:rounded-md">
            {tickets.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 mb-4">
                  <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No tickets found</h3>
                <p className="text-gray-500 mb-4">Get started by creating your first support ticket.</p>
                <Link
                  href="/tickets/create"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
                >
                  Create Ticket
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-gray-200">
                {tickets.slice(0, 10).map((ticket) => (
                  <li key={ticket.id}>
                    <Link 
                      href={`/tickets/${ticket.id}`}
                      className="block hover:bg-gray-50 transition-colors"
                    >
                      <div className="px-4 py-4 sm:px-6">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center">
                            <p className="text-sm font-medium text-indigo-600 truncate">
                              {ticket.subject}
                            </p>
                            <span className={`ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(ticket.status)}`}>
                              {ticket.status.replace('_', ' ')}
                            </span>
                          </div>
                          <div className="ml-2 flex-shrink-0 flex">
                            <p className={`text-sm font-medium ${getPriorityColor(ticket.priority)}`}>
                              {ticket.priority}
                            </p>
                          </div>
                        </div>
                        <div className="mt-2 sm:flex sm:justify-between">
                          <div className="sm:flex">
                            <p className="flex items-center text-sm text-gray-500">
                              {ticket.description.length > 120 
                                ? `${ticket.description.substring(0, 120)}...` 
                                : ticket.description
                              }
                            </p>
                          </div>
                          <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                            <p>
                              Category: <span className="font-medium">{ticket.category}</span>
                            </p>
                            <span className="mx-2">•</span>
                            <p>
                              Created: {new Date(ticket.created_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        {user?.role === 'admin' && ticket.user && (
                          <div className="mt-2">
                            <p className="text-sm text-gray-500">
                              Created by: <span className="font-medium">{ticket.user.name}</span>
                            </p>
                          </div>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {tickets.length > 10 && (
            <div className="mt-6 text-center">
              <Link
                href="/tickets"
                className="text-indigo-600 hover:text-indigo-900 font-medium"
              >
                View all tickets →
              </Link>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}