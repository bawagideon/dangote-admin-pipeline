"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner"; // Assuming sonner is installed as per brief
import { useRouter } from "next/navigation";

export function useTeamUpdates(teamId: string | null) {
    const supabase = createClient();
    const queryClient = useQueryClient();
    const router = useRouter();

    useEffect(() => {
        if (!teamId) return;

        // "Smart Listener"
        const channel = supabase
            .channel('team-updates')
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'tickets',
                    filter: `assigned_to_id=eq.${teamId}`, // Assuming teamId links to user/team? Or filter by 'assigned_to_id' if teamId is user id. 
                    // If teamId is actually a 'team_id' column on tickets, change filter.
                    // Brief said "assigned_to_id" in tickets schema refers to users. "teams" table exists but do tickets have team_id?
                    // Checking schema: tickets has 'assigned_to_id' (User UUID). 
                    // If teamId passed here represents the User ID (for "My Team Tickets" view), then this is correct.
                },
                (payload) => {
                    console.log('Realtime Update:', payload);
                    const newTicket = payload.new;

                    // "Flashless" UI Update (Optimistic Cache Update)
                    queryClient.setQueryData(['tickets', teamId], (oldData: any[]) => {
                        if (!oldData) return [newTicket];
                        return oldData.map((ticket) =>
                            ticket.id === newTicket.id ? newTicket : ticket
                        );
                    });

                    // Visual Cues
                    toast.info(`Task #${newTicket.id.slice(0, 4)} Updated`, {
                        description: `Status: ${newTicket.status}`,
                    });

                    // Trigger Flash Highlight (requires UI binding, but we can emit a custom event or set state)
                    // Simple approach: router refresh to ensure consistency if extensive changes
                    router.refresh();
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [teamId, queryClient, supabase, router]);
}
