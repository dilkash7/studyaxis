import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const MAIN = 'www.studyaxis.in';
const ADMIN = 'admin.studyaxis.in';
const STUDENT = 'student.studyaxis.in';

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const host = (request.headers.get('host') || '').toLowerCase().split(':')[0];

  // ── Subdomain routing ──────────────────────────────────────────

  // admin.studyaxis.in → admin panel only
  if (host === ADMIN) {
    if (!pathname.startsWith('/admin')) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // student.studyaxis.in → student portal only
  if (host === STUDENT) {
    if (pathname === '/') {
      return NextResponse.redirect(new URL('/student/login', request.url));
    }
    if (!pathname.startsWith('/student')) {
      // public pages (colleges, courses, etc.) live on the main site
      return NextResponse.redirect(`https://${MAIN}${pathname}${search}`);
    }
  }

  // main site → send admin/student paths to their subdomains
  if (host === MAIN || host === 'studyaxis.in') {
    if (pathname.startsWith('/admin')) {
      return NextResponse.redirect(`https://${ADMIN}${pathname}${search}`);
    }
    if (pathname.startsWith('/student')) {
      return NextResponse.redirect(`https://${STUDENT}${pathname}${search}`);
    }
  }

  // ── Your existing auth protection (unchanged) ──────────────────

  // Protect Admin Routes
  if (pathname.startsWith('/admin') && !pathname.startsWith('/admin/login')) {
    const adminToken = request.cookies.get('token')?.value;
    if (!adminToken) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // Protect Student Dashboard & Applications
  if (pathname.startsWith('/student/dashboard') || pathname.startsWith('/student/applications')) {
    const studentToken = request.cookies.get('studentToken')?.value;
    if (!studentToken) {
      return NextResponse.redirect(new URL('/student/login', request.url));
    }
  }

  // Keep admin and student portals out of Google
  const res = NextResponse.next();
  if (host === ADMIN || host === STUDENT) {
    res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return res;
}

// Runs on every page, but skips API routes, Next.js internals and files with an extension
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)'],
};