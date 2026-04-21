export type SubscriptionStatus =
  | "trial"
  | "active"
  | "past_due"
  | "canceled"
  | "expired";

export type UserRole = "user" | "admin";

export interface Profile {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  stripe_customer_id: string | null;
  /** Legacy — ưu tiên `role === 'admin'` */
  is_admin?: boolean;
  role?: UserRole;
  /** Credit tặng (token), trừ trước khi tính monthly quota */
  credit_balance?: number;
  /** Có giá trị = tài khoản bị khóa */
  banned_at?: string | null;
  subscription_status: SubscriptionStatus;
  trial_ends_at: string;
  trial_requests_remaining: number;
  monthly_token_budget: number;
  tokens_used_this_period: number;
  period_reset_at: string;
  created_at: string;
  updated_at: string;
}

export interface TransactionRow {
  id: string;
  user_id: string;
  stripe_session_id: string | null;
  stripe_invoice_id: string | null;
  amount_cents: number;
  currency: string;
  status: string;
  description: string | null;
  created_at: string;
  payment_provider?: string;
  provider_reference?: string | null;
}

export interface DocumentRow {
  id: string;
  user_id: string;
  storage_path: string;
  filename: string;
  mime_type: string;
  extracted_text: string | null;
  file_size_bytes?: number;
  created_at: string;
}

export interface UsageLogRow {
  id: string;
  user_id: string | null;
  route: string | null;
  model: string | null;
  tokens_in: number | null;
  tokens_out: number | null;
  duration_ms: number | null;
  ok: boolean;
  error_message: string | null;
  created_at: string;
}

export interface DocMessageRow {
  id: string;
  chat_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  tokens_used: number | null;
  created_at: string;
}

export interface ContentGenerationRow {
  id: string;
  user_id: string;
  prompt_slug: string;
  inputs: Record<string, unknown>;
  output_html: string;
  created_at: string;
}

export interface PromptTemplate {
  slug: string;
  title: string;
  description: string;
  icon: string;
  fields: {
    name: string;
    label: string;
    type: "text" | "textarea" | "select";
    options?: { value: string; label: string }[];
    placeholder?: string;
    required?: boolean;
  }[];
}
