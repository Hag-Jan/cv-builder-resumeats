"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useResume } from "@/contexts/ResumeContext";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";

// V2 Components
import { EditorHeader } from "@/components/editor/v2/EditorHeader";
import { EditorLayout } from "@/components/editor/v2/EditorLayout";
import { EditorTabArea } from "@/components/editor/v2/EditorTabArea";
import { ContentAccordion } from "@/components/editor/v2/ContentAccordion";
import { DesignSettingsPanel } from "@/components/editor/v2/DesignSettingsPanel";
import { AddSectionModal } from "@/components/editor/v2/AddSectionModal";
import AutosaveIndicator from "@/components/editor/AutosaveIndicator";

// Existing Form Editors
import { ContactEditor } from "@/components/editor/sections/ContactEditor";
import { ExperienceEditor } from "@/components/editor/sections/ExperienceEditor";
import { EducationEditor } from "@/components/editor/sections/EducationEditor";
import { SkillsEditor } from "@/components/editor/sections/SkillsEditor";
import { ProjectsEditor } from "@/components/editor/sections/ProjectsEditor";
import { Plus, Sparkles, Layout, Palette, ChevronLeft, ChevronRight, FileText, Download, Share2, Eye, EyeOff, Trash2, Settings, History, Save, CheckCircle2, AlertCircle, Info, Languages as LanguagesIcon, Award, Heart, Trophy, BookOpen, Users, UserCheck } from "lucide-react";
import { SummaryEditor } from "@/components/editor/sections/SummaryEditor";
import { LanguagesEditor } from "@/components/editor/sections/LanguagesEditor";
import { CertificatesEditor } from "@/components/editor/sections/CertificatesEditor";
import { InterestsEditor } from "@/components/editor/sections/InterestsEditor";
import { AwardsEditor } from "@/components/editor/sections/AwardsEditor";
import { CoursesEditor } from "@/components/editor/sections/CoursesEditor";
import { OrganisationsEditor } from "@/components/editor/sections/OrganisationsEditor";
import { PublicationsEditor } from "@/components/editor/sections/PublicationsEditor";
import { ReferencesEditor } from "@/components/editor/sections/ReferencesEditor";
import { CustomSectionEditor } from "@/components/editor/sections/CustomSectionEditor";

import { ATSCheckerSidebar } from "@/components/ats/ATSCheckerSidebar";
import ResumePreview from "@/components/ResumePreview";

export default function EditorPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-screen bg-white dark:bg-slate-900">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-green-500 border-t-transparent" />
      </div>
    }>
      <EditorContent />
    </Suspense>
  );
}

function EditorContent() {
  const { resume, loading, updateTemplate, loadResume } = useResume();
  const [isATSSidebarOpen, setIsATSSidebarOpen] = useState(false);
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false);
  const [expandedSectionId, setExpandedSectionId] = useState<string | null>(null);
  const searchParams = useSearchParams();
  const templateParam = searchParams.get("template");
  const loadParam = searchParams.get("load");

  const scrollToSection = (id: string) => {
    setExpandedSectionId(id);
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);
  };

  // Handle template selection from URL — fires exactly once, then strips the param
  const templateAppliedRef = React.useRef(false);
  useEffect(() => {
    if (templateParam && !loading && resume && !templateAppliedRef.current) {
      templateAppliedRef.current = true;
      updateTemplate(templateParam as any);
      // Remove template param from URL so it stops overriding user clicks
      const url = new URL(window.location.href);
      url.searchParams.delete("template");
      window.history.replaceState({}, "", url.toString());
    }
  }, [templateParam, loading, resume]);

  // Handle loading a generated resume example from the generator page.
  useEffect(() => {
    if (!loadParam || loading) return;
    try {
      const raw = sessionStorage.getItem(loadParam);
      if (!raw) return;
      const incoming = JSON.parse(raw);
      if (incoming?.schemaVersion === "2.0" && Array.isArray(incoming.sections)) {
        loadResume(incoming);
        sessionStorage.removeItem(loadParam); // clean up after use
        const url = new URL(window.location.href);
        url.searchParams.delete("load");
        window.history.replaceState({}, "", url.toString());
      }
    } catch (e) {
      console.warn("[Editor] Failed to load generated resume from sessionStorage:", e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadParam, loading]);

  if (loading || !resume) {
    return (
      <div className="flex items-center justify-center h-screen bg-white dark:bg-slate-900">
        <div className="flex flex-col items-center gap-3">
          <div className="animate-spin rounded-full h-10 w-10 border-4 border-green-500 border-t-transparent" />
          <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Hydrating Resume...</p>
        </div>
      </div>
    );
  }

  // Map resume sections to specific editor components and icons
  const renderSectionEditor = (section: any) => {
    if (section.type === "summary") return <SummaryEditor section={section} />;
    switch (section.type) {
      case "contact": return <ContactEditor section={section} />;
      case "experience": return <ExperienceEditor section={section} />;
      case "education": return <EducationEditor section={section} />;
      case "skills": return <SkillsEditor section={section} />;
      case "projects": return <ProjectsEditor section={section} />;
      case "languages": return <LanguagesEditor section={section} />;
      case "certificates": return <CertificatesEditor section={section} />;
      case "interests": return <InterestsEditor section={section} />;
      case "awards": return <AwardsEditor section={section} />;
      case "courses": return <CoursesEditor section={section} />;
      case "organisations": return <OrganisationsEditor section={section} />;
      case "publications": return <PublicationsEditor section={section} />;
      case "references": return <ReferencesEditor section={section} />;
      case "custom": return <CustomSectionEditor section={section} />;
      default: return <div className="p-4 text-center text-gray-400 italic">Unknown section type: {section.type}</div>;
    }
  };

  const getSectionIcon = (type: string) => {
    switch (type) {
      case "contact": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>;
      case "summary": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" /></svg>;
      case "experience": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
      case "education": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path d="M12 14l9-5-9-5-9 5 9 5z" /><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" /></svg>;
      case "skills": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;
      case "languages": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5c1.382 3.307 3.453 6.337 5.922 8.75m-6.703-9.72c2.023 2.15 3.903 4.542 5.513 7.15" /></svg>;
      case "certificates": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138z" /></svg>;
      case "interests": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" /></svg>;
      case "projects": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>;
      case "courses": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>;
      case "awards": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>;
      case "organisations": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
      case "publications": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>;
      case "references": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>;
      case "custom": return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>;
      default: return <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>;
    }
  };

  const getSectionTitle = (section: any) => {
    if (section.type === "contact") return "Personal Details";
    return section.title || section.type.charAt(0).toUpperCase() + section.type.slice(1);
  };

  const contentPanel = (
    <div className="flex flex-col gap-4 pb-20">
      {/* Quick Add Section Buttons */}
      <div className="flex flex-wrap gap-2 mb-4">
        {resume.sections.map(s => (
          <button
            key={s.id}
            onClick={() => scrollToSection(s.id)}
            className="px-3 py-1.5 bg-gray-50 dark:bg-slate-800 hover:bg-green-50 dark:hover:bg-green-900/20 border border-gray-200 dark:border-slate-700 rounded-full text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-green-600 transition-all flex items-center gap-2"
          >
            {getSectionIcon(s.type)}
            {getSectionTitle(s)}
          </button>
        ))}
      </div>

      {resume.sections.map((section: any, index: number) => (
        <div id={section.id} key={section.id}>
          <ContentAccordion
            id={section.id}
            title={getSectionTitle(section)}
            icon={getSectionIcon(section.type)}
            isExpanded={expandedSectionId === section.id || (expandedSectionId === null && index === 0)}
            onToggle={() => setExpandedSectionId(expandedSectionId === section.id ? "" : section.id)}
          >
            <div className="pt-2">
              {renderSectionEditor(section)}
            </div>
          </ContentAccordion>
        </div>
      ))}

      <button
        onClick={() => setIsAddSectionOpen(true)}
        className="w-full py-4 border-2 border-dashed border-gray-200 dark:border-slate-800 rounded-xl text-gray-400 hover:border-green-500 hover:text-green-500 transition-all font-bold flex items-center justify-center gap-2 group"
      >
        <Plus className="group-hover:rotate-90 transition-transform" />
        Add Section
      </button>
    </div>
  );

  const designPanel = (
    <DesignSettingsPanel />
  );

  const aiPanel = (
    <div className="flex flex-col items-center justify-center h-full text-gray-400">
      <svg className="w-12 h-12 mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
      <p>AI Assistant coming soon...</p>
    </div>
  );

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-slate-900 select-none overflow-hidden font-sans text-slate-900 dark:text-slate-100">
      <EditorHeader
        resume={resume}
        onOptimizeClick={() => setIsATSSidebarOpen(true)}
        atsScore={75}
      />

      <EditorLayout
        leftPanel={
          <div className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 flex flex-col min-h-0">
              <EditorTabArea
                contentPanel={contentPanel}
                designPanel={designPanel}
                aiPanel={aiPanel}
              />
            </div>
          </div>
        }
        rightPanel={
          <div className="w-full h-full min-h-full">
            <ResumePreview resume={resume as any} />
          </div>
        }
      />

      {isATSSidebarOpen && (
        <ATSCheckerSidebar
          resume={resume}
          onClose={() => setIsATSSidebarOpen(false)}
        />
      )}

      <AddSectionModal
        isOpen={isAddSectionOpen}
        onClose={() => setIsAddSectionOpen(false)}
      />
    </div>
  );
}
