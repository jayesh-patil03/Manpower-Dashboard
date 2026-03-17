import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Supabase environment variables are missing. Please set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your secrets.');
}

// Provide a fallback to prevent the "supabaseUrl is required" crash during initialization
export const supabase = createClient(
  supabaseUrl || 'https://placeholder-url.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);

export const PLANTS = [
  'MP01', 'MP02', 'MP03', 'MP04', 'MP05', 'MP06', 'MP07', 'MP3', 'MP9A', 'MP09',
  'MP10', 'MP11', 'MP12', 'MP14', 'MP14A', 'MP15', 'Hydrogenator-1', 'Hydrogenator-2',
  'ETP', 'Pilot Plant', 'QA', 'QC', 'Warehouse', 'Workshop', 'Utility-1', 'Utility-2',
  'Canteen', 'Main Gate', 'Rear Gate', 'Plantation Area', 'Boiler'
];

export const DEPARTMENTS = [
  'Mechanical', 'Electrical', 'Civil', 'Instrumentation', 'Utility', 'HVAC'
];

export const MANAGERS = [
  'Piyush Vyas', 'Abhinav Vikash', 'Prashant Sharma', 'Ravinder Singh',
  'Amar Kushwaha', 'Vaibhav Deshpande', 'Rahul Sharma', 'Rakesh Verma'
];

export const PROJECT_TYPES = ['Minor', 'Major', 'Critical'];

export const PROJECT_STATUS = [
  { label: 'Not Started', value: 'Not Started', color: 'bg-pink-500' },
  { label: 'In Progress', value: 'In Progress', color: 'bg-orange-500' },
  { label: 'On Hold', value: 'On Hold', color: 'bg-red-500' },
  { label: 'Completed', value: 'Completed', color: 'bg-green-500' }
];
