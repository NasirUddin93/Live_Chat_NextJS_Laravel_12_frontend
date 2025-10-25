import { User } from "../../lib/types";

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