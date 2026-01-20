"use client";

import { AlertTriangle, TrendingDown, CheckCircle } from "lucide-react";

export default function MDPage() {
    return (
        <div className="space-y-8 bg-zinc-950 min-h-screen text-white p-6 -m-4 md:-m-8">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-light tracking-tight">Executive Cockpit</h1>
                    <p className="text-zinc-500">Dangote Industries Ltd.</p>
                </div>
                <div className="text-right">
                    <div className="text-4xl font-bold">₦245.5M</div>
                    <div className="text-sm text-green-500 flex justify-end items-center gap-1">
                        <TrendingDown className="w-4 h-4" /> +12% vs Last Month
                    </div>
                </div>
            </div>

            {/* Risk Banners */}
            <div className="bg-red-900/20 border border-red-900/50 p-4 rounded-lg flex items-center gap-4">
                <div className="bg-red-500/10 p-2 rounded-full">
                    <AlertTriangle className="w-6 h-6 text-red-500" />
                </div>
                <div className="flex-1">
                    <h3 className="font-bold text-red-400">High Risk Approval Pending</h3>
                    <p className="text-sm text-zinc-400">Request #TKT-009 exceeds budget by 15% (₦45M Variance).</p>
                </div>
                <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded text-sm font-bold">
                    Review
                </button>
            </div>

            {/* Approval Queue */}
            <div>
                <h2 className="text-xl font-light mb-4 text-zinc-400">Pending Approvals ({'>'} ₦10M)</h2>
                <div className="space-y-3">
                    {[1, 2].map((i) => (
                        <div key={i} className="bg-zinc-900 border border-zinc-800 p-5 rounded-xl flex justify-between items-center">
                            <div>
                                <div className="font-bold text-lg">C.C.E.C.C Construction</div>
                                <div className="text-zinc-500 text-sm">Logistics Haulage • ₦12,500,000</div>
                            </div>
                            <button className="bg-white text-black px-6 py-2 rounded-full font-bold hover:bg-gray-200 transition flex items-center gap-2">
                                <CheckCircle className="w-4 h-4" /> Approve
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
