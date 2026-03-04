"use client";

import React, { useState, useEffect } from "react";
import { X, Share2, Copy, Check, Eye, ExternalLink, Mail, Loader2, Globe, Lock } from "lucide-react";
import { useResume } from "@/contexts/ResumeContext";
import dynamic from "next/dynamic";

const QRCode = dynamic(() => import("qrcode.react").then(m => ({ default: m.QRCodeSVG })), { ssr: false });

interface ShareModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function ShareModal({ isOpen, onClose }: ShareModalProps) {
    const { resume, togglePublic, saveResume } = useResume();
    const [copied, setCopied] = useState(false);
    const [isSaving, setIsSaving] = useState(false);

    if (!isOpen || !resume) return null;

    const isPublic = (resume as any).isPublic ?? false;
    const shareSlug = (resume as any).shareSlug ?? "";
    const viewCount = (resume as any).viewCount ?? 0;
    const shareUrl = `${typeof window !== "undefined" ? window.location.origin : "https://resumeats.com"}/r/${shareSlug}`;

    const handleToggle = async () => {
        setIsSaving(true);
        await togglePublic(!isPublic);
        setIsSaving(false);
    };

    const handleCopy = async () => {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent("Check out my resume!")}&url=${encodeURIComponent(shareUrl)}`;
    const emailUrl = `mailto:?subject=${encodeURIComponent("My Resume")}&body=${encodeURIComponent(`Check out my resume: ${shareUrl}`)}`;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
            <div className="relative bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-md border border-gray-200 dark:border-slate-700 overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-100 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                            <Share2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Share Your Resume</h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-5">
                    {/* Toggle */}
                    <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-800 rounded-xl">
                        <div className="flex items-center gap-3">
                            {isPublic ? (
                                <Globe className="w-5 h-5 text-green-500" />
                            ) : (
                                <Lock className="w-5 h-5 text-gray-400" />
                            )}
                            <div>
                                <p className="font-semibold text-slate-800 dark:text-slate-200 text-sm">
                                    {isPublic ? "Public" : "Private"}
                                </p>
                                <p className="text-xs text-gray-400">
                                    {isPublic ? "Anyone with the link can view" : "Only you can see this resume"}
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleToggle}
                            disabled={isSaving}
                            className={`relative w-12 h-6 rounded-full transition-colors duration-200 focus:outline-none ${isPublic ? "bg-green-500" : "bg-gray-300 dark:bg-slate-600"
                                }`}
                        >
                            {isSaving ? (
                                <Loader2 className="absolute inset-0 m-auto w-4 h-4 text-white animate-spin" />
                            ) : (
                                <span
                                    className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${isPublic ? "translate-x-6" : "translate-x-0"
                                        }`}
                                />
                            )}
                        </button>
                    </div>

                    {isPublic ? (
                        <>
                            {/* URL Field */}
                            <div>
                                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2 block">
                                    Shareable Link
                                </label>
                                <div className="flex items-center gap-2">
                                    <div className="flex-1 px-3 py-2 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg text-sm text-slate-600 dark:text-slate-300 truncate font-mono">
                                        {shareUrl}
                                    </div>
                                    <button
                                        onClick={handleCopy}
                                        className="p-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition-colors shrink-0"
                                        title="Copy link"
                                    >
                                        {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            {/* View count */}
                            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                <Eye className="w-4 h-4" />
                                <span>Viewed <strong className="text-slate-700 dark:text-slate-300">{viewCount}</strong> times</span>
                            </div>

                            {/* QR Code */}
                            {shareSlug && (
                                <div className="flex flex-col items-center gap-2 p-4 bg-gray-50 dark:bg-slate-800 rounded-xl">
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">QR Code</p>
                                    <div className="bg-white p-3 rounded-lg shadow-sm">
                                        <QRCode value={shareUrl} size={128} />
                                    </div>
                                </div>
                            )}

                            {/* Social share */}
                            <div>
                                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">
                                    Share on
                                </p>
                                <div className="flex gap-2">
                                    <a
                                        href={linkedInUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-[#0077B5] hover:bg-[#006398] text-white rounded-lg text-xs font-bold transition-colors"
                                    >
                                        <ExternalLink className="w-3.5 h-3.5" />
                                        LinkedIn
                                    </a>
                                    <a
                                        href={twitterUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-black hover:bg-gray-800 text-white rounded-lg text-xs font-bold transition-colors"
                                    >
                                        <ExternalLink className="w-3.5 h-3.5" />
                                        X / Twitter
                                    </a>
                                    <a
                                        href={emailUrl}
                                        className="flex-1 flex items-center justify-center gap-2 py-2 px-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg text-xs font-bold transition-colors"
                                    >
                                        <Mail className="w-3.5 h-3.5" />
                                        Email
                                    </a>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="text-center py-6">
                            <Lock className="w-12 h-12 text-gray-300 dark:text-slate-600 mx-auto mb-3" />
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Enable public sharing to get a shareable link
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
