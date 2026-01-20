import { setup, assertEvent, assign, fromPromise } from 'xstate';
import { createClient } from './supabase/client';

export type TicketContext = {
    ticketId: string;
    role: 'ADMIN' | 'OPS' | 'TEAM' | 'MD' | 'CLIENT';
    price: number | null;
    budget: number | null;
};

export type TicketEvent =
    | { type: 'SUBMIT_REQUEST' }
    | { type: 'GENERATE_INVOICE'; cost: number; budget: number }
    | { type: 'CONFIRM_PAYMENT' }
    | { type: 'ASSIGN_TASK'; teamId: string }
    | { type: 'SUBMIT_FOR_REVIEW' }
    | { type: 'REJECT_WORK' }
    | { type: 'APPROVE_WORK' }
    | { type: 'FINAL_APPROVE' }
    | { type: 'CLOSE_TICKET' };

export const workflowMachine = setup({
    types: {
        context: {} as TicketContext,
        events: {} as TicketEvent,
    },
    guards: {
        isAdmin: ({ context }) => context.role === 'ADMIN',
        isOps: ({ context }) => context.role === 'OPS',
        isTeam: ({ context }) => context.role === 'TEAM',
        isMD: ({ context }) => context.role === 'MD',
        isClient: ({ context }) => context.role === 'CLIENT',
    },
    actions: {
        auditLog: async ({ context, event }) => {
            const supabase = createClient();
            await supabase.from('audit_logs').insert({
                action: event.type,
                table_name: 'tickets',
                row_id: context.ticketId,
                user_id: (await supabase.auth.getUser()).data.user?.id,
                new_value: event // Log the full event payload
            });
        },
    },
}).createMachine({
    id: 'ticketWorkflow',
    initial: 'idle',
    context: ({ input }) => ({
        ticketId: input.ticketId,
        role: input.role,
        price: null,
        budget: null,
    }),
    states: {
        idle: {
            on: {
                SUBMIT_REQUEST: {
                    target: 'submitted',
                    actions: 'auditLog',
                },
            },
        },
        submitted: {
            on: {
                GENERATE_INVOICE: {
                    guard: 'isAdmin',
                    target: 'invoiced',
                    actions: ['auditLog', assign({
                        price: ({ event }) => event.cost,
                        budget: ({ event }) => event.budget
                    })],
                },
            },
        },
        invoiced: {
            on: {
                CONFIRM_PAYMENT: {
                    guard: 'isAdmin', // Admin confirms payment received
                    target: 'paid',
                    actions: 'auditLog',
                },
            },
        },
        paid: {
            on: {
                ASSIGN_TASK: {
                    guard: 'isOps',
                    target: 'processing',
                    actions: 'auditLog'
                }
            }
        },
        processing: {
            on: {
                SUBMIT_FOR_REVIEW: {
                    guard: 'isTeam',
                    target: 'review',
                    actions: 'auditLog'
                }
            }
        },
        review: {
            on: {
                REJECT_WORK: {
                    guard: 'isOps',
                    target: 'processing',
                    actions: 'auditLog'
                },
                APPROVE_WORK: {
                    guard: 'isOps',
                    target: 'final_approval',
                    actions: 'auditLog'
                }
            }
        },
        final_approval: {
            on: {
                FINAL_APPROVE: {
                    guard: 'isMD',
                    target: 'closed',
                    actions: 'auditLog'
                }
            }
        },
        closed: {
            type: 'final'
        }
    },
});
