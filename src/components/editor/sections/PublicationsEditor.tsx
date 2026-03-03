"use client";

import { useResume } from "@/contexts/ResumeContext";
import type { PublicationsSectionV2 } from "@/types/resume-schema-v2";
import { v4 as uuidv4 } from "uuid";
import { Plus, Trash2, FileText } from "lucide-react";
import { SafeLocalDebouncedInput } from "@/components/ui/SafeLocalDebouncedInput";
import { MonthYearPicker } from "../inputs/MonthYearPicker";
import dynamic from "next/dynamic";

const LexicalRichText = dynamic(() => import("../LexicalRichText").then((mod) => mod.LexicalRichText), {
    ssr: false,
    loading: () => <div className="h-[100px] border rounded bg-gray-50 flex items-center justify-center text-gray-400">Loading editor...</div>
});

export function PublicationsEditor({ section }: { section: PublicationsSectionV2 }) {
    const { updateSection } = useResume();

    const handleAddItem = () => {
        const newItem = {
            id: uuidv4(),
            title: "",
            publisher: "",
            date: "",
            url: "",
            description: "",
        };
        updateSection(section.id, (prev) => {
            const casted = prev as PublicationsSectionV2;
            return {
                ...casted,
                items: [...(casted.items || []), newItem],
            };
        });
    };

    const updateItem = (itemId: string, updates: any) => {
        updateSection(section.id, (prev) => {
            const casted = prev as PublicationsSectionV2;
            const newItems = casted.items.map((it) =>
                it.id === itemId ? { ...it, ...updates } : it
            );
            return { ...casted, items: newItems };
        });
    };

    const removeItem = (itemId: string) => {
        updateSection(section.id, (prev) => {
            const casted = prev as PublicationsSectionV2;
            const newItems = casted.items.filter((it) => it.id !== itemId);
            return { ...casted, items: newItems };
        });
    };

    return (
        <div className="space-y-6">
            {(section.items || []).map((item) => (
                <div key={item.id} className="border border-gray-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-slate-900 shadow-sm space-y-4">
                    <div className="flex justify-between items-center bg-gray-50 dark:bg-slate-800 -m-4 mb-0 px-4 py-2 rounded-t-lg border-b border-gray-100 dark:border-slate-800">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-tight">Publication Details</span>
                        <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                            <Trash2 size={16} />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Title</label>
                            <SafeLocalDebouncedInput
                                value={item.title}
                                onChange={(val) => updateItem(item.id, { title: val })}
                                placeholder="Machine Learning in 2024"
                                label="title"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Publisher</label>
                            <SafeLocalDebouncedInput
                                value={item.publisher}
                                onChange={(val) => updateItem(item.id, { publisher: val })}
                                placeholder="Nature / Medium"
                                label="publisher"
                            />
                        </div>
                        <div className="space-y-1">
                            <MonthYearPicker
                                label="Date"
                                value={item.date || ""}
                                onChange={(val) => updateItem(item.id, { date: val })}
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">URL</label>
                            <SafeLocalDebouncedInput
                                value={item.url || ""}
                                onChange={(val) => updateItem(item.id, { url: val })}
                                placeholder="https://..."
                                label="url"
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description</label>
                        <LexicalRichText
                            initialValue={item.description ? [item.description] : []}
                            onChange={(val) => updateItem(item.id, { description: val[0] || "" })}
                            placeholder="Briefly describe the publication..."
                        />
                    </div>
                </div>
            ))}

            <button
                onClick={handleAddItem}
                className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-lg text-gray-500 hover:border-green-500 hover:text-green-500 transition-all font-semibold"
            >
                <Plus size={18} />
                Add Publication
            </button>
        </div>
    );
}
