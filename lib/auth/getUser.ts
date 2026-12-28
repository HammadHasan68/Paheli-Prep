import { createClient } from '@/lib/supabase/server';

/** Returns the signed-in account and its session-bound Supabase client. */
export async function getUserContext() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}
