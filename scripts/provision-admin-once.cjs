require('@next/env').loadEnvConfig(process.cwd());
const { createClient } = require('@supabase/supabase-js');
async function main() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const password = process.env.SUPABASE_ADMIN_INITIAL_PASSWORD;
  if (!password) throw new Error('Temporary admin password missing.');
  const email = 'fredrick.akojuru@miva.edu.ng';
  const options = { auth: { persistSession: false, autoRefreshToken: false } };
  const admin = createClient(url, process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY, options);
  const visitor = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, options);
  let users = [];
  for (let page=1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 100 });
    if (error) throw error;
    users.push(...data.users);
    if (data.users.length < 100) break;
  }
  let user = users.find(user => user.email?.toLowerCase() === email);
  if (!user) {
    const result = await admin.auth.admin.createUser({ email, password, email_confirm: true });
    if (result.error) throw result.error;
    user = result.data.user;
    console.log('Created the requested admin account.');
  } else console.log('Requested account already exists; no duplicate created or password reset.');
  const { data, error } = await visitor.auth.signInWithPassword({ email, password });
  if (error) throw error;
  if (data.user.id !== user.id) throw new Error('Unexpected signed-in user.');
  console.log(JSON.stringify({ adminId: user.id, email, signIn: 'PASS', otherAccounts: users.filter(u=>u.id!==user.id).length }));
  await visitor.auth.signOut();
}
main().catch(error => { console.error(error.message); process.exitCode=1; });
