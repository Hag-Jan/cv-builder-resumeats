'use client';

// Pure browser PDF text extraction - no libraries needed
export async function extractTextFromFile(file: File): Promise<string> {
    const isPDF = file.type === 'application/pdf' ||
        file.name.endsWith('.pdf');
    const isDOCX = file.name.endsWith('.docx') ||
        file.type.includes('wordprocessingml');

    if (isDOCX) {
        return extractDOCXText(file);
    }

    if (isPDF) {
        return extractPDFText(file);
    }

    throw new Error('Please upload a PDF or DOCX file.');
}

export async function extractPDFText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        // Load PDF.js from CDN via script tag if not already loaded
        const loadPDFJS = () => {
            return new Promise<void>((res) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                if ((window as any).pdfjsLib) {
                    res();
                    return;
                }
                const script = document.createElement('script');
                script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';
                script.onload = () => {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    (window as any).pdfjsLib.GlobalWorkerOptions.workerSrc =
                        'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
                    res();
                };
                script.onerror = () => {
                    reject(new Error('Failed to load PDF parser. Please check your internet connection.'));
                };
                document.head.appendChild(script);
            });
        };

        loadPDFJS().then(async () => {
            try {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const pdfjsLib = (window as any).pdfjsLib;
                const arrayBuffer = await file.arrayBuffer();

                const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
                const pdf = await loadingTask.promise;
                let fullText = '';

                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const content = await page.getTextContent();
                    const pageText = content.items
                        // eslint-disable-next-line @typescript-eslint/no-explicit-any
                        .map((item: any) => item.str)
                        .join(' ');
                    fullText += pageText + '\n';
                }

                resolve(fullText.trim());
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
            } catch (err: any) {
                reject(new Error(
                    'Could not read PDF. Please use the "Paste Text" tab instead:\n' +
                    'Open PDF → Select All (Cmd+A) → Copy (Cmd+C) → paste in Paste Text tab.'
                ));
            }
        });
    });
}

export async function extractDOCXText(file: File): Promise<string> {
    try {
        const mammoth = await import('mammoth');
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        return result.value;
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (e) {
        throw new Error(
            'Could not read DOCX file. ' +
            'Please try saving as PDF first, or use Paste Text.'
        );
    }
}

// ── Resume Text Parser ──────────────────────────────────
// Produces V2-schema-conformant section objects
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function parseResumeTextToSections(rawText: string): any[] {
    const lines = rawText
        .split('\n')
        .map(l => l.trim())
        .filter(Boolean);

    const text = lines.join('\n');
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const sections: any[] = [];
    let order = 0;

    // ── Extract contact info ─────────────────────────────
    const emailMatch = text.match(/[\w.+\-]+@[\w\-]+\.[a-zA-Z]{2,}/);
    const phoneMatch = text.match(/(\+?[\d][\d\s\-().]{6,18}[\d])/);
    const linkedinMatch = text.match(/linkedin\.com\/in\/([\w\-]+)/i);
    const githubMatch = text.match(/github\.com\/([\w\-]+)/i);
    const locationMatch = text.match(
        /\b([A-Z][a-zA-Z\s]+,\s*(?:[A-Z]{2}|[A-Z][a-zA-Z]+))\b/
    );

    // Name = first short line that doesn't look like a section header or contact info
    const nameLine = lines.find(l =>
        l.length >= 2 &&
        l.length <= 60 &&
        !l.includes('@') &&
        !l.match(/^\+?\d/) &&
        !l.match(/http/i) &&
        !l.match(
            /^(summary|profile|about|objective|experience|education|skills|projects|work|contact|certif)/i
        ) &&
        l.split(' ').length <= 6 &&
        l.split(' ').length >= 1
    ) || '';

    // ── Push contact section (schema-conformant) ─────────
    sections.push({
        id: 'contact',
        type: 'contact',
        order: order++,
        name: nameLine,
        email: emailMatch?.[0] || '',
        phone: phoneMatch?.[0]?.trim() || '',
        location: locationMatch?.[1] || '',
        linkedin: linkedinMatch
            ? `linkedin.com/in/${linkedinMatch[1]}`
            : '',
        github: githubMatch
            ? `github.com/${githubMatch[1]}`
            : '',
        website: '',
    });

    // ── Section detection ────────────────────────────────
    const SECTION_HEADERS: Record<string, RegExp> = {
        summary: /^(summary|profile|about|objective|professional\s+summary)/i,
        experience: /^(experience|work\s+experience|employment|work\s+history|professional\s+experience)/i,
        education: /^(education|academic|qualifications|degrees)/i,
        skills: /^(skills|technical\s+skills|technologies|competencies|core\s+skills)/i,
        projects: /^(projects|portfolio|personal\s+projects|open\s+source)/i,
        certifications: /^(certifications?|certificates?|licenses?)/i,
        languages: /^languages?$/i,
    };

    // Find section boundaries
    const boundaries: Array<{ type: string; idx: number }> = [];
    lines.forEach((line, idx) => {
        for (const [type, re] of Object.entries(SECTION_HEADERS)) {
            if (re.test(line) && line.length < 60) {
                boundaries.push({ type, idx });
                break;
            }
        }
    });

    function getSection(type: string): string[] {
        const b = boundaries.find(x => x.type === type);
        if (!b) return [];
        const next = boundaries.find(x => x.idx > b.idx);
        return lines.slice(b.idx + 1, next?.idx ?? lines.length);
    }

    // ── Summary ──────────────────────────────────────────
    const summaryLines = getSection('summary');
    if (summaryLines.length) {
        sections.push({
            id: 'summary',
            type: 'summary',
            order: order++,
            content: summaryLines.join(' ').substring(0, 600),
        });
    }

    // ── Experience ───────────────────────────────────────
    const expLines = getSection('experience');
    if (expLines.length) {
        const dateRe = /\b(19|20)\d{2}\b/;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const jobs: any[] = [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let cur: any = null;

        for (const line of expLines) {
            const hasDate = dateRe.test(line);
            const isBullet = /^[•\-·*–]/.test(line);

            if (hasDate && !isBullet && line.length < 120) {
                if (cur && (cur.role || cur.company)) jobs.push(cur);
                const years = line.match(/\b(20\d{2}|19\d{2})\b/g) || [];
                const isPresent = /present|current|now/i.test(line);

                // Strip dates and separators to get the role/company text
                const stripped = line
                    .replace(/\b(20\d{2}|19\d{2})\b/g, '')
                    .replace(/present|current|now/gi, '')
                    .replace(/[-–|·,/]+/g, ' ')
                    .replace(/\s+/g, ' ')
                    .trim();

                // If stripped text is meaningful, use first part as role
                const parts = stripped.split(/\s{2,}|–|-/).map(p => p.trim()).filter(Boolean);
                cur = {
                    id: `exp-${jobs.length}`,
                    role: parts[0] || 'Position',      // Required by cleanResumeData
                    company: parts[1] || stripped || 'Company', // Required by cleanResumeData
                    location: '',
                    startDate: years[0] ? `${years[0]}-01` : '',
                    endDate: isPresent
                        ? 'Present'
                        : (years[1] ? `${years[1]}-01` : 'Present'),
                    bullets: [],
                };
            } else if (cur) {
                if (isBullet) {
                    const bulletText = line.replace(/^[•\-·*–]\s*/, '').trim();
                    if (bulletText.length > 2) cur.bullets.push(bulletText);
                } else if (!cur.company || cur.company === 'Company') {
                    // Second line is likely the company name
                    if (line.length > 1 && line.length < 80) cur.company = line;
                } else if (line.length > 20) {
                    cur.bullets.push(line);
                }
            } else {
                // Before any dated entry — might be a standalone job title/company
                if (!isBullet && line.length > 1 && line.length < 80) {
                    cur = {
                        id: `exp-${jobs.length}`,
                        role: line,
                        company: '',
                        location: '',
                        startDate: '',
                        endDate: 'Present',
                        bullets: [],
                    };
                }
            }
        }
        if (cur && (cur.role || cur.company)) jobs.push(cur);

        if (jobs.length) {
            sections.push({
                id: 'experience',
                type: 'experience',
                order: order++,
                items: jobs,
            });
        }
    }

    // ── Education ────────────────────────────────────────
    const eduLines = getSection('education');
    if (eduLines.length) {
        const degreeRe = /\b(bachelor|master|phd|doctorate|mba|b\.?s\.?|m\.?s\.?|b\.?a\.?|m\.?a\.?|b\.?eng|m\.?eng|associate)\b/i;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const items: any[] = [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let cur: any = null;

        for (const line of eduLines) {
            const yearMatch = line.match(/\b(20\d{2}|19\d{2})\b/);
            const isDegree = degreeRe.test(line);

            if (isDegree || (yearMatch && line.length < 100)) {
                if (cur && cur.school && cur.school.length > 2) items.push(cur);
                cur = {
                    id: `edu-${items.length}`,
                    school: '',
                    degree: line.replace(/\b(20|19)\d{2}\b/g, '').trim(),
                    field: '',
                    date: yearMatch ? `${yearMatch[0]}-05` : '',
                    location: '',
                };
            } else if (cur) {
                if (!cur.school && line.length > 2) {
                    cur.school = line;
                } else if (cur.school && !cur.field && line.length > 2 && line.length < 60) {
                    cur.field = line;
                }
            }
        }
        // Only push if it has a school (required by cleanResumeData)
        if (cur && cur.school && cur.school.length > 2) items.push(cur);

        if (items.length) {
            sections.push({
                id: 'education',
                type: 'education',
                order: order++,
                items,
            });
        }
    }

    // ── Skills ───────────────────────────────────────────
    const skillLines = getSection('skills');
    if (skillLines.length) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const categories: any[] = [];
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        let cur: any = null;

        for (const line of skillLines) {
            const isHeader = line.endsWith(':') && line.length < 50;
            const hasManyCommas = (line.match(/,/g) || []).length >= 2;
            const hasBullets = /^[•\-·*]/.test(line);

            if (isHeader) {
                if (cur && cur.skills.length > 0) categories.push(cur);
                cur = {
                    id: `cat-${categories.length}`,
                    label: line.replace(':', '').trim(),
                    skills: [],
                };
            } else if (hasManyCommas || hasBullets) {
                if (!cur) {
                    cur = { id: 'cat-0', label: 'Skills', skills: [] };
                }
                const skills = line
                    .replace(/^[•\-·*]\s*/, '')
                    .split(/[,|•·]/)
                    .map((s: string) => s.trim())
                    .filter((s: string) => s.length > 1 && s.length < 40);
                cur.skills.push(...skills);
            } else if (line.length > 1 && line.length < 80) {
                // Single skill or category name
                if (!cur) {
                    cur = { id: 'cat-0', label: 'Skills', skills: [] };
                }
                cur.skills.push(line.trim());
            }
        }
        if (cur && cur.skills.length > 0) categories.push(cur);

        const validCats = categories.filter(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (c: any) => c.label && c.skills.length > 0 && c.skills[0] !== c.label
        );

        if (validCats.length) {
            sections.push({
                id: 'skills',
                type: 'skills',
                order: order++,
                categories: validCats,
            });
        }
    }

    return sections;
}
