"use client";

import React, { useState } from "react";
import { Sparkles, Loader2, AlertCircle, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import { useResume } from "@/contexts/ResumeContext";
import { extractResumeText } from "@/lib/ats/ats-analyzer";
import type { ResumeV2 } from "@/types/resume-schema-v2";

interface JobMatchResult {
    matchScore: number;
    matchedKeywords: string[];
    missingKeywords: string[];
    partialMatches: string[];
    topSuggestions: { issue: string; fix: string }[];
    summaryFeedback: string;
}

function ScoreBadge({ score }: { score: number }) {
    const color =
        score >= 90 ? "text-green-600 bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800" :
            score >= 75 ? "text-yellow-600 bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800" :
                score >= 50 ? "text-orange-600 bg-orange-50 border-orange-200 dark:bg-orange-900/20 dark:border-orange-800" :
                    "text-red-600 bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800";

    const dashArray = `${score}, 100`;

    return (
        <div className={`flex flex-col items-center gap-1 p-5 border rounded-2xl ${color}`}>
            <div className="relative w-20 h-20">
                <svg viewBox="0 0 36 36" className="transform -rotate-90 w-20 h-20">
                    <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeOpacity="0.15"
                        strokeWidth="3.5"
                    />
                    <path
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeDasharray={dashArray}
                        strokeLinecap="round"
                    />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-black">{score}</span>
                </div>
            </div>
            <span className="text-xs font-bold uppercase tracking-widest">Match Score</span>
        </div>
    );
}

export function JobMatchPanel() {
    const { resume } = useResume();
    const [jobDescription, setJobDescription] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "error" | "done">("idle");
    const [errorMessage, setErrorMessage] = useState("");
    const [result, setResult] = useState<JobMatchResult | null>(null);
    const [showAllMatched, setShowAllMatched] = useState(false);
    const [showAllMissing, setShowAllMissing] = useState(false);

    const handleAnalyze = async () => {
        if (!resume || !jobDescription.trim()) return;
        setStatus("loading");
        setErrorMessage("");
        setResult(null);

        try {
            const resumeText = extractResumeText(resume as ResumeV2);
            const res = await fetch("/api/job-match", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ resumeText, jobDescription }),
            });

            const data = await res.json();
            if (!res.ok || data.error) throw new Error(data.error || "Analysis failed");
            setResult(data);
            setStatus("done");
        } catch (err: any) {
            setStatus("error");
            setErrorMessage(err.message || "Failed to analyze. Please try again.");
        }
    };

    const MAX_DISPLAY = 12;

    return (
        <div className="space-y-4">
            {/* Header */}
            <div>
                <h3 className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-green-500" />
                    Job Description Matcher
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                    Paste a job posting to see how well your resume matches
                </p>
            </div>

            {/* Textarea */}
            <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job description here..."
                rows={7}
                className="w-full border border-gray-200 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-700 dark:text-slate-300 bg-gray-50 dark:bg-slate-800 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
            />

            {/* Analyze button */}
            <button
                onClick={handleAnalyze}
                disabled={status === "loading" || !jobDescription.trim()}
                className="w-full py-2.5 bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
            >
                {status === "loading" ? (
                    <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Analyzing...
                    </>
                ) : (
                    <>
                        <Sparkles className="w-4 h-4" />
                        Analyze Match
                    </>
                )}
            </button>

            {/* Error */}
            {status === "error" && (
                <div className="flex items-start gap-2 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                    <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                    <p className="text-xs text-red-600 dark:text-red-400">{errorMessage}</p>
                </div>
            )}

            {/* Results */}
            {result && status === "done" && (
                <div className="space-y-4 pt-2">
                    {/* Score badge */}
                    <ScoreBadge score={result.matchScore} />

                    {/* Keywords grid */}
                    <div className="grid grid-cols-1 gap-3">
                        {/* Matched */}
                        <div className="p-3 bg-green-50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-xl">
                            <p className="text-xs font-bold text-green-700 dark:text-green-400 mb-2 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                You Have ({result.matchedKeywords.length})
                            </p>
                            <div className="flex flex-wrap gap-1">
                                {(showAllMatched ? result.matchedKeywords : result.matchedKeywords.slice(0, MAX_DISPLAY)).map(kw => (
                                    <span key={kw} className="px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300 text-xs rounded-full font-medium">{kw}</span>
                                ))}
                                {result.matchedKeywords.length > MAX_DISPLAY && (
                                    <button onClick={() => setShowAllMatched(!showAllMatched)} className="text-xs text-green-600 dark:text-green-400 flex items-center gap-0.5">
                                        {showAllMatched ? <><ChevronUp className="w-3 h-3" /> Less</> : <><ChevronDown className="w-3 h-3" /> +{result.matchedKeywords.length - MAX_DISPLAY} more</>}
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Missing */}
                        <div className="p-3 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-800 rounded-xl">
                            <p className="text-xs font-bold text-red-700 dark:text-red-400 mb-2 flex items-center gap-1">
                                <AlertCircle className="w-3.5 h-3.5" />
                                Missing ({result.missingKeywords.length})
                            </p>
                            <div className="flex flex-wrap gap-1">
                                {(showAllMissing ? result.missingKeywords : result.missingKeywords.slice(0, MAX_DISPLAY)).map(kw => (
                                    <span key={kw} className="px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300 text-xs rounded-full font-medium">{kw}</span>
                                ))}
                                {result.missingKeywords.length > MAX_DISPLAY && (
                                    <button onClick={() => setShowAllMissing(!showAllMissing)} className="text-xs text-red-600 dark:text-red-400 flex items-center gap-0.5">
                                        {showAllMissing ? <><ChevronUp className="w-3 h-3" /> Less</> : <><ChevronDown className="w-3 h-3" /> +{result.missingKeywords.length - MAX_DISPLAY} more</>}
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Partial */}
                        {result.partialMatches.length > 0 && (
                            <div className="p-3 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-200 dark:border-yellow-800 rounded-xl">
                                <p className="text-xs font-bold text-yellow-700 dark:text-yellow-400 mb-2">
                                    ~ Partial ({result.partialMatches.length})
                                </p>
                                <div className="flex flex-wrap gap-1">
                                    {result.partialMatches.map(kw => (
                                        <span key={kw} className="px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300 text-xs rounded-full font-medium">{kw}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Suggestions */}
                    {result.topSuggestions.length > 0 && (
                        <div>
                            <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2 uppercase tracking-wider">Top Suggestions</p>
                            <ol className="space-y-2">
                                {result.topSuggestions.map((s, i) => (
                                    <li key={i} className="p-3 bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl">
                                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">{i + 1}. {s.issue}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">{s.fix}</p>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    )}

                    {/* Summary feedback */}
                    {result.summaryFeedback && (
                        <div className="p-3 bg-blue-50 dark:bg-blue-900/10 border border-blue-200 dark:border-blue-800 rounded-xl">
                            <p className="text-xs font-bold text-blue-700 dark:text-blue-400 mb-1">Summary</p>
                            <p className="text-xs text-blue-600 dark:text-blue-300 leading-relaxed">{result.summaryFeedback}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
