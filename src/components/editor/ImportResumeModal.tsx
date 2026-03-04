'use client';

import { useState } from 'react';
import { X, Upload, FileText, Loader2, CheckCircle, AlertTriangle } from 'lucide-react';
import {
    extractPDFText,
    extractDOCXText,
    parseResumeTextToSections
} from '@/lib/parsePDFClient';
import { useResume } from '@/contexts/ResumeContext';
import toast from 'react-hot-toast';

interface Props {
    isOpen: boolean;
    onClose: () => void;
}

interface ParsedPreview {
    sections: ReturnType<typeof parseResumeTextToSections>;
    stats: {
        name: string;
        email: string;
        experienceCount: number;
        educationCount: number;
        skillCategories: number;
        hasSummary: boolean;
    };
}

export default function ImportResumeModal({ isOpen, onClose }: Props) {
    const { updateSections } = useResume();
    const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('upload');
    const [file, setFile] = useState<File | null>(null);
    const [pastedText, setPastedText] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingMsg, setLoadingMsg] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [preview, setPreview] = useState<ParsedPreview | null>(null);

    if (!isOpen) return null;

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (f) {
            setFile(f);
            setError(null);
            setPreview(null);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const f = e.dataTransfer.files[0];
        if (f) {
            setFile(f);
            setError(null);
            setPreview(null);
        }
    };

    const handleParse = async () => {
        setLoading(true);
        setError(null);
        setPreview(null);

        try {
            let text = '';

            if (activeTab === 'paste') {
                text = pastedText;
                if (text.trim().length < 30) {
                    throw new Error('Please paste your resume text first.');
                }
            } else if (file) {
                const isPDF = file.name.endsWith('.pdf') ||
                    file.type === 'application/pdf';
                const isDOCX = file.name.endsWith('.docx');

                if (isPDF) {
                    setLoadingMsg('Reading PDF...');
                    try {
                        text = await extractPDFText(file);
                    } catch {
                        throw new Error(
                            'This PDF uses compressed text that cannot be read directly in the browser.\n\n' +
                            'Please switch to the "Paste Text" tab:\n' +
                            '1. Open your PDF in Preview or Adobe\n' +
                            '2. Select All (Cmd+A) → Copy (Cmd+C)\n' +
                            '3. Come back and paste it here'
                        );
                    }
                } else if (isDOCX) {
                    setLoadingMsg('Reading Word document...');
                    text = await extractDOCXText(file);
                } else {
                    throw new Error('Please upload a PDF or DOCX file.');
                }
            } else {
                throw new Error('Please select a file or paste your resume text.');
            }

            if (text.trim().length < 50) {
                throw new Error(
                    'Could not read enough text from this file.\n\n' +
                    'Please switch to the "Paste Text" tab:\n' +
                    '1. Open your PDF in Preview or Adobe\n' +
                    '2. Select All (Cmd+A) then Copy (Cmd+C)\n' +
                    '3. Paste it in the text box here'
                );
            }

            setLoadingMsg('Extracting resume sections...');
            const sections = parseResumeTextToSections(text);

            // Validate quality — we need at least something meaningful
            const contact = sections.find((s: any) => s.type === 'contact');
            const expSection = sections.find((s: any) => s.type === 'experience');
            const eduSection = sections.find((s: any) => s.type === 'education');
            const skillsSection = sections.find((s: any) => s.type === 'skills');
            const summary = sections.find((s: any) => s.type === 'summary');

            const expCount = expSection?.items?.length || 0;
            const eduCount = eduSection?.items?.length || 0;
            const skillCats = skillsSection?.categories?.length || 0;

            const hasUsefulContent = contact?.name || contact?.email || expCount > 0 || eduCount > 0 || skillCats > 0;

            if (!hasUsefulContent) {
                throw new Error(
                    'No resume data could be extracted from this PDF.\n\n' +
                    'This usually means the PDF contains scanned images or compressed text.\n\n' +
                    'Please use the "Paste Text" tab instead:\n' +
                    '1. Open your PDF\n' +
                    '2. Select All (Cmd+A) → Copy (Cmd+C)\n' +
                    '3. Paste it here'
                );
            }

            // Show preview before committing
            setPreview({
                sections,
                stats: {
                    name: contact?.name || '',
                    email: contact?.email || '',
                    experienceCount: expCount,
                    educationCount: eduCount,
                    skillCategories: skillCats,
                    hasSummary: !!summary,
                }
            });

            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            setError(err.message || 'Something went wrong. Please try again.');
        } finally {
            setLoading(false);
            setLoadingMsg('');
        }
    };

    const handleConfirmImport = () => {
        if (!preview) return;
        updateSections(preview.sections);
        toast.success('✅ Resume imported! Review and fill in any missing details.', { duration: 6000 });
        onClose();
    };

    const handleReset = () => {
        setPreview(null);
        setError(null);
    };

    return (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
            <div className="bg-[#0F1117] border border-white/10 rounded-2xl w-full max-w-lg">

                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <Upload className="w-5 h-5 text-green-400" />
                        <h2 className="text-white font-semibold text-lg">
                            Import Your Resume
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-white/40 hover:text-white transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="p-6 space-y-4">

                    {/* Preview State */}
                    {preview ? (
                        <div className="space-y-4">
                            <div className="flex items-center gap-2 text-green-400 font-medium">
                                <CheckCircle className="w-5 h-5" />
                                <span>Resume parsed successfully</span>
                            </div>

                            <div className="bg-white/5 rounded-xl p-4 space-y-2">
                                {preview.stats.name && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-white/50">Name</span>
                                        <span className="text-white font-medium">{preview.stats.name}</span>
                                    </div>
                                )}
                                {preview.stats.email && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-white/50">Email</span>
                                        <span className="text-white font-medium">{preview.stats.email}</span>
                                    </div>
                                )}
                                {preview.stats.hasSummary && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-white/50">Summary</span>
                                        <span className="text-green-400 font-medium">✓ Found</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-sm">
                                    <span className="text-white/50">Experience</span>
                                    <span className={preview.stats.experienceCount > 0 ? 'text-green-400 font-medium' : 'text-white/30'}>
                                        {preview.stats.experienceCount > 0 ? `${preview.stats.experienceCount} job(s) found` : 'None detected'}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-white/50">Education</span>
                                    <span className={preview.stats.educationCount > 0 ? 'text-green-400 font-medium' : 'text-white/30'}>
                                        {preview.stats.educationCount > 0 ? `${preview.stats.educationCount} entry(s) found` : 'None detected'}
                                    </span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-white/50">Skills</span>
                                    <span className={preview.stats.skillCategories > 0 ? 'text-green-400 font-medium' : 'text-white/30'}>
                                        {preview.stats.skillCategories > 0 ? `${preview.stats.skillCategories} category(s)` : 'None detected'}
                                    </span>
                                </div>
                            </div>

                            <p className="text-white/40 text-xs">
                                Missing sections? You can fill them in after importing.
                            </p>

                            <div className="flex gap-3">
                                <button
                                    onClick={handleReset}
                                    className="flex-1 py-3 px-4 border border-white/10 rounded-xl text-white/60 hover:text-white hover:border-white/30 transition-colors"
                                >
                                    Go Back
                                </button>
                                <button
                                    onClick={handleConfirmImport}
                                    className="flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-xl transition-colors flex items-center justify-center gap-2"
                                >
                                    <CheckCircle className="w-4 h-4" />
                                    Apply to Resume
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            {/* Tabs */}
                            <div className="flex gap-1 bg-white/5 rounded-lg p-1">
                                {(['upload', 'paste'] as const).map(tab => (
                                    <button
                                        key={tab}
                                        onClick={() => { setActiveTab(tab); setError(null); }}
                                        className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${activeTab === tab
                                            ? 'bg-green-500 text-white'
                                            : 'text-white/50 hover:text-white'
                                            }`}
                                    >
                                        {tab === 'upload' ? 'Upload File' : 'Paste Text'}
                                    </button>
                                ))}
                            </div>

                            {/* Upload Tab */}
                            {activeTab === 'upload' && (
                                <div
                                    onDrop={handleDrop}
                                    onDragOver={e => e.preventDefault()}
                                    className="border-2 border-dashed border-green-500/30 rounded-xl p-8 text-center cursor-pointer hover:border-green-500/60 transition-colors"
                                    onClick={() => document.getElementById('resume-file-input')?.click()}
                                >
                                    <input
                                        id="resume-file-input"
                                        type="file"
                                        accept=".pdf,.docx"
                                        className="hidden"
                                        onChange={handleFileChange}
                                    />
                                    {file ? (
                                        <div className="space-y-2">
                                            <FileText className="w-10 h-10 text-green-400 mx-auto" />
                                            <p className="text-white font-medium">{file.name}</p>
                                            <p className="text-white/40 text-sm">
                                                {(file.size / 1024).toFixed(1)} KB · Click to change
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            <Upload className="w-10 h-10 text-white/20 mx-auto" />
                                            <p className="text-white/60">
                                                Drop your resume here or click to browse
                                            </p>
                                            <p className="text-white/30 text-sm">PDF or DOCX</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Paste Tab */}
                            {activeTab === 'paste' && (
                                <div className="space-y-2">
                                    <textarea
                                        value={pastedText}
                                        onChange={e => setPastedText(e.target.value)}
                                        placeholder="Open your PDF, select all text (Cmd+A or Ctrl+A), copy (Cmd+C) and paste here..."
                                        className="w-full h-48 bg-white/5 border border-white/10 rounded-xl p-4 text-white/80 text-sm placeholder:text-white/20 resize-none focus:outline-none focus:border-green-500/50"
                                    />
                                    <p className="text-white/30 text-xs">
                                        💡 Tip: Works best when copied directly from a text-based PDF
                                    </p>
                                </div>
                            )}

                            {/* Error */}
                            {error && (
                                <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
                                    <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                                    <p className="text-amber-300 text-sm whitespace-pre-line">{error}</p>
                                </div>
                            )}

                            {/* Parse Button */}
                            <button
                                onClick={handleParse}
                                disabled={loading || (!file && !pastedText.trim())}
                                className="w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 px-6 rounded-xl transition-colors flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                        {loadingMsg || 'Processing...'}
                                    </>
                                ) : (
                                    <>
                                        <FileText className="w-4 h-4" />
                                        Parse Resume
                                    </>
                                )}
                            </button>

                            <p className="text-white/30 text-xs text-center">
                                Your file is processed locally in the browser. Nothing is uploaded to any server.
                            </p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
