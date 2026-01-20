import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { Bell, Shield, Activity, Users, FileText } from 'lucide-react';
import Link from 'next/link';

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // Fetch strict role
    const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .single();

    const role = profile?.role || 'CLIENT';

    const navItems = {
        ADMIN: [
            { label: 'Vault', href: '/admin', icon: Shield },
            { label: 'Users', href: '/admin/users', icon: Users },
        ],
        OPS: [
            { label: 'Tower', href: '/ops', icon: Activity },
            { label: 'Team', href: '/ops/team', icon: Users },
        ],
        TEAM: [
            { label: 'Workshop', href: '/team', icon: FileText },
        ],
        MD: [
            { label: 'Cockpit', href: '/md', icon: Activity },
        ]
    };

    const currentNav = navItems[role as keyof typeof navItems] || [];

    return (
        <div className="min-h-screen bg-background flex flex-col md:flex-row">
            {/* Mobile Header */}
            <header className="md:hidden bg-card border-b p-4 flex justify-between items-center sticky top-0 z-10">
                <h1 className="font-bold text-lg">Dangote Gen Z</h1>
                <div className="relative">
                    <Bell className="w-6 h-6" />
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-600 rounded-full animate-pulse" />
                </div>
            </header>

            {/* Sidebar (Desktop) */}
            <aside className="hidden md:flex w-64 flex-col border-r bg-muted/40 p-6 min-h-screen">
                <div className="mb-8 font-bold text-2xl tracking-tight">Dangote<span className="text-green-600">Ops</span></div>

                <nav className="space-y-2 flex-1">
                    {currentNav.map((item) => (
                        <Link key={item.href} href={item.href} className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-muted text-foreground/80 hover:text-foreground transition-colors">
                            <item.icon className="w-5 h-5" />
                            {item.label}
                        </Link>
                    ))}
                </nav>

                <div className="mt-auto border-t pt-6">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-gray-200" />
                        <div className="text-sm">
                            <p className="font-medium">{user.email}</p>
                            <p className="text-xs text-muted-foreground">{role}</p>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 p-4 md:p-8 overflow-auto">
                {children}
            </main>

            {/* Mobile Bottom Nav */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-card border-t flex justify-around p-3 z-10 safe-area-bottom">
                {currentNav.map((item) => (
                    <Link key={item.href} href={item.href} className="flex flex-col items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                        <item.icon className="w-5 h-5" />
                        {item.label}
                    </Link>
                ))}
            </nav>
        </div>
    );
}
