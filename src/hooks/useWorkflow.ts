import { useMachine } from '@xstate/react';
import { workflowMachine } from '@/lib/workflowMachine';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';

export function useWorkflow(ticketId: string, initialRole: 'ADMIN' | 'OPS' | 'TEAM' | 'MD' | 'CLIENT' = 'CLIENT') {
    const [currentRole, setCurrentRole] = useState(initialRole);

    // In a real app, fetch role from session here if not passed prop
    // const supabase = createClient();

    const [state, send] = useMachine(workflowMachine, {
        input: {
            ticketId,
            role: currentRole,
        }
    });

    // Sync state with Database (Realtime subscription would go here)
    useEffect(() => {
        // const channel = supabase.channel(...)
    }, [ticketId]);

    return {
        state: state.value,
        send,
        context: state.context,
        can: (event: string) => state.can({ type: event } as any)
    };
}
