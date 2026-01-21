import { useRef } from 'react';

export type SensorsLogs = {
    id: number;
    temperature: number | null;
    temperature_status: string | null;
    smoke: number | null;
    smoke_status: string | null;
    fire_level: number | null;
    fire_status: string | null;
    fetched_at: string | null;
    created_at?: string | null;
    updated_at?: string | null;
};

type Props = {
    logs: SensorsLogs[];
    title?: string;
    subTitle?: string;
    logoUrl?: string;
};

export default function SensorLogsPdfReport({
    logs,
    title = 'Sensor Logs Report',
    subTitle = 'Temperature, Smoke, and Fire readings',
    logoUrl,
}: Props) {
    const printRef = useRef<HTMLDivElement | null>(null);

    const exportPdf = async () => {
        if (!printRef.current) return;

        // dynamic import - handle both default and named exports
        const mod = await import('html2pdf.js');
        const html2pdf = (mod && (mod as any).default) ? (mod as any).default : (mod as any);

        // sanitize filename: remove T and : from ISO string
        const ts = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-'); // e.g. 2025-12-06-10-00-00
        const safeTitle = title ? title.replace(/\s+/g, '_').toLowerCase() : 'report';
        const filename = `${safeTitle}_${ts}.pdf`;

        // margin must be a concrete tuple so TS accepts it
        const marginTuple = [12, 12, 12, 12] as [number, number, number, number];

        const opt = {
            margin: marginTuple,
            filename,
            image: { type: 'jpeg', quality: 0.95 },
            html2canvas: { scale: 2, useCORS: true, logging: false },
            jsPDF: { unit: 'mm' as const, format: 'a4' as const, orientation: 'portrait' as const },
            pagebreak: { mode: ['css', 'legacy'] as const },
        };

        try {
            // If TS complains here, you can add `declare module 'html2pdf.js';`
            // in a global.d.ts file, or keep the @ts-ignore below.
            // @ts-ignore
            html2pdf().set(opt).from(printRef.current).save();
        } catch (e) {
            console.error('html2pdf error', e);
        }
    };

    const formatDate = (d?: string | null) => {
        if (!d) return '-';
        try {
            return new Date(d).toLocaleString();
        } catch {
            return d;
        }
    };

    return (
        <div className="mx-auto max-w-5xl p-4">
            <div className="mb-4 flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-semibold">{title}</h1>
                    <p className="text-sm text-muted-foreground">{subTitle}</p>
                </div>

                <div className="flex gap-2">
                    <button
                        onClick={exportPdf}
                        className="rounded-lg bg-sky-600 px-3 py-1 text-sm text-white transition hover:bg-sky-700"
                    >
                        Export PDF
                    </button>

                    <a
                        className="rounded-lg border border-slate-200 px-3 py-1 text-sm hover:bg-slate-50"
                        href="#preview"
                        onClick={(e) => {
                            e.preventDefault();
                            document
                                .getElementById('pdf-preview')
                                ?.scrollIntoView({ behavior: 'smooth' });
                        }}
                    >
                        Preview
                    </a>
                </div>
            </div>

            <div
                id="pdf-preview"
                ref={printRef}
                className="rounded-lg bg-white p-6 text-slate-800 shadow-sm print:p-0 print:shadow-none"
                style={{ width: '210mm', maxWidth: '100%', boxSizing: 'border-box' }}
            >
                <header className="mb-4 flex items-center justify-between border-b pb-4 print:border-b-0">
                    <div className="flex items-center gap-4">
                        {logoUrl ? (
                            <img
                                src={logoUrl}
                                alt="logo"
                                className="h-16 w-16 object-contain"
                            />
                        ) : (
                            <div className="flex h-16 w-16 items-center justify-center rounded-md bg-slate-100 text-xl font-bold text-slate-500">
                                LOGO
                            </div>
                        )}

                        <div>
                            <div className="text-lg font-bold">{title}</div>
                            <div className="text-xs text-slate-500">
                                {subTitle}
                            </div>
                        </div>
                    </div>

                    <div className="text-right text-xs text-slate-500">
                        <div>Generated: {new Date().toLocaleString()}</div>
                        <div className="mt-2">
                            Rows: <strong>{logs.length}</strong>
                        </div>
                    </div>
                </header>

                <section className="mb-4 text-sm text-slate-600">
                    <div className="flex flex-wrap gap-6">
                        <div>
                            Total logs: <strong>{logs.length}</strong>
                        </div>
                        <div>
                            Exported on:{' '}
                            <strong>{new Date().toLocaleDateString()}</strong>
                        </div>
                    </div>
                </section>

                <section className="overflow-hidden">
                    <table className="w-full table-auto border-collapse text-sm">
                        <thead>
                            <tr className="bg-slate-100 text-slate-700">
                                <th className="w-10 p-2 text-left">#</th>
                                <th className="p-2 text-left">
                                    Temperature (°C)
                                </th>
                                <th className="p-2 text-left">Temp Status</th>
                                <th className="p-2 text-left">Smoke (%)</th>
                                <th className="p-2 text-left">Smoke Status</th>
                                <th className="p-2 text-left">Fire Level</th>
                                <th className="p-2 text-left">Fire Status</th>
                                <th className="p-2 text-left">Fetched At</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map((l, i) => (
                                <tr
                                    key={l.id}
                                    className={`border-b last:border-b-0 print-avoid-break`}
                                >
                                    <td className="p-2 align-top">{i + 1}</td>
                                    <td className="p-2 align-top text-xs">
                                        {l.temperature ?? '-'}
                                    </td>
                                    <td className="p-2 align-top text-xs">
                                        {l.temperature_status ?? '-'}
                                    </td>
                                    <td className="p-2 align-top text-xs">
                                        {l.smoke ?? '-'}
                                    </td>
                                    <td className="p-2 align-top text-xs">
                                        {l.smoke_status ?? '-'}
                                    </td>
                                    <td className="p-2 align-top text-xs">
                                        {l.fire_level ?? '-'}
                                    </td>
                                    <td className="p-2 align-top text-xs">
                                        {l.fire_status ?? '-'}
                                    </td>
                                    <td className="p-2 align-top text-xs">
                                        {formatDate(l.fetched_at)}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                <footer className="mt-8">
                    <div className="flex items-center justify-between">
                        <div className="text-xs text-slate-600">
                            <div>
                                Prepared by: <strong>Your App</strong>
                            </div>
                            <div className="mt-2">
                                Notes: This report contains sensor telemetry.
                            </div>
                        </div>

                        <div className="text-right text-xs text-slate-600">
                            <div>Signature</div>
                            <div className="mt-8 w-40 border-t" />
                        </div>
                    </div>
                </footer>
            </div>

            <div className="mt-6 text-xs text-slate-500">
                Tip: Use the "Export PDF" button to download a clean A4 PDF.
            </div>

            {/* Inline helper CSS for print page-break avoidance */}
            <style>{`
                .print-avoid-break {
                    page-break-inside: avoid;
                    break-inside: avoid;
                }
            `}</style>
        </div>
    );
}
