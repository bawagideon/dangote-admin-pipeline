"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { toast } from "sonner"; // Assuming sonner or similar toast lib, will install if needed or use simple alert for prototype

type Notification = {
    id: string;
    message: string;
    priority: 'LOW' | 'NORMAL' | 'CRITICAL' | 'HIGH';
    is_read: boolean;
    created_at: string;
};

export function useNotificationSystem(userRole: string | undefined) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const supabase = createClient();

    useEffect(() => {
        if (!userRole) return;

        // Load initial unread
        const fetchNotifications = async () => {
            const { data } = await supabase.from('notifications').select('*').eq('is_read', false).order('created_at', { ascending: false });
            if (data) setNotifications(data);
        };
        fetchNotifications();

        // Listen to Audit Logs (The "War Room" Logic)
        const channel = supabase
            .channel('war-room-alerts')
            .on(
                'postgres_changes',
                { event: 'INSERT', schema: 'public', table: 'audit_logs' },
                (payload) => {
                    const log = payload.new;

                    // INTELLIGENT FILTERING (The Firewall)

                    // 1. MD Rule: Only High Value (> 5M) or Critical actions
                    if (userRole === 'MD') {
                        // Mock check, in real app check payload.new_value.cost
                        if (log.action !== 'FINAL_APPROVE' && log.action !== 'ESCALATE') return;
                    }

                    // 2. Team Rule: Ignore Financials
                    if (userRole === 'TEAM') {
                        if (log.action.includes('INVOICE') || log.action.includes('PAYMENT')) return;
                    }

                    // Alert!
                    const message = `New Event: ${log.action} on ${log.table_name}`; // Simplified message

                    // Optimistic update
                    const newNotif = {
                        id: crypto.randomUUID(),
                        message,
                        priority: 'NORMAL' as const,
                        is_read: false,
                        created_at: new Date().toISOString()
                    };

                    setNotifications(prev => [newNotif, ...prev]);

                    // Trigger Toast
                    toast(message, {
                        description: "Just now",
                        action: {
                            label: "View",
                            onClick: () => console.log("Navigate to", log.row_id)
                        }
                    });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [userRole]);

    return { notifications, unreadCount: notifications.length };
}
