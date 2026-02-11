'use client'

import { useState } from 'react';
import { addProblemAction } from '@/app/actions/problem'; // Checked path
import { Plus } from 'lucide-react'; // npm install lucide-react

export default function AddProblem() {
  const [url, setUrl] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Modal State
  const [difficulty, setDifficulty] = useState<'EASY' | 'MEDIUM' | 'HARD'>('MEDIUM');
  const [manualName, setManualName] = useState('');

  const handleInitialClick = () => {
    if (!url) return;
    setIsOpen(true);
  };

  const handleFinalSubmit = async () => {
    setLoading(true);
    try {
      await addProblemAction(url, difficulty, manualName);
      setUrl('');
      setManualName('');
      setIsOpen(false);
    } catch (error) {
      console.error("Failed to add problem", error);
      alert("Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* --- 1. Minimal Input Bar --- */}
      <div className="flex gap-3 group">
        <div className="flex-1 relative">
          <input
            type="text"
            placeholder="Paste Codeforces or LeetCode link..."
            className="w-full p-4 bg-transparent border-b border-gray-800 text-white placeholder-gray-600 focus:outline-none focus:border-white transition-colors font-mono text-sm"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleInitialClick()}
          />
        </div>
        
        <button
          onClick={handleInitialClick}
          disabled={!url}
          className="px-4 py-2 bg-white text-black rounded-sm font-medium hover:bg-gray-200 transition disabled:opacity-0 disabled:pointer-events-none"
        >
          <Plus size={20} />
        </button>
      </div>

      {/* --- 2. Minimal Modal (Overlay) --- */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 flex items-start pt-32 justify-center z-50 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-black border border-gray-800 p-8 w-full max-w-md shadow-2xl relative">
            
            <h2 className="text-lg font-light tracking-tight text-white mb-8 border-b border-gray-900 pb-4">
              New Entry
            </h2>
            
            {/* Difficulty Selector */}
            <div className="mb-8">
              <label className="block text-gray-500 text-[10px] font-mono uppercase tracking-widest mb-3">
                Difficulty
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(['EASY', 'MEDIUM', 'HARD'] as const).map((level) => (
                  <button
                    key={level}
                    onClick={() => setDifficulty(level)}
                    className={`py-3 text-xs font-mono border transition-all duration-200 ${
                      difficulty === level 
                        ? 'bg-white border-white text-black font-bold' 
                        : 'bg-transparent border-gray-800 text-gray-500 hover:border-gray-600 hover:text-gray-300'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Name */}
            <div className="mb-8">
              <label className="block text-gray-500 text-[10px] font-mono uppercase tracking-widest mb-3">
                Name Override (Optional)
              </label>
              <input 
                type="text" 
                placeholder="Auto-detecting..."
                className="w-full p-3 bg-gray-900/30 border border-gray-800 text-white text-sm focus:outline-none focus:border-gray-600 transition-colors placeholder-gray-700"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-4 pt-4 border-t border-gray-900">
              <button 
                onClick={() => setIsOpen(false)}
                className="flex-1 py-3 text-xs font-mono text-gray-500 hover:text-white transition-colors"
              >
                CANCEL
              </button>
              <button 
                onClick={handleFinalSubmit}
                disabled={loading}
                className="flex-1 bg-white text-black py-3 text-xs font-mono font-bold hover:bg-gray-200 transition-colors disabled:opacity-50"
              >
                {loading ? 'SYNCING...' : 'CONFIRM'}
              </button>
            </div>
            
          </div>
        </div>
      )}
    </div>
  );
}