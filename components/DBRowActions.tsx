'use client'

import { useState } from "react";
import { FileText, Save, X, Trash2 } from "lucide-react";
import { updateNotesAction, deleteProblemAction } from "@/app/actions/problem";

interface DBRowActionsProps {
    id: number;
    initialNotes: string | null;
}

export default function DBRowActions({ id, initialNotes }: DBRowActionsProps) {
    const [isNotesOpen, setIsNotesOpen] = useState(false);
    const [notes, setNotes] = useState(initialNotes || "");
    const [loading, setLoading] = useState(false);

    const handleSaveNotes = async () => {
        setLoading(true);
        await updateNotesAction(id, notes);
        setLoading(false);
        setIsNotesOpen(false);
    };

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to completely delete this problem?")) return;
        setLoading(true);
        await deleteProblemAction(id);
        setLoading(false);
    };

    return (
        <>
            <div className="flex items-center gap-3">
                <button
                    onClick={() => setIsNotesOpen(true)}
                    className="text-gray-500 hover:text-white transition-colors"
                    title="View/Edit Notes"
                >
                    <FileText size={16} />
                </button>
                <button
                    onClick={handleDelete}
                    className="text-gray-600 hover:text-red-500 transition-colors"
                    title="Delete Problem"
                >
                    {loading ? <span className="text-[10px] font-mono animate-pulse">...</span> : <Trash2 size={16} />}
                </button>
            </div>

            {isNotesOpen && (
                <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm animate-in fade-in">
                    <div className="bg-black border border-gray-800 p-6 w-full max-w-lg shadow-2xl relative">
                        <div className="flex justify-between items-center mb-4 border-b border-gray-900 pb-3">
                            <h3 className="text-sm font-mono text-gray-400">PROBLEM NOTES</h3>
                            <button onClick={() => setIsNotesOpen(false)} className="text-gray-500 hover:text-white">
                                <X size={16} />
                            </button>
                        </div>

                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Jot down hints, logic, or edge cases here..."
                            className="w-full h-48 bg-gray-900/30 text-sm text-gray-300 font-mono p-4 focus:outline-none focus:bg-gray-900/50 border border-gray-900 focus:border-gray-700 transition-colors resize-none placeholder-gray-700"
                        />

                        <div className="flex justify-end mt-4">
                            <button
                                onClick={handleSaveNotes}
                                disabled={loading}
                                className="px-4 py-2 text-xs font-mono bg-white text-black hover:bg-gray-200 transition-colors flex items-center gap-2 disabled:opacity-50 font-bold"
                            >
                                <Save size={14} /> {loading ? 'SAVING...' : 'SAVE NOTES'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
