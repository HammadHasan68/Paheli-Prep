import { getUserContext } from '@/lib/auth/getUser';
import { apiError, apiSuccess } from '@/lib/security/apiResponse';

export async function DELETE() {
  try {
    const { supabase, user } = await getUserContext();
    if (!user) return apiError('AUTH_REQUIRED', 'Sign in to delete your data.', 401);

    await Promise.all([
      supabase.from('documents').delete().eq('user_id', user.id),
      supabase.from('companion_messages').delete().eq('user_id', user.id),
      supabase.from('settings').delete().eq('user_id', user.id),
    ]);

    return apiSuccess({ deleted: true });
  } catch {
    return apiError('INTERNAL_ERROR', 'Failed to delete user data.', 500);
  }
}
