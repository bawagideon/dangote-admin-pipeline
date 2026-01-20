"use client";

import { useWorkflow } from "@/hooks/useWorkflow";
import { useState } from "react";
import { MapPin, Clock, AlertTriangle } from "lucide-react";

// Mock Data
const MOCK_TASKS = [
    { id: "TKT-004", client_name: "Obajana Plant", status: "paid", sla_hours: 48, location: "Obajana, Kogi" },
    { id: "TKT-005", client_name: "Lekki Refinery", status: "processing", sla_hours: 1, location: "Lekki Free Zone" },
    { id: "TKT-006", client_name: "Apapa Port", status: "review", sla_hours: 12, location: "Apapa, Lagos" },
];

export default function OpsPage() {
    const [tasks, setTasks] = useState(MOCK_TASKS);

    const getSLAColor = (hours: number) => {
        if (hours < 2) return "bg-red-100 text-red-800 border-red-200 animate-pulse";
        if (hours < 24) return "bg-yellow-100 text-yellow-800 border-yellow-200";
        return "bg-green-100 text-green-800 border-green-200";
    };

    return (
        <div className="space-y-6 h-full flex flex-col">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Control Tower</h1>
                    <p className="text-muted-foreground">Real-time Operations Monitoring</p>
                </div>
                <div className="flex gap-2">
                    <button className="border px-3 py-1 rounded bg-background flex items-center gap-2 text-sm">
                        <MapPin className="w-4 h-4" /> Verify My GPS
                    </button>
                </div>
            </div>

            {/* Kanban Board */}
            <div className="flex-1 overflow-x-auto">
                <div className="flex gap-4 min-w-[800px] h-full">
                    {/* Column: To Assign */}
                    <div className="flex-1 bg-muted/20 rounded-xl p-4 flex flex-col gap-3 border">
                        <h2 className="font-semibold flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500" />
                            Ready for Assignment (Paid)
                        </h2>
                        {tasks.filter(t => t.status === 'paid').map(task => (
                            <div key={task.id} className="bg-card p-4 rounded-lg border shadow-sm cursor-grab active:cursor-grabbing hover:shadow-md transition">
                                <div className="flex justify-between mb-2">
                                    <span className="font-mono text-xs text-muted-foreground">{task.id}</span>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getSLAColor(task.sla_hours)}`}>
                                        {task.sla_hours}h LEFT
                                    </span>
                                </div>
                                <h3 className="font-bold">{task.client_name}</h3>
                                <div className="mt-2 text-sm text-muted-foreground flex items-center gap-1">
                                    <MapPin className="w-3 h-3" /> {task.location}
                                </div>
                                <button className="mt-3 w-full bg-black text-white text-xs py-2 rounded">Assign Team</button>
                            </div>
                        ))}
                    </div>

                    {/* Column: In Progress */}
                    <div className="flex-1 bg-muted/20 rounded-xl p-4 flex flex-col gap-3 border">
                        <h2 className="font-semibold flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-yellow-500" />
                            In Progress
                        </h2>
                        {tasks.filter(t => t.status === 'processing').map(task => (
                            <div key={task.id} className="bg-card p-4 rounded-lg border shadow-sm">
                                <div className="flex justify-between mb-2">
                                    <span className="font-mono text-xs text-muted-foreground">{task.id}</span>
                                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getSLAColor(task.sla_hours)}`}>
                                        {task.sla_hours}h LEFT
                                    </span>
                                </div>
                                <h3 className="font-bold">{task.client_name}</h3>
                                <div className="mt-2 flex -space-x-2">
                                    <div className="w-6 h-6 rounded-full bg-gray-300 border-2 border-white" />
                                    <div className="w-6 h-6 rounded-full bg-gray-400 border-2 border-white" />
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Column: Review */}
                    <div className="flex-1 bg-muted/20 rounded-xl p-4 flex flex-col gap-3 border">
                        <h2 className="font-semibold flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-purple-500" />
                            Review
                        </h2>
                        {tasks.filter(t => t.status === 'review').map(task => (
                            <div key={task.id} className="bg-card p-4 rounded-lg border shadow-sm">
                                <div className="flex justify-between mb-2">
                                    <span className="font-mono text-xs text-muted-foreground">{task.id}</span>
                                </div>
                                <h3 className="font-bold">{task.client_name}</h3>
                                <div className="flex gap-2 mt-3">
                                    <button className="flex-1 bg-green-600 text-white text-xs py-2 rounded">Approve</button>
                                    <button className="flex-1 bg-red-100 text-red-700 text-xs py-2 rounded">Reject</button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
