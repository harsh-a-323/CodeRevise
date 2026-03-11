'use client'

import { useState } from "react";
import { reviewProblemAction, archiveProblemAction, updateNotesAction } from "@/app/actions/problem";
import { Difficulty } from "@/app/generated/prisma/enums";
import { Check, Archive, ExternalLink, X, FileText, Save } from "lucide-react"; // Icons

interface ProblemItemProps {
  id: number; name: string; url: string; platform: string; rating: string; interval: number;
  notes?: string | null;
  nextReviewDate?: Date;
  todayStart?: Date;
}

export default function ProblemItem({ id, name, url, platform, rating, interval, notes, nextReviewDate, todayStart }: ProblemItemProps) {
  const [isReviewing, setIsReviewing] = useState(false);
  const [isNotesOpen, setIsNotesOpen] = useState(false);
  const [currentNotes, setCurrentNotes] = useState(notes || "");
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

  const handleSaveNotes = async () => {
    setLoading(true);
    await updateNotesAction(id, currentNotes);
    setLoading(false);
    setIsNotesOpen(false);
  };

  if (loading) return <div className="py-4 border-b border-gray-900 text-gray-700 text-sm font-mono animate-pulse">Syncing...</div>;

  const isPastDue = nextReviewDate && todayStart && nextReviewDate < todayStart;

  return (
    <div className="py-4 border-b border-gray-900 group transition-colors hover:border-gray-800">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <span className="text-xs font-mono text-gray-600 uppercase tracking-wider w-16 flex-shrink-0">{platform}</span>
          <div className="flex flex-col min-w-0">
            <h3 className="font-medium text-gray-200 truncate pr-4">
              {name}
            </h3>
            {(isPastDue || (notes && !isNotesOpen)) && (
              <div className="flex items-center mt-1 gap-3">
                {isPastDue && (
                  <span className="text-[10px] text-red-500 font-mono bg-red-500/10 px-2 py-0.5 rounded w-fit">
                    DUE {new Date(nextReviewDate).toLocaleDateString()}
                  </span>
                )}
                {notes && !isNotesOpen && !isPastDue && (
                  <span className="text-[10px] text-gray-500 font-mono flex-shrink-0">
                    [ HAS NOTES ]
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 flex-shrink-0">
          <a href={url} target="_blank" className="text-gray-600 hover:text-white transition-colors"><ExternalLink size={16} /></a>

          {!isReviewing && (
            <>
              <button onClick={() => setIsNotesOpen(!isNotesOpen)} className={`transition-colors ${isNotesOpen ? 'text-white' : 'text-gray-600 hover:text-white'}`}><FileText size={16} /></button>
              <button onClick={handleArchive} className="text-gray-600 hover:text-red-400 transition-colors"><Archive size={16} /></button>
              <button onClick={() => setIsReviewing(true)} className="text-gray-400 hover:text-white transition-colors ml-2"><Check size={18} /></button>
            </>
          )}
        </div>
      </div>

      {/* Editable Notes Section */}
      {isNotesOpen && (
        <div className="mt-4 bg-gray-900/40 p-3 flex flex-col gap-3 animate-in fade-in slide-in-from-top-1">
          <textarea
            value={currentNotes}
            onChange={(e) => setCurrentNotes(e.target.value)}
            placeholder="Add your notes here..."
            className="w-full bg-transparent text-sm text-gray-300 font-mono focus:outline-none min-h-[60px] resize-y placeholder-gray-600"
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => setIsNotesOpen(false)} className="px-3 py-1 text-xs font-mono text-gray-500 hover:text-white transition-colors">CANCEL</button>
            <button onClick={handleSaveNotes} className="px-3 py-1 text-xs font-mono bg-white text-black hover:bg-gray-200 transition-colors flex items-center gap-1">
              <Save size={12} /> SAVE
            </button>
          </div>
        </div>
      )}

      {/* Minimal Review Actions */}
      {isReviewing && !isNotesOpen && (
        <div className="mt-4 flex items-center gap-2 animate-in fade-in slide-in-from-top-1">
          <span className="text-xs font-mono text-gray-500 mr-2">DIFFICULTY:</span>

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