'use client'

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Menu, User, Database, LogOut } from 'lucide-react';

export default function TopNav() {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <div className="relative z-50 flex justify-end items-center" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 text-gray-500 hover:text-white transition-colors"
            >
                <Menu size={24} />
            </button>

            {isOpen && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-black border border-gray-900 shadow-2xl animate-in fade-in slide-in-from-top-2">
                    <div className="py-2 flex flex-col">
                        <button className="flex items-center gap-3 px-4 py-3 text-sm font-mono text-gray-400 hover:text-white hover:bg-gray-900/50 transition-colors w-full text-left">
                            <User size={14} /> Profile
                        </button>
                        <Link
                            href="/db"
                            onClick={() => setIsOpen(false)}
                            className="flex items-center gap-3 px-4 py-3 text-sm font-mono text-gray-400 hover:text-white hover:bg-gray-900/50 transition-colors"
                        >
                            <Database size={14} /> All Problems
                        </Link>
                        <div className="h-px w-full bg-gray-900 my-1"></div>
                        <button className="flex items-center gap-3 px-4 py-3 text-sm font-mono text-red-500/80 hover:text-red-400 hover:bg-red-500/10 transition-colors w-full text-left">
                            <LogOut size={14} /> Sign Out
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
