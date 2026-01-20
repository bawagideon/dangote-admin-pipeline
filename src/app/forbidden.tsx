import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function Forbidden() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-center p-4">
            <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full border border-red-100">
                <div className="flex justify-center mb-6">
                    <div className="p-3 bg-red-100 rounded-full">
                        <ShieldAlert className="w-12 h-12 text-red-600" />
                    </div>
                </div>

                <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Restricted</h1>
                <p className="text-gray-600 mb-8">
                    You do not have the required clearance level to access this secure facility area.
                </p>

                <div className="space-y-3">
                    <Link
                        href="/login"
                        className="block w-full py-3 px-4 bg-gray-900 text-white rounded-lg font-medium hover:bg-gray-800 transition-colors"
                    >
                        Return to Safety (Login)
                    </Link>
                    <button
                        onClick={() => window.history.back()}
                        className="block w-full py-3 px-4 bg-white text-gray-700 border border-gray-200 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                    >
                        Go Back
                    </button>
                </div>

                <div className="mt-8 pt-6 border-t border-gray-100">
                    <p className="text-xs text-gray-400 font-mono">
                        SECURITY EVENT LOGGED: UNAUTHORIZED_ACCESS_ATTEMPT
                        <br />
                        ID: {Math.random().toString(36).substring(7).toUpperCase()}
                    </p>
                </div>
            </div>
        </div>
    );
}
