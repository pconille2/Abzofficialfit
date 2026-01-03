import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

const envContent = readFileSync('.env', 'utf-8');
const envVars = {};
envContent.split('\n').forEach(line => {
  const [key, ...valueParts] = line.split('=');
  if (key && valueParts.length > 0) {
    envVars[key.trim()] = valueParts.join('=').trim();
  }
});

const supabaseUrl = envVars.VITE_SUPABASE_URL;
const supabaseAnonKey = envVars.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase credentials in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function createAdminUser() {
  const email = 'admin@abzofficialfit.com';
  const password = 'AdminPass123!';

  try {
    console.log('Creating admin user account...');

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: email,
      password: password,
    });

    if (signUpError) {
      if (signUpError.message.includes('already registered')) {
        console.log('\nUser already exists. Attempting to add to admin_users table...');

        const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
          email: email,
          password: password,
        });

        if (signInError) {
          console.error('Cannot sign in with existing credentials:', signInError.message);
          console.log('\nPlease use these credentials to log in:');
          console.log('Email:', email);
          console.log('Password:', password);
          return;
        }

        const userId = signInData.user.id;

        const { error: insertError } = await supabase
          .from('admin_users')
          .upsert({
            id: userId,
            email: email,
            is_active: true
          }, { onConflict: 'id' });

        if (insertError) {
          console.error('Error adding to admin_users:', insertError.message);
        } else {
          console.log('\n========================================');
          console.log('Admin user configured successfully!');
          console.log('========================================');
          console.log('Email:', email);
          console.log('Password:', password);
          console.log('========================================');
        }

        await supabase.auth.signOut();
        return;
      } else {
        console.error('Error creating user:', signUpError.message);
        return;
      }
    }

    if (!signUpData.user) {
      console.error('No user data returned');
      return;
    }

    console.log('User created with ID:', signUpData.user.id);
    console.log('Adding to admin_users table...');

    const { error: insertError } = await supabase
      .from('admin_users')
      .insert({
        id: signUpData.user.id,
        email: email,
        is_active: true
      });

    if (insertError) {
      console.error('Error adding to admin_users:', insertError.message);
      console.log('\nUser created but not added to admin_users.');
      console.log('Please manually add user ID to admin_users table:', signUpData.user.id);
    } else {
      console.log('\n========================================');
      console.log('Admin user created successfully!');
      console.log('========================================');
      console.log('Email:', email);
      console.log('Password:', password);
      console.log('========================================');
      console.log('\nYou can now log in at the Admin page');
    }

  } catch (error) {
    console.error('Unexpected error:', error.message);
  }
}

createAdminUser();
