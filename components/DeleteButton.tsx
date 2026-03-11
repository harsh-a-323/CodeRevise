'use client'

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { deleteProblemAction } from "@/app/actions/problem";

export default function DeleteButton({ id }: { id: number }) {
    const [loading, setLoading] = useState(false);

    const handleDelete = async () => {
        if (!confirm("Are you sure you want to completely delete this problem?")) return;
        setLoading(true);
        await deleteProblemAction(id);
        setLoading(false);
    };

    if (loading) return <span className="text-[10px] text-gray-600 font-mono animate-pulse">DELETING...</span>;

    return (
        <button
            onClick={handleDelete}
            className="text-gray-600 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
            title="Delete Problem"
        >
            <Trash2 size={14} />
        </button>
    );
}
