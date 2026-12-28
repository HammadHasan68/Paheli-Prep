import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const requestedPath = request.nextUrl.searchParams.get('next') ?? '/';
  const nextPath = requestedPath.startsWith('/') && !requestedPath.startsWith('//')
    ? requestedPath
    : '/';

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(nextPath, request.url));
  }

  const errorDescription = request.nextUrl.searchParams.get('error_description');
  const redirectUrl = new URL('/auth', request.url);
  redirectUrl.searchParams.set('error', 'auth_callback');
  if (errorDescription) {
    redirectUrl.searchParams.set('error_description', errorDescription);
  }
  return NextResponse.redirect(redirectUrl);
}
