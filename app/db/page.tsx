import prisma from "@/lib/db";
import Link from "next/link";
import { ExternalLink, ArrowLeft } from "lucide-react";
import DBRowActions from "@/components/DBRowActions";

export default async function DBPage() {
    const problems = await prisma.problem.findMany({
        orderBy: { createdAt: 'desc' }
    });

    return (
        <main className="min-h-screen bg-black text-white p-8 md:p-24 font-sans">
            <div className="max-w-7xl mx-auto">

                <div className="flex items-center justify-between mb-16">
                    <div className="flex items-center gap-6">
                        <Link href="/" className="text-gray-500 hover:text-white transition-colors">
                            <ArrowLeft size={20} />
                        </Link>
                        <h1 className="text-2xl font-light tracking-tight text-white">Problem Database</h1>
                    </div>
                    <span className="text-sm font-mono text-gray-500">{problems.length} ENTRIES</span>
                </div>

                <div className="overflow-x-auto border border-gray-900 rounded-sm">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b border-gray-900 text-xs font-mono text-gray-600 bg-gray-900/30">
                                <th className="p-4 font-normal">PLATFORM</th>
                                <th className="p-4 font-normal">NAME</th>
                                <th className="p-4 font-normal">RATING</th>
                                <th className="p-4 font-normal">REVIEWS</th>
                                <th className="p-4 font-normal">NEXT DUE</th>
                                <th className="p-4 font-normal">NOTES & ACTIONS</th>
                                <th className="p-4 font-normal text-right">LINK</th>
                            </tr>
                        </thead>
                        <tbody className="text-sm">
                            {problems.map((p) => (
                                <tr key={p.id} className={`border-b border-gray-900 transition-colors hover:bg-gray-900/20 ${p.isArchived ? 'opacity-50' : ''}`}>
                                    <td className="p-4 text-xs font-mono text-gray-500 tracking-wider">
                                        {p.platform}
                                    </td>
                                    <td className="p-4 text-gray-300 font-medium">
                                        {p.name}
                                        {p.isArchived && <span className="ml-2 text-[10px] font-mono bg-gray-800 text-gray-400 px-1.5 py-0.5 rounded">ARCHIVED</span>}
                                    </td>
                                    <td className="p-4 text-xs font-mono text-gray-400">{p.personalRating}</td>
                                    <td className="p-4 text-xs font-mono text-gray-500">{p.reviewCount}</td>
                                    <td className="p-4 text-xs font-mono text-gray-500">
                                        {new Date(p.nextReviewDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </td>
                                    <td className="p-4">
                                        <DBRowActions id={p.id} initialNotes={p.notes} />
                                    </td>
                                    <td className="p-4 text-right">
                                        <a href={p.url} target="_blank" className="inline-block text-gray-600 hover:text-white transition-colors">
                                            <ExternalLink size={16} />
                                        </a>
                                    </td>
                                </tr>
                            ))}
                            {problems.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="p-8 text-center text-sm font-mono text-gray-600">
                                        No problems found in the database.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

            </div>
        </main>
    );
}
