export type Role = 'athlete' | 'admin';

export interface Profile {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  role: Role;
  account_status: 'active' | 'suspended';
  last_login_at: string | null;
  created_at: string;
}

export interface EffortRow {
  rpe: string;
  feel: string;
  talk: string;
}

export interface PlanGuidance {
  banner_title?: string;
  effort_guide?: EffortRow[];
  safety?: string[];
  nutrition?: string[];
  pdf_extras?: string[];
  completion?: {
    headline?: string;
    message?: string;
    next_step?: string;
    longer_includes?: string[];
    cta?: string;
  };
  disclaimer?: string;
}

export type AccessType = 'free' | 'paid';

export interface Product {
  id: string;
  slug: string | null;
  name: string;
  subtitle: string | null;
  description: string | null;
  duration_weeks: number;
  intro: string | null;
  category: string | null;
  level: string | null;
  access_type: AccessType;
  price_cents: number;
  cover_image_url: string | null;
  disciplines: string[];
  guidance: PlanGuidance;
  pdf_storage_path: string | null;
  pdf_uploaded_at: string | null;
  purchase_url: string | null;
  preview_images: string[];
  audience: string[];
  included: string[];
  is_active: boolean;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface AccessCode {
  id: string;
  product_id: string;
  label: string | null;
  expires_at: string | null;
  redeemed_by: string | null;
  redeemed_at: string | null;
  is_revoked: boolean;
  is_reusable: boolean;
  created_at: string;
  // plaintext is only present when freshly generated (server-side)
  plaintext?: string;
}

export interface Entitlement {
  id: string;
  user_id: string;
  product_id: string;
  source: 'code' | 'manual' | 'purchase' | 'free';
  is_active: boolean;
  expires_at: string | null;
  granted_at: string;
  revoked_at: string | null;
  revoked_reason: string | null;
  product?: Product;
}

export interface TrainingWeek {
  id: string;
  product_id: string;
  week_number: number;
  title: string | null;
  objectives: string | null;
  start_date: string | null;
  end_date: string | null;
  target_hours: number | null;
  time_estimate: string | null;
  block_notes: string | null;
  check_in_questions: string[];
  coaching_lesson: string | null;
  nutrition_advice: string | null;
  recovery_advice: string | null;
  created_at: string;
}

export type Sport = 'swim' | 'bike' | 'run' | 'strength' | 'recovery' | 'rest' | 'brick' | 'race';

export interface TrainingSession {
  id: string;
  product_id: string;
  week_id: string | null;
  week_number: number;
  day_of_week: number;
  sport: Sport;
  title: string;
  duration_min: number | null;
  warmup: string | null;
  main_set: string | null;
  cooldown: string | null;
  intensity: string | null;
  target_pace: string | null;
  target_power: string | null;
  target_hr: string | null;
  coach_notes: string | null;
  objective: string | null;
  sort_order: number;
  created_at: string;
}

export interface WorkoutCompletion {
  id: string;
  user_id: string;
  session_id: string;
  is_completed: boolean;
  completed_at: string;
  personal_notes: string | null;
  created_at: string;
}

export interface PlanActivation {
  id: string;
  user_id: string;
  product_id: string;
  activation_date: string;
  current_week: number;
  is_completed: boolean;
  exited_at: string | null;
  created_at: string;
  product?: Product;
}

export interface RacePrediction {
  id: string;
  user_id: string;
  name: string | null;
  inputs: Record<string, unknown>;
  results: Record<string, unknown>;
  assumptions: Record<string, unknown>;
  created_at: string;
}

export interface NutritionPlan {
  id: string;
  user_id: string;
  name: string | null;
  inputs: Record<string, unknown>;
  products: Record<string, unknown>[];
  targets: Record<string, unknown>;
  schedule: Record<string, unknown>[];
  totals: Record<string, unknown>;
  created_at: string;
}

export interface RecoveryRecord {
  id: string;
  user_id: string;
  race_format: string;
  race_duration_min: number | null;
  checklist: Record<string, boolean>;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface AssistantMessage {
  role: 'user' | 'assistant';
  content: string;
  ts: string;
}

export interface AssistantConversation {
  id: string;
  user_id: string;
  title: string | null;
  context: Record<string, unknown>;
  messages: AssistantMessage[];
  created_at: string;
  updated_at: string;
}
