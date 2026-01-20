"use client";

import { useState } from "react";
import { UserPlus, Clock, ShieldAlert, Calendar } from "lucide-react";
import { toast } from "sonner";

export default function OpsSettingsPage() {
    const [delegating, setDelegating] = useState(false);

    const handleDelegate = () => {
        toast.success("Authority Delegated", {
            description: "Ops functions transferred to 'Assistant Manager' for 48 hours."
        });
        setDelegating(true);
    };

    const handleAddContractor = () => {
        toast.success("Contractor Access Granted", {
            description: "Temporary credential generated. Expires in 7 days."
        });
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Team Governance</h1>
                <p className="text-muted-foreground">Manage Access, Delegations, and Contractors.</p>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Delegation Console */}
                <div className="bg-card border rounded-xl p-6 shadow-sm space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-purple-100 p-2 rounded-lg">
                            <ShieldAlert className="w-6 h-6 text-purple-700" />
                        </div>
                        <div>
                            <h2 className="font-bold text-lg">Authority Delegation</h2>
                            <p className="text-sm text-muted-foreground">Transfer your approval rights temporarily.</p>
                        </div>
                    </div>

                    <div className="bg-muted/50 p-4 rounded-lg border border-dashed">
                        {delegating ? (
                            <div className="text-center space-y-2">
                                <div className="text-green-600 font-bold flex items-center justify-center gap-2">
                                    <Clock className="w-4 h-4" /> Active until Friday
                                </div>
                                <p className="text-sm">Delegated to: <span className="font-medium">J. Okon (Asst. Ops)</span></p>
                                <button onClick={() => setDelegating(false)} className="text-xs text-red-500 underline">Revoke Now</button>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                <select className="w-full text-sm rounded-md border p-2">
                                    <option>Select Deputy...</option>
                                    <option>J. Okon (Asst. Ops)</option>
                                    <option>S. Ibrahim (Senior Log)</option>
                                </select>
                                <div className="flex gap-2">
                                    <select className="w-1/2 text-sm rounded-md border p-2">
                                        <option>24 Hours</option>
                                        <option>48 Hours</option>
                                        <option>1 Week</option>
                                    </select>
                                    <button onClick={handleDelegate} className="w-1/2 bg-purple-600 hover:bg-purple-700 text-white text-sm font-bold rounded-md">
                                        Delegate
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Contractor Management */}
                <div className="bg-card border rounded-xl p-6 shadow-sm space-y-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-orange-100 p-2 rounded-lg">
                            <UserPlus className="w-6 h-6 text-orange-700" />
                        </div>
                        <div>
                            <h2 className="font-bold text-lg">Add Contractor</h2>
                            <p className="text-sm text-muted-foreground">Time-bombed access for temp staff.</p>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <input type="email" placeholder="Contractor Email" className="w-full text-sm rounded-md border p-2" />
                        <input type="text" placeholder="Project / Role" className="w-full text-sm rounded-md border p-2" />

                        <div className="flex items-center gap-2 text-xs text-orange-600 bg-orange-50 p-2 rounded">
                            <Clock className="w-3 h-3" />
                            <span>Auto-Revoke enabled: Access removes in 7 days.</span>
                        </div>

                        <button onClick={handleAddContractor} className="w-full bg-black text-white py-2 rounded-md text-sm font-bold hover:bg-gray-800">
                            Generate Temporary Pass
                        </button>
                    </div>
                </div>
            </div>

            {/* Existing Team List */}
            <div className="bg-card border rounded-xl overflow-hidden">
                <div className="bg-muted/30 p-4 border-b">
                    <h3 className="font-bold">Active Squad Members</h3>
                </div>
                <div className="p-0">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center justify-between p-4 border-b last:border-0 hover:bg-muted/20">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-gray-200 rounded-full" />
                                <div>
                                    <p className="text-sm font-medium">Team Member {i}</p>
                                    <p className="text-xs text-muted-foreground">Field Engineer • Zone A</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">Active</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
