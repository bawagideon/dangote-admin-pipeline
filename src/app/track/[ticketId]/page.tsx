"use client";

import { CheckCircle, Circle, Clock, Truck, FileText as File } from "lucide-react";
import { useState } from "react";

// Mock Data for Prototype
const MOCK_TICKET = {
    id: "TKT-001",
    client_name: "Dangote Cement Ibeshe",
    status: "processing", // idle, submitted, invoiced, paid, processing, review, final_approval, closed
    eta: "2 Days"
};

const STEPS = [
    { id: 'submitted', label: 'Order Received', icon: File },
    { id: 'invoiced', label: 'Payment Advice', icon: CheckCircle },
    { id: 'paid', label: 'Payment Confirmed', icon: CheckCircle },
    { id: 'processing', label: 'In Production', icon: Clock },
    { id: 'review', label: 'Quality Check', icon: CheckCircle },
    { id: 'closed', label: 'Delivered', icon: Truck },
];

export default function trackerPage({ params }: { params: { ticketId: string } }) {
    const [ticket] = useState(MOCK_TICKET);

    const currentStepIndex = STEPS.findIndex(s => s.id === ticket.status);

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <div className="max-w-2xl w-full bg-white rounded-2xl shadow-xl overflow-hidden">
                {/* Header */}
                <div className="bg-blue-900 text-white p-8 text-center">
                    <h1 className="text-2xl font-bold mb-2">Order Tracker</h1>
                    <p className="opacity-80">Reference: {ticket.id}</p>
                </div>

                {/* Status Bar */}
                <div className="p-8">
                    <div className="flex justify-between relative">
                        {/* Progress Line */}
                        <div className="absolute top-5 left-0 w-full h-1 bg-gray-200 -z-0"></div>
                        <div
                            className="absolute top-5 left-0 h-1 bg-green-500 -z-0 transition-all duration-1000"
                            style={{ width: `${(currentStepIndex / (STEPS.length - 1)) * 100}%` }}
                        ></div>

                        {STEPS.map((step, index) => {
                            const isCompleted = index <= currentStepIndex;
                            const isCurrent = index === currentStepIndex;

                            return (
                                <div key={step.id} className="flex flex-col items-center z-10 bg-white px-2">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 transition-all ${isCompleted
                                        ? "bg-green-500 border-green-500 text-white"
                                        : "bg-white border-gray-200 text-gray-300"
                                        }`}>
                                        <CheckCircle className="w-5 h-5" />
                                    </div>
                                    <div className={`mt-2 text-xs font-bold ${isCurrent ? 'text-black' : 'text-gray-400'}`}>
                                        {step.label}
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Details */}
                <div className="px-8 pb-8 space-y-4">
                    <div className="bg-blue-50 p-4 rounded-xl flex justify-between items-center">
                        <div>
                            <div className="text-xs text-blue-600 font-bold uppercase">Estimated Completion</div>
                            <div className="text-lg font-bold text-blue-900">{ticket.eta}</div>
                        </div>
                    </div>

                    <div className="text-center">
                        <button className="text-blue-600 font-medium hover:underline text-sm">
                            Download Invoice / Receipt
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
