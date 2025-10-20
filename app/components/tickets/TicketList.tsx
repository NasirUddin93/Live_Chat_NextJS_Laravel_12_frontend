import { useState, useEffect } from 'react';
import { Ticket } from '../../lib/types';
import { apiClient } from '../../lib/api';

export default function TicketList() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTickets();
  }, []);

  const loadTickets = async () => {
    try {
      const data = await apiClient.getTickets();
      setTickets(data);
    } catch (error) {
      console.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="bg-white shadow overflow-hidden sm:rounded-md">
      <ul className="divide-y divide-gray-200">
        {tickets.map((ticket) => (
          <li key={ticket.id}>
            <div className="px-4 py-4 flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-indigo-600 truncate">
                    {ticket.subject}
                  </p>
                  <div className="ml-2 flex-shrink-0 flex">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${ticket.status === 'open' ? 'bg-green-100 text-green-800' : ''}
                      ${ticket.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' : ''}
                      ${ticket.status === 'resolved' ? 'bg-blue-100 text-blue-800' : ''}
                      ${ticket.status === 'closed' ? 'bg-gray-100 text-gray-800' : ''}
                    `}>
                      {ticket.status.replace('_', ' ')}
                    </span>
                  </div>
                </div>
                <p className="mt-1 text-sm text-gray-500">{ticket.description}</p>
                <div className="mt-2 flex items-center text-sm text-gray-500">
                  <span>Priority: {ticket.priority}</span>
                  <span className="mx-2">•</span>
                  <span>Category: {ticket.category}</span>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}