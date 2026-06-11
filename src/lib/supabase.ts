import { createClient } from '@supabase/supabase-js';


// Initialize database client
const supabaseUrl = 'https://whisyvkpgzidqijymzdb.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6IjMxMDBkOWQ3LTM3MmItNGI1MS04NGU1LTcxODc5NjkwZGIwMyJ9.eyJwcm9qZWN0SWQiOiJ3aGlzeXZrcGd6aWRxaWp5bXpkYiIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzgxMjA1MzI3LCJleHAiOjIwOTY1NjUzMjcsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.ZUPdA0WCvpupFsrzvShMeEiV6ze45AjKs_n8KZ3iwxA';
const supabase = createClient(supabaseUrl, supabaseKey);


export { supabase };