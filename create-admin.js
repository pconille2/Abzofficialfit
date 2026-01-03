import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

dotenv.config({ path: join(__dirname, '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing Supabase credentials in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function createAdminUser() {
  const email = 'admin@abzofficialfit.com';
  const password = 'AdminPass123!';

  try {
    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true
    });

    if (authError) {
      console.error('Error creating user:', authError.message);
      return;
    }

    console.log('User created successfully!');
    console.log('User ID:', authData.user.id);

    const { error: insertError } = await supabase
      .from('admin_users')
      .insert({
        id: authData.user.id,
        email: email,
        is_active: true
      });

    if (insertError) {
      console.error('Error adding to admin_users:', insertError.message);
      return;
    }

    console.log('\n========================================');
    console.log('Admin user created successfully!');
    console.log('========================================');
    console.log('Email:', email);
    console.log('Password:', password);
    console.log('========================================');
    console.log('\nYou can now log in at the Admin page');

  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

createAdminUser();
