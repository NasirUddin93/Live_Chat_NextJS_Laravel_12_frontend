import { Ticket, User, Comment, ChatMessage } from './types';

const API_BASE_URL = 'http://localhost:8000/api';

class ApiClient {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
    if (typeof window !== 'undefined') {
      localStorage.setItem('auth_token', token);
    }
  }

  getToken() {
    if (!this.token && typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
    }
    return this.token;
  }

  // Add this method to your ApiClient class
  async markAsRead(ticketId: number): Promise<{ message: string }> {
  return this.request(`/tickets/${ticketId}/chat/read`, {
    method: 'POST',
  });
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const token = this.getToken();

    // Create headers object properly
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    // Add authorization header if token exists
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Merge with existing headers from options
    if (options.headers) {
      Object.assign(headers, options.headers);
    }

    const config: RequestInit = {
      ...options,
      headers,
      credentials: 'include' as RequestCredentials,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API error: ${response.status} - ${errorText}`);
    }

    return response.json();
  }

  // Auth
  async register(data: { 
    name: string; 
    email: string; 
    password: string; 
    password_confirmation: string;
  }): Promise<{ user: User; token: string; status: string }> {
    return this.request('/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async login(data: { email: string; password: string }): Promise<{ user: User; token: string }> {
    const result = await this.request('/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    if (result.token) {
      this.setToken(result.token);
    }
    return result;
  }

  async logout(): Promise<{ message: string }> {
    await this.request('/logout', { method: 'POST' });
    this.token = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
    }
    return { message: 'Logged out successfully' };
  }

  async getCurrentUser(): Promise<User> {
    return this.request('/user');
  }

  // Tickets
  async getTickets(): Promise<Ticket[]> {
    return this.request('/tickets');
  }

  async getTicket(id: number): Promise<Ticket> {
    return this.request(`/tickets/${id}`);
  }

  async createTicket(data: {
    subject: string;
    description: string;
    category: string;
    priority: 'low' | 'medium' | 'high';
    attachment?: string;
  }): Promise<Ticket> {
    return this.request('/tickets', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateTicket(id: number, data: Partial<Ticket>): Promise<Ticket> {
    return this.request(`/tickets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteTicket(id: number): Promise<{ message: string }> {
    return this.request(`/tickets/${id}`, { method: 'DELETE' });
  }

  // Comments
  async getComments(ticketId: number): Promise<Comment[]> {
    return this.request(`/tickets/${ticketId}/comments`);
  }

  async createComment(data: { ticket_id: number; message: string }): Promise<Comment> {
    return this.request('/comments', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Chat
  async getChatMessages(ticketId: number): Promise<ChatMessage[]> {
    return this.request(`/tickets/${ticketId}/chat`);
  }

  async sendChatMessage(data: { ticket_id: number; message: string }): Promise<ChatMessage> {
    return this.request('/chat/send', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
}

export const apiClient = new ApiClient();