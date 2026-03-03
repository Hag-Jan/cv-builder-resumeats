"use client";

import { useResume } from "@/contexts/ResumeContext";
import type { OrganisationsSectionV2 } from "@/types/resume-schema-v2";
import { v4 as uuidv4 } from "uuid";
import { Plus, Trash2, Users } from "lucide-react";
import { SafeLocalDebouncedInput } from "@/components/ui/SafeLocalDebouncedInput";
import { MonthYearPicker } from "../inputs/MonthYearPicker";
import dynamic from "next/dynamic";

const LexicalRichText = dynamic(() => import("../LexicalRichText").then((mod) => mod.LexicalRichText), {
    ssr: false,
    loading: () => <div className="h-[100px] border rounded bg-gray-50 flex items-center justify-center text-gray-400">Loading editor...</div>
});

export function OrganisationsEditor({ section }: { section: OrganisationsSectionV2 }) {
    const { updateSection } = useResume();

    const handleAddItem = () => {
        const newItem = {
            id: uuidv4(),
            name: "",
            role: "",
            startDate: "",
            endDate: "",
            description: "",
        };
        updateSection(section.id, (prev) => {
            const casted = prev as OrganisationsSectionV2;
            return {
                ...casted,
                items: [...(casted.items || []), newItem],
            };
        });
    };

    const updateItem = (itemId: string, updates: any) => {
        updateSection(section.id, (prev) => {
            const casted = prev as OrganisationsSectionV2;
            const newItems = casted.items.map((it) =>
                it.id === itemId ? { ...it, ...updates } : it
            );
            return { ...casted, items: newItems };
        });
    };

    const removeItem = (itemId: string) => {
        updateSection(section.id, (prev) => {
            const casted = prev as OrganisationsSectionV2;
            const newItems = casted.items.filter((it) => it.id !== itemId);
            return { ...casted, items: newItems };
        });
    };

    return (
        <div className="space-y-6">
            {(section.items || []).map((item) => (
                <div key={item.id} className="border border-gray-200 dark:border-slate-800 rounded-lg p-4 bg-white dark:bg-slate-900 shadow-sm space-y-4">
                    <div className="flex justify-between items-center bg-gray-50 dark:bg-slate-800 -m-4 mb-0 px-4 py-2 rounded-t-lg border-b border-gray-100 dark:border-slate-800">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-tight">Organisation Details</span>
                        <button onClick={() => removeItem(item.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                            <Trash2 size={16} />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Organisation Name</label>
                            <SafeLocalDebouncedInput
                                value={item.name}
                                onChange={(val) => updateItem(item.id, { name: val })}
                                placeholder="Red Cross"
                                label="name"
                            />
                        </div>
                        <div className="space-y-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Role</label>
                            <SafeLocalDebouncedInput
                                value={item.role}
                                onChange={(val) => updateItem(item.id, { role: val })}
                                placeholder="Volunteer"
                                label="role"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <MonthYearPicker
                                label="Start Date"
                                value={item.startDate || ""}
                                onChange={(val) => updateItem(item.id, { startDate: val })}
                            />
                            <MonthYearPicker
                                label="End Date"
                                value={item.endDate || ""}
                                showPresent
                                onChange={(val) => updateItem(item.id, { endDate: val })}
                            />
                        </div>
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Description</label>
                        <LexicalRichText
                            initialValue={item.description ? [item.description] : []}
                            onChange={(val) => updateItem(item.id, { description: val[0] || "" })}
                            placeholder="Describe your involvement..."
                        />
                    </div>
                </div>
            ))}

            <button
                onClick={handleAddItem}
                className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-lg text-gray-500 hover:border-green-500 hover:text-green-500 transition-all font-semibold"
            >
                <Plus size={18} />
                Add Organisation
            </button>
        </div>
    );
}
