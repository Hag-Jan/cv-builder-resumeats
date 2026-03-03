"use client";

import { useResume } from "@/contexts/ResumeContext";
import type { LanguagesSectionV2 } from "@/types/resume-schema-v2";
import { v4 as uuidv4 } from "uuid";
import { Plus, Trash2, Languages as LanguagesIcon } from "lucide-react";
import { SafeLocalDebouncedInput } from "@/components/ui/SafeLocalDebouncedInput";

export function LanguagesEditor({ section }: { section: LanguagesSectionV2 }) {
    const { updateSection } = useResume();

    const handleAddItem = () => {
        const newItem = {
            id: uuidv4(),
            language: "",
            proficiency: "",
        };
        updateSection(section.id, (prev) => {
            const casted = prev as LanguagesSectionV2;
            return {
                ...casted,
                items: [...(casted.items || []), newItem],
            };
        });
    };

    const updateItem = (itemId: string, updates: any) => {
        updateSection(section.id, (prev) => {
            const casted = prev as LanguagesSectionV2;
            const newItems = casted.items.map((it) =>
                it.id === itemId ? { ...it, ...updates } : it
            );
            return { ...casted, items: newItems };
        });
    };

    const removeItem = (itemId: string) => {
        updateSection(section.id, (prev) => {
            const casted = prev as LanguagesSectionV2;
            const newItems = casted.items.filter((it) => it.id !== itemId);
            return { ...casted, items: newItems };
        });
    };

    return (
        <div className="space-y-4">
            {(section.items || []).map((item) => (
                <div key={item.id} className="flex gap-4 items-end border border-gray-100 dark:border-slate-800 p-4 rounded-lg bg-gray-50/30 dark:bg-slate-900/30">
                    <div className="flex-1 space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Language</label>
                        <SafeLocalDebouncedInput
                            value={item.language}
                            onChange={(val) => updateItem(item.id, { language: val })}
                            placeholder="English"
                            label="language"
                        />
                    </div>
                    <div className="flex-1 space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Proficiency</label>
                        <SafeLocalDebouncedInput
                            value={item.proficiency}
                            onChange={(val) => updateItem(item.id, { proficiency: val })}
                            placeholder="Native / Professional"
                            label="proficiency"
                        />
                    </div>
                    <button onClick={() => removeItem(item.id)} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 size={18} />
                    </button>
                </div>
            ))}

            <button
                onClick={handleAddItem}
                className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-lg text-gray-500 hover:border-green-500 hover:text-green-500 transition-all font-semibold"
            >
                <Plus size={18} />
                Add Language
            </button>
        </div>
    );
}
