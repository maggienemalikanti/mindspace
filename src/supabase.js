import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://yfzvobnbhxfmvrucipbb.supabase.co'
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlmenZvYm5iaHhmbXZydWNpcGJiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1MjkxNTQsImV4cCI6MjA5MTEwNTE1NH0.GSHH0aQS39XEwyXKYVzEynfKqSx_CxZaCoXYzTQ4SqU'

export const supabase = createClient(supabaseUrl, supabaseKey)