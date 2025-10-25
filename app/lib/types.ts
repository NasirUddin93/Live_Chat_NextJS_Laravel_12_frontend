export interface User {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'customer';
  email_verified_at?: string;
  created_at: string;
  updated_at: string;
}

export interface Ticket {
  id: number;
  user_id: number;
  subject: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  attachment?: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  created_at: string;
  updated_at: string;
  user?: User;
  comments?: Comment[];
}

export interface Comment {
  id: number;
  ticket_id: number;
  user_id: number;
  message: string;
  created_at: string;
  updated_at: string;
  user?: User;
}

export interface ChatMessage {
  id: number;
  ticket_id: number;
  sender_id: number;
  receiver_id: number;
  message: string;
  created_at: string;
  updated_at: string;
  sender?: User;
  receiver?: User;
}

export interface ChatMessage {
  id: number;
  ticket_id: number;
  sender_id: number;
  receiver_id: number;
  message: string;
  created_at: string;
  updated_at: string;
  read_at: string | null; // Add this line
  sender?: User;
  receiver?: User;
}