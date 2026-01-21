import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { BreadcrumbItem, SensorsLogs } from '@/types';
import { Head, router, usePage } from '@inertiajs/react';
import React from 'react';
import { columns } from './data-tables/column';
import { DataTable } from './data-tables/data-table';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
    {
        title: 'History',
        href: '/history',
    },
];

type SensorsLogsPageProps = {
    sensorLogs: SensorsLogs[] | { data: SensorsLogs[]; [key: string]: any };
};

export default function Index() {
    const { sensorLogs } = usePage<SensorsLogsPageProps>().props;
    const logsArray: SensorsLogs[] = Array.isArray(sensorLogs)
        ? sensorLogs
        : sensorLogs && Array.isArray((sensorLogs as any).data)
          ? (sensorLogs as any).data
          : [];

    const urlParams = new URLSearchParams(window.location.search);
    const initialRange = urlParams.get('range') || 'all';
    const [selectedRange, setSelectedRange] =
        React.useState<string>(initialRange);

    const ranges = [
        { key: '1h', label: '1 Jam' },
        { key: '1d', label: '1 Hari' },
        { key: '1w', label: '1 Minggu' },
        { key: '1m', label: '1 Bulan' },
        { key: 'all', label: 'Semua' },
    ];

    function applyRange(rangeKey: string) {
        setSelectedRange(rangeKey);
        const query: any = {};
        if (rangeKey && rangeKey !== 'all') query.range = rangeKey;
        // tetap di path yang sama
        router.get(window.location.pathname, query, {
            preserveState: false,
            replace: true,
        });
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="History" />

            <div className="p-8">
                <Card>
                    <CardHeader>
                        <CardTitle>Sensor Logs History</CardTitle>
                        <CardDescription>
                            A chronological view of sensor readings — showing
                            timestamps, values, and status. Use the filters to
                            narrow the results by date, sensor type, or
                            severity.
                        </CardDescription>

                        <div className="mt-3 flex items-center gap-2">
                            {ranges.map((r) => (
                                <Button
                                    key={r.key}
                                    size="sm"
                                    variant={
                                        selectedRange === r.key
                                            ? 'secondary'
                                            : 'outline'
                                    }
                                    onClick={() => applyRange(r.key)}
                                >
                                    {r.label}
                                </Button>
                            ))}

                            <div className="ml-auto">
                                <a
                                    href={`/generate-pdf${selectedRange && selectedRange !== 'all' ? `?range=${selectedRange}` : ''}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <Button variant="default" size="sm">
                                        Export Logs
                                    </Button>
                                </a>
                            </div>
                        </div>
                    </CardHeader>

                    <CardContent>
                        <DataTable columns={columns} data={logsArray} />
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
