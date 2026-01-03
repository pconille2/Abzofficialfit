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
const supabaseServiceKey = envVars.SUPABASE_SERVICE_ROLE_KEY;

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

async function resetAdminPassword() {
  const email = 'admin@abzofficialfit.com';
  const newPassword = 'AdminPass123!';

  try {
    console.log('Finding admin user...');

    const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();

    if (listError) {
      console.error('Error listing users:', listError.message);
      return;
    }

    const adminUser = users.find(u => u.email === email);

    if (!adminUser) {
      console.error('Admin user not found. Creating new admin user...');

      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: email,
        password: newPassword,
        email_confirm: true
      });

      if (authError) {
        console.error('Error creating user:', authError.message);
        return;
      }

      const { error: insertError } = await supabase
        .from('admin_users')
        .upsert({
          id: authData.user.id,
          email: email,
          is_active: true
        }, { onConflict: 'id' });

      if (insertError) {
        console.error('Error adding to admin_users:', insertError.message);
      }

      console.log('\n========================================');
      console.log('Admin user created successfully!');
      console.log('========================================');
      console.log('Email:', email);
      console.log('Password:', newPassword);
      console.log('========================================');
      return;
    }

    console.log('Resetting password for user ID:', adminUser.id);

    const { error: updateError } = await supabase.auth.admin.updateUserById(
      adminUser.id,
      { password: newPassword }
    );

    if (updateError) {
      console.error('Error updating password:', updateError.message);
      return;
    }

    const { error: insertError } = await supabase
      .from('admin_users')
      .upsert({
        id: adminUser.id,
        email: email,
        is_active: true
      }, { onConflict: 'id' });

    if (insertError) {
      console.error('Error updating admin_users:', insertError.message);
    }

    console.log('\n========================================');
    console.log('Admin password reset successfully!');
    console.log('========================================');
    console.log('Email:', email);
    console.log('Password:', newPassword);
    console.log('========================================');

  } catch (error) {
    console.error('Unexpected error:', error.message);
  }
}

resetAdminPassword();
