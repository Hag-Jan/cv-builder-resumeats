// "use client";

import React from "react";
import { getTemplate } from "@/lib/pdf/templateEngine";
import { ResumeV2 as Resume } from "@/types/resume-schema-v2";

interface LiveMiniPreviewProps {
    templateId: Resume["templateId"];
    resumeData?: Resume | null;
}

import { softwareEngineerExample as softwareEngineer } from "@/data/examples/software-engineer-example";
import { productManagerExample as productManager } from "@/data/examples/product-manager-example";
import { marketingSpecialistExample as marketingSpecialist } from "@/data/examples/marketing-specialist-example";
import { dataScientistExample as dataScientist } from "@/data/examples/data-scientist-example";
import { projectManagerExample as projectManager } from "@/data/examples/project-manager-example";
import { uxDesignerExample as uxDesigner } from "@/data/examples/ux-designer-example";

// ─────────────────────────────────────────────────────────
// Lookup: returns the right persona for the given templateId.
// ─────────────────────────────────────────────────────────
export function getPersonaForTemplate(templateId: string) {
    const map: Record<string, any> = {
        "classic": softwareEngineer,
        "modern": softwareEngineer,
        "tech-clean": softwareEngineer,
        "minimal-pro": softwareEngineer,
        "resumify-modern": dataScientist,
        "executive-classic": projectManager,
        "brijr-minimal": productManager,
        "universal-formal": projectManager,
        "resumave-clean": dataScientist,
        "business-two-column": dataScientist,
        "minimal": marketingSpecialist,
        "minimalist": marketingSpecialist,
        "adiian-simple": marketingSpecialist,
        "executive": projectManager,
        "chronicle-timeline": projectManager,
        "nova-single": projectManager,
        "creative": uxDesigner,
        "prism-sidebar": uxDesigner,
        "sidebar-pro": uxDesigner,
        "sidebar_pro": uxDesigner,
        "business-modern": softwareEngineer,
        "business-classic": projectManager,
        "business-minimal": productManager,
    };
    return map[templateId] || softwareEngineer;
}

export const LiveMiniPreview = ({ templateId, resumeData }: LiveMiniPreviewProps) => {
    const persona = getPersonaForTemplate(templateId as string);
    const dataToRender: Resume = resumeData || { ...persona, templateId };
    const template = getTemplate(templateId) || getTemplate("classic");

    if (!template) {
        return (
            <div className="w-full h-full bg-gray-100 flex items-center justify-center text-gray-400 text-xs">
                Preview Not Available
            </div>
        );
    }

    const { HtmlComponent } = template;

    const pageFormat = resumeData?.design?.pageFormat || "A4";
    const pageWidth = pageFormat === "Letter" ? "816.5px" : "794px"; // 8.5in vs 210mm at 96dpi

    return (
        <div className="live-mini-root w-full h-full relative overflow-hidden bg-white">
            <div
                style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: pageWidth,
                    height: "1123px",
                    transformOrigin: "top left",
                    transform: "scale(0.466)",
                    pointerEvents: "none",
                    overflow: "hidden",
                    backgroundColor: "#fff",
                }}
            >
                <HtmlComponent resume={dataToRender} />
            </div>

            <style>{`
                @media (min-width: 1280px) {
                    .live-mini-root > div { transform: scale(0.466) !important; }
                }
                @media (max-width: 1280px) {
                    .live-mini-root > div { transform: scale(0.44) !important; }
                }
                @media (max-width: 1024px) {
                    .live-mini-root > div { transform: scale(0.43) !important; }
                }
                @media (max-width: 768px) {
                    .live-mini-root > div { transform: scale(0.40) !important; }
                }
                @media (max-width: 640px) {
                    .live-mini-root > div { transform: scale(0.46) !important; }
                }
            `}</style>
        </div>
    );
};