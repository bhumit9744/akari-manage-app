export type ClientStatus = 'Active' | 'Onboarding' | 'Paused' | 'Inactive' | 'Lead';

export interface Client {
  id: string;
  name: string;
  business_name: string;
  contact_person: string;
  phone: string;
  email: string;
  address: string;
  category: string;
  services: string[];
  monthly_retainer: number; // in INR
  contract_start_date: string; // YYYY-MM-DD
  contract_end_date: string; // YYYY-MM-DD
  payment_terms: string;
  notes: string;
  status: ClientStatus;
  brand_logo: string;
  brand_color: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  client_id: string;
  name: string;
  description: string;
  status: 'Planning' | 'Active' | 'Review' | 'Completed' | 'On Hold';
  start_date: string;
  end_date: string;
  budget: number;
  created_at: string;
  updated_at: string;
}

export type InvoiceStatus = 'Pending' | 'Partially Paid' | 'Paid' | 'Overdue';

export interface Invoice {
  id: string;
  client_id: string;
  invoice_number: string;
  amount: number;
  amount_paid: number;
  outstanding_amount: number;
  issue_date: string;
  due_date: string;
  status: InvoiceStatus;
  notes: string;
  created_at: string;
  updated_at: string;
}

export type PaymentMethod = 'Bank Transfer' | 'UPI' | 'Cheque' | 'Cash' | 'Card';

export interface Payment {
  id: string;
  invoice_id: string;
  client_id: string;
  amount: number;
  payment_date: string;
  payment_method: PaymentMethod;
  reference_number?: string;
  notes: string;
  created_at: string;
}

export type ExpenseCategory =
  | 'Production'
  | 'Equipment'
  | 'Freelancer'
  | 'Travel'
  | 'Software'
  | 'Studio'
  | 'Marketing'
  | 'Other';

export interface Expense {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  expense_date: string;
  client_id?: string;
  payment_method: string;
  receipt_url?: string;
  notes: string;
  created_at: string;
}

export type ShootStatus = 'Planned' | 'Confirmed' | 'Completed' | 'Cancelled';
export type ShootCategory =
  | 'Reel Production'
  | 'Brand Campaign'
  | 'Product Shoot'
  | 'Event Coverage'
  | 'Interview/Podcast'
  | 'Drone/Aerial';

export interface ShotItem {
  id: string;
  title: string;
  completed: boolean;
  angle?: string;
  description?: string;
}

export interface EquipmentItem {
  id: string;
  item: string;
  packed: boolean;
  category?: string;
}

export interface Shoot {
  id: string;
  client_id: string;
  title: string;
  shoot_date: string;
  start_time: string;
  end_time: string;
  location: string;
  category: ShootCategory;
  assigned_team: string;
  shot_list: ShotItem[];
  equipment_checklist: EquipmentItem[];
  production_notes: string;
  status: ShootStatus;
  created_at: string;
  updated_at: string;
}

export type ContentType = 'Reel' | 'Static Post' | 'Carousel' | 'Story' | 'Campaign';
export type PlatformType = 'Instagram' | 'YouTube Shorts' | 'LinkedIn' | 'Twitter/X';

export type ContentStatus =
  | 'IDEA'
  | 'PLANNED'
  | 'SHOT'
  | 'EDITING'
  | 'REVIEW'
  | 'APPROVED'
  | 'SCHEDULED'
  | 'POSTED'
  | 'Revision Required'
  | 'On Hold'
  | 'Cancelled';

export interface ContentItem {
  id: string;
  client_id: string;
  title: string;
  description: string;
  content_type: ContentType;
  platform: PlatformType;
  status: ContentStatus;
  media_url?: string;
  caption?: string;
  hashtags?: string;
  shoot_date?: string;
  editing_deadline?: string;
  approval_deadline?: string;
  scheduled_date?: string;
  scheduled_time?: string;
  actual_publishing_date?: string;
  published_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface ClientPostingTarget {
  id: string;
  client_id: string;
  target_type: 'weekly' | 'monthly';
  target_count: number;
  preferred_days: string[];
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface SocialCalendarEvent {
  id: string;
  content_id?: string;
  client_id: string;
  title: string;
  platform: PlatformType;
  content_type: ContentType;
  scheduled_date: string; // YYYY-MM-DD
  scheduled_time: string; // HH:mm
  status: 'Scheduled' | 'Posted' | 'Draft' | 'Cancelled';
  actual_posted_date?: string;
  created_at: string;
  updated_at: string;
}

export type TaskPriority = 'Urgent' | 'High' | 'Medium' | 'Low';
export type TaskStatus = 'To Do' | 'In Progress' | 'Done' | 'Cancelled';
export type TaskCategory =
  | 'Production'
  | 'Client Management'
  | 'Editing'
  | 'Invoicing'
  | 'Admin'
  | 'Other';

export interface Task {
  id: string;
  title: string;
  description: string;
  client_id?: string;
  due_date: string;
  priority: TaskPriority;
  status: TaskStatus;
  category: TaskCategory;
  related_type?: 'shoot' | 'invoice' | 'content' | 'general';
  related_id?: string;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  action: string;
  entity_type: string;
  entity_id?: string;
  details: string;
  timestamp: string;
}

export interface AppSettings {
  id: string;
  agency_name: string;
  edition: string;
  currency: string;
  timezone: string;
  founder_name: string;
  founder_email: string;
  founder_phone: string;
  default_tax_rate: number;
  notification_reminders: boolean;
  supabase_url?: string;
  supabase_anon_key?: string;
  created_at: string;
  updated_at: string;
}

// Reel Buffer calculation result for a client
export interface ReelBufferMetrics {
  client_id: string;
  client_name: string;
  brand_color: string;
  target_type: 'weekly' | 'monthly';
  target_count: number;
  // Strict rule: "Do not count scheduled or published reels as available unscheduled buffer content"
  ready_reel_count: number; // In APPROVED state, not yet scheduled or posted
  in_editing_count: number; // In EDITING state
  awaiting_approval_count: number; // In REVIEW state
  scheduled_count: number; // SCHEDULED state
  posted_count: number; // POSTED state
  required_reel_count: number; // based on weekly/monthly pace
  buffer_shortage: number; // required - ready
  buffer_coverage_days: number; // how many days current ready buffer lasts
  status: 'Healthy' | 'Warning' | 'Critical';
}
