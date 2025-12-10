
// Supabase Configuration
// Reference derived from JWT: vprigfiogxfvzhitrkqr
const SUPABASE_URL = 'https://vprigfiogxfvzhitrkqr.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZwcmlnZmlvZ3hmdnpoaXRya3FyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUzMzEyMjgsImV4cCI6MjA4MDkwNzIyOH0.zwIRrpyUKNEzhZK9EITkD_omUwPd_A8Aacn4o6IeXFs';

// Initialize Client
// Store in a distinct variable to avoid conflict with the global 'supabase' object from the CDN
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
