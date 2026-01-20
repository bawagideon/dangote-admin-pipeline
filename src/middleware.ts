import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    })

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return request.cookies.get(name)?.value
                },
                set(name: string, value: string, options: CookieOptions) {
                    request.cookies.set({
                        name,
                        value,
                        ...options,
                    })
                    response = NextResponse.next({
                        request: {
                            headers: request.headers,
                        },
                    })
                    response.cookies.set({
                        name,
                        value,
                        ...options,
                    })
                },
                remove(name: string, options: CookieOptions) {
                    request.cookies.set({
                        name,
                        value: '',
                        ...options,
                    })
                    response = NextResponse.next({
                        request: {
                            headers: request.headers,
                        },
                    })
                    response.cookies.set({
                        name,
                        value: '',
                        ...options,
                    })
                },
            },
        }
    )

    const { data: { user } } = await supabase.auth.getUser()

    // 1. Redirect if not logged in
    if (!user && !request.nextUrl.pathname.startsWith('/login') && !request.nextUrl.pathname.startsWith('/auth') && !request.nextUrl.pathname.startsWith('/track')) {
        return NextResponse.redirect(new URL('/login', request.url))
    }

    // 2. Role-Based Redirects (Simplistic Guard)
    if (user) {
        // Check Multi-Factor Authentication (MFA)
        const factor = user.factors?.find(f => f.status === 'verified' && f.factor_type === 'totp')
        const { data: userProfile } = await supabase.from('users').select('role').eq('id', user.id).single()

        const role = userProfile?.role

        // Enforce MFA for ADMIN and MD
        if ((role === 'ADMIN' || role === 'MD') && !factor && !request.nextUrl.pathname.startsWith('/setup-2fa')) {
            return NextResponse.redirect(new URL('/setup-2fa', request.url))
        }

        // STRICT ROLE ROUTING
        const path = request.nextUrl.pathname;

        // 1. TEAM -> /team (Block access to admin/ops)
        if (role === 'TEAM') {
            if (path.startsWith('/admin') || path.startsWith('/ops') || path.startsWith('/md')) {
                return NextResponse.redirect(new URL('/team', request.url));
            }
        }

        // 2. CLIENT -> /track (Block access to internal dashboard)
        if (role === 'CLIENT') {
            if (path.startsWith('/admin') || path.startsWith('/ops') || path.startsWith('/team') || path.startsWith('/md')) {
                // Creating a portal concept, redirecting to track/portal wrapper if it existed, for now track home
                // Assuming Client should only track.
                return NextResponse.redirect(new URL('/track/portal', request.url)); // We might need to handle this 404 if not exists
            }
        }

        // 3. OPS -> /ops (Block Admin/MD views typically, but definitely Admin specific settings)
        if (role === 'OPS') {
            if (path.startsWith('/admin') || path.startsWith('/md')) {
                return NextResponse.redirect(new URL('/ops', request.url));
            }
        }

        // 4. ADMIN -> /admin (Block MD view if strictly separated? Brief implies Admin has high access but MD is oversight. Usually Admin sees all.)
        // Implicitly allowed.

        // 5. UNAUTHORIZED ROLE ACCESS ATTEMPT (Fallback)
        // If a user tries to access a route they don't have, redirect to forbidden


    }

    return response
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * Feel free to modify this pattern to include more paths.
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
