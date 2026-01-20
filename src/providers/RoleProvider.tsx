"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter, usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";

type UserRole = 'ADMIN' | 'OPS' | 'TEAM' | 'MD' | 'CLIENT';

type RoleContextType = {
    role: UserRole | null;
    isLoading: boolean;
    user: any;
};

const RoleContext = createContext<RoleContextType>({ role: null, isLoading: true, user: null });

export const useRole = () => useContext(RoleContext);

export function RoleProvider({ children }: { children: React.ReactNode }) {
    const [role, setRole] = useState<UserRole | null>(null);
    const [user, setUser] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const supabase = createClient();
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const { data: { user } } = await supabase.auth.getUser();
                if (user) {
                    setUser(user);
                    const { data } = await supabase.from('users').select('role').eq('id', user.id).single();
                    setRole(data?.role || 'CLIENT');
                }
            } catch (error) {
                console.error("Role fetch error:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchUser();
    }, [supabase]);

    // Loading Screen (The "Habitat" Loader)
    if (isLoading) {
        return (
            <div className="h-screen w-full flex items-center justify-center bg-gray-50 flex-col gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-gray-400" />
                <p className="text-sm text-gray-500 font-mono animate-pulse">Identifying Clearance Level...</p>
            </div>
        );
    }

    return (
        <RoleContext.Provider value={{ role, isLoading, user }}>
            {children}
        </RoleContext.Provider>
    );
}
