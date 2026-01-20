"use client";

import { ResponsiveDataView } from "@/components/layouts/ResponsiveDataView";
import { useState } from "react";

// Mock Data for Prototype
const MOCK_TICKETS = [
    { id: "TKT-001", client_name: "Dangote Cement Ibeshe", service_type: "Logistics Haulage", cost: 5000000, budget: 6500000, status: "submitted", updated_at: "2024-05-20" },
    { id: "TKT-002", client_name: "Kano State Govt", service_type: "Civil Construction", cost: 12000000, budget: 15000000, status: "invoiced", updated_at: "2024-05-21" },
    { id: "TKT-003", client_name: "Lagos State Task Force", service_type: "Emergency Repairs", cost: 2500000, budget: 3000000, status: "processing", updated_at: "2024-05-22" },
];

export default function AdminPage() {
    const [tickets] = useState(MOCK_TICKETS);


    const columns = [
        { header: "Client", accessorKey: "client_name" as const },
        { header: "Service", accessorKey: "service_type" as const },
        {
            header: "Cost (₦)",
            accessorKey: "cost" as const,
            cell: (row: any) => <span className="font-mono">{row.cost.toLocaleString('en-NG', { style: 'currency', currency: 'NGN' })}</span>
        },
        {
            header: "Status",
            accessorKey: "status" as const,
            cell: (row: any) => <span className="uppercase text-xs font-bold px-2 py-1 bg-gray-100 rounded">{row.status}</span>
        },
    ];

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold tracking-tight">The Vault</h1>
                <button className="bg-black text-white px-4 py-2 rounded-md hover:bg-gray-800 transition">
                    + New Entry
                </button>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
                <div className="p-6 border rounded-lg bg-card shadow-sm">
                    <div className="text-sm font-medium text-muted-foreground">Total Revenue</div>
                    <div className="text-2xl font-bold text-green-600">₦245.5M</div>
                </div>
                <div className="p-6 border rounded-lg bg-card shadow-sm">
                    <div className="text-sm font-medium text-muted-foreground">Active Tickets</div>
                    <div className="text-2xl font-bold">12</div>
                </div>
                <div className="p-6 border rounded-lg bg-card shadow-sm">
                    <div className="text-sm font-medium text-muted-foreground">Pending Invoices</div>
                    <div className="text-2xl font-bold text-yellow-600">4</div>
                </div>
            </div>

            {/* Audit Replay (Time Travel) */}
            <div className="bg-card border rounded-lg p-6 shadow-sm space-y-4">
                <h2 className="font-bold text-lg flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                    Audit Replay (Forensic Engine)
                </h2>
                <div className="space-y-6">
                    <div className="flex justify-between text-xs text-muted-foreground uppercase tracking-widest">
                        <span>Steps: 1 (Creation)</span>
                        <span>Current State: {tickets[0].status}</span>
                    </div>
                    <input
                        type="range"
                        min="1"
                        max="8"
                        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
                    />
                    <div className="flex justify-between text-xs text-gray-500 font-mono">
                        <span>00:00:00 (Start)</span>
                        <span>24:00:00 (Today)</span>
                    </div>
                </div>
            </div>

            <ResponsiveDataView
                data={tickets}
                columns={columns}
                titleAccessor="client_name"
                statusAccessor="status"
                dateAccessor="updated_at"
            />
        </div>
    );
}
