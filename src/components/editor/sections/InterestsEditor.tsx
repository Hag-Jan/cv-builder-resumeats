"use client";

import { useResume } from "@/contexts/ResumeContext";
import { sanitizeIntermediate } from "@/lib/utils/date-formatter";
import type { InterestsSectionV2 } from "@/types/resume-schema-v2";
import dynamic from "next/dynamic";
import { Zap } from "lucide-react";

const LexicalRichText = dynamic(() => import("../LexicalRichText").then((mod) => mod.LexicalRichText), {
    ssr: false,
    loading: () => <div className="h-[100px] border rounded bg-gray-50 flex items-center justify-center text-gray-400">Loading editor...</div>
});

export function InterestsEditor({ section }: { section: InterestsSectionV2 }) {
    const { updateSection } = useResume();

    const handleChange = (items: string[]) => {
        updateSection(section.id, (prev) => {
            const casted = prev as InterestsSectionV2;
            return {
                ...casted,
                items: items.map(sanitizeIntermediate).filter(Boolean),
            };
        });
    };

    return (
        <div className="space-y-4">
            <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-lg p-4 shadow-sm">
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-tight mb-2">Interests (One per line)</label>
                <LexicalRichText
                    initialValue={section.items || []}
                    onChange={handleChange}
                    placeholder="Hiking&#10;Photography&#10;Open Source"
                />
            </div>
            <div className="flex items-center gap-2 text-xs text-gray-400 italic">
                <Zap size={14} className="text-green-500" />
                <span>Interests help show your personality to recruiters.</span>
            </div>
        </div>
    );
}
