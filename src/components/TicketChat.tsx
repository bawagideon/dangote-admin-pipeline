"use client";

import { createClient } from "@/lib/supabase/client";
import { useEffect, useState, useRef } from "react";
import { Send, User } from "lucide-react";

type Message = {
    id: string;
    user_id: string;
    message: string;
    created_at: string;
    user_role?: string; // Opt
};

export function TicketChat({ ticketId, userRole }: { ticketId: string, userRole: string }) {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isTyping, setIsTyping] = useState(false);
    const supabase = createClient();
    const bottomRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        // 1. Load History
        // const fetchHistory = async () => ... (omitted for prototype)

        // 2. Realtime Subscription
        const channel = supabase.channel(`ticket-chat-${ticketId}`)
            .on('broadcast', { event: 'message' }, ({ payload }) => {
                setMessages(prev => [...prev, payload]);
                bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
            })
            .on('presence', { event: 'sync' }, () => {
                // Handle who is online
            })
            .on('broadcast', { event: 'typing' }, ({ payload }) => {
                if (payload.user !== 'me') setIsTyping(true);
                setTimeout(() => setIsTyping(false), 3000);
            })
            .subscribe(async (status) => {
                if (status === 'SUBSCRIBED') {
                    // await channel.track({ online_at: new Date().toISOString() });
                }
            });

        return () => {
            supabase.removeChannel(channel);
        };
    }, [ticketId]);

    const sendMessage = async () => {
        if (!input.trim()) return;

        const newMessage = {
            id: crypto.randomUUID(),
            user_id: 'me', // Sync with real auth in prod
            user_role: userRole,
            message: input,
            created_at: new Date().toISOString()
        };

        // Optimistic UI
        setMessages(prev => [...prev, newMessage]);
        setInput("");
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });

        // Send Broadcast
        await supabase.channel(`ticket-chat-${ticketId}`).send({
            type: 'broadcast',
            event: 'message',
            payload: newMessage
        });
    };

    return (
        <div className="flex flex-col h-[400px] border rounded-xl bg-background shadow-sm">
            <div className="p-4 border-b bg-muted/30 flex justify-between items-center">
                <h3 className="font-bold">War Room Chat</h3>
                <span className="text-xs text-muted-foreground bg-green-100 text-green-800 px-2 py-0.5 rounded-full">Live</span>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                    <div key={msg.id} className={`flex gap-3 ${msg.user_id === 'me' ? 'flex-row-reverse' : ''}`}>
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                            <User className="w-4 h-4" />
                        </div>
                        <div className={`max-w-[80%] p-3 rounded-lg text-sm ${msg.user_id === 'me' ? 'bg-blue-600 text-white' : 'bg-muted'}`}>
                            {msg.user_role && <div className="text-[10px] font-bold opacity-70 mb-1">{msg.user_role}</div>}
                            {msg.message}
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="text-xs text-muted-foreground animate-pulse pl-12">
                        Someone is typing...
                    </div>
                )}
                <div ref={bottomRef} />
            </div>

            <div className="p-3 border-t flex gap-2">
                <input
                    value={input}
                    onChange={(e) => {
                        setInput(e.target.value);
                        supabase.channel(`ticket-chat-${ticketId}`).send({ type: 'broadcast', event: 'typing', payload: { user: 'me' } });
                    }}
                    onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                    placeholder="Type @OpsManager to alert..."
                    className="flex-1 bg-muted/50 border-0 rounded-md px-3 text-sm focus:ring-1 focus:ring-blue-500 outline-none"
                />
                <button onClick={sendMessage} className="p-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <Send className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
