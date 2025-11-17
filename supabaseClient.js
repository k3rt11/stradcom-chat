import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://ukrajdyhxqpjqswvnqbk.supabase.co";
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVrcmFqZHloeHFwanFzd3ZucWJrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjEyNDQxNDQsImV4cCI6MjA3NjgyMDE0NH0.GtvYJ1PIx49_FjMJAjavvDzpdCauDLDrnqGB7RYISPI";

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
