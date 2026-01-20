"use client";

import { Camera, MapPin, UploadCloud } from "lucide-react";
import { useState } from "react";

export default function TeamPage() {
    const [tasks] = useState([
        { id: "TKT-005", title: "Lekki Refinery - Install insulation", location: "Zone B, Unit 4" },
    ]);

    return (
        <div className="max-w-md mx-auto space-y-4 pb-20">
            <h1 className="text-2xl font-bold">My Tasks</h1>

            {tasks.map(task => (
                <div key={task.id} className="bg-card border rounded-2xl p-5 shadow-sm space-y-4">
                    <div className="flex justify-between items-start">
                        <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-2 py-1 rounded">IN PROGRESS</span>
                        <span className="font-mono text-xs text-muted-foreground">{task.id}</span>
                    </div>

                    <h2 className="text-xl font-bold leading-tight">{task.title}</h2>

                    <div className="flex items-center gap-2 text-muted-foreground bg-muted/50 p-3 rounded-lg">
                        <MapPin className="w-5 h-5 text-blue-500" />
                        <span className="text-sm font-medium">{task.location}</span>
                    </div>

                    <div className="border-t pt-4 grid grid-cols-2 gap-3">
                        <button className="flex flex-col items-center justify-center gap-2 py-4 border rounded-xl hover:bg-muted active:bg-muted-foreground/10 transition">
                            <Camera className="w-6 h-6 text-gray-700" />
                            <span className="text-xs font-bold">Take Photo</span>
                        </button>
                        <button className="flex flex-col items-center justify-center gap-2 py-4 border rounded-xl hover:bg-muted active:bg-muted-foreground/10 transition">
                            <UploadCloud className="w-6 h-6 text-gray-700" />
                            <span className="text-xs font-bold">Upload Doc</span>
                        </button>
                    </div>

                    <button className="w-full bg-black text-white font-bold py-4 rounded-xl text-lg hover:scale-[1.02] transition-transform shadow-lg">
                        Submit for Review
                    </button>
                </div>
            ))}

            <div className="text-center text-xs text-muted-foreground p-4">
                Offline Mode Active 🟢
            </div>
        </div>
    );
}
