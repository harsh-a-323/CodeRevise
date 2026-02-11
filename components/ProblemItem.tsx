'use client'

import { useState } from "react";
import { reviewProblemAction, archiveProblemAction } from "@/app/actions/problem"; 
import { Difficulty } from "@/app/generated/prisma/enums";
import { Check, Archive, ExternalLink, X } from "lucide-react"; // Icons

interface ProblemItemProps {
  id: number; name: string; url: string; platform: string; rating: string; interval: number;
}

export default function ProblemItem({ id, name, url, platform, rating, interval }: ProblemItemProps) {
  const [isReviewing, setIsReviewing] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleReview = async (newDifficulty: Difficulty) => {
    setLoading(true);
    await reviewProblemAction(id, newDifficulty);
    setLoading(false);
    setIsReviewing(false);
  };

  const handleArchive = async () => {
    if (!confirm("Archive this problem?")) return;
    setLoading(true);
    await archiveProblemAction(id);
    setLoading(false);
  };

  if (loading) return <div className="py-4 border-b border-gray-900 text-gray-700 text-sm font-mono animate-pulse">Syncing...</div>;

  return (
    <div className="py-4 border-b border-gray-900 group transition-colors hover:border-gray-800">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <span className="text-xs font-mono text-gray-600 uppercase tracking-wider w-16">{platform}</span>
          <h3 className="font-medium text-gray-200">{name}</h3>
        </div>

        <div className="flex items-center gap-3">
          <a href={url} target="_blank" className="text-gray-600 hover:text-white transition-colors"><ExternalLink size={16} /></a>
          
          {!isReviewing && (
             <>
                <button onClick={handleArchive} className="text-gray-600 hover:text-red-400 transition-colors"><Archive size={16} /></button>
                <button onClick={() => setIsReviewing(true)} className="text-gray-400 hover:text-white transition-colors ml-2"><Check size={18} /></button>
             </>
          )}
        </div>
      </div>

      {/* Minimal Review Actions */}
      {isReviewing && (
        <div className="mt-4 flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
          <span className="text-xs font-mono text-gray-500 mr-2">DIFFICULTY:</span>
          
          {/* Monochrome Buttons - Opacity based on weight */}
          <button onClick={() => handleReview('HARD')} className="px-3 py-1 text-xs font-mono border border-gray-700 text-gray-300 hover:bg-white hover:text-black hover:border-white transition-all rounded-sm">
            HARD
          </button>
          <button onClick={() => handleReview('MEDIUM')} className="px-3 py-1 text-xs font-mono border border-gray-700 text-gray-300 hover:bg-gray-800 hover:border-gray-600 transition-all rounded-sm">
            MEDIUM
          </button>
          <button onClick={() => handleReview('EASY')} className="px-3 py-1 text-xs font-mono border border-gray-700 text-gray-300 hover:bg-gray-800 hover:border-gray-600 transition-all rounded-sm">
            EASY
          </button>

          <button onClick={() => setIsReviewing(false)} className="ml-auto text-gray-600 hover:text-white">
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}