"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCcw } from "lucide-react";

export default function ErrorBoundary({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    useEffect(() => {
        // Log exception to Sentry or Supabase
        console.error(error);
    }, [error]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 text-center space-y-4">
                <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                    <AlertTriangle className="w-8 h-8 text-red-600" />
                </div>

                <h2 className="text-xl font-bold text-gray-900">System Malfunction</h2>
                <p className="text-sm text-gray-500">
                    The application encountered a critical error.
                    <br />Error Code: <span className="font-mono text-xs bg-gray-100 px-1 rounded">{error.digest || 'UNKNOWN_ERR'}</span>
                </p>

                <div className="bg-red-50 text-red-800 text-xs p-3 rounded text-left overflow-auto max-h-32 font-mono">
                    {error.message}
                </div>

                <button
                    onClick={reset}
                    className="w-full bg-black text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 hover:bg-gray-800 transition"
                >
                    <RefreshCcw className="w-4 h-4" /> Restart System
                </button>
            </div>
        </div>
    );
}
