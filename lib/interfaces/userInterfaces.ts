export interface ApiUser {
  id: string | number;
  email: string;
  name?: string;
  first_name?: string;
  last_name?: string;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}
