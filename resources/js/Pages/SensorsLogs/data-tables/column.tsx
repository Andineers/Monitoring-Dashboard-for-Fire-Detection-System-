import { SensorsLogs } from '@/types';
import { ColumnDef } from '@tanstack/react-table';

export const columns: ColumnDef<SensorsLogs>[] = [
    {
        id: 'rowNumber',
        header: 'No.',
        cell: ({ row }) => row.index + 1,
    },
    {
        accessorKey: 'temperature',
        header: 'Temperature',
    },
    {
        accessorKey: 'temperature_status',
        header: 'Temperature Status',
    },
     {
        accessorKey: 'smoke_level',
        header: 'Smoke',
    },
    {
        accessorKey: 'smoke_status',
        header: 'Smoke Status',
    },
    {
        accessorKey: 'fire_level',
        header: 'Fire Level',
    },
    {
        accessorKey: 'fire_status',
        header: 'Fire Status',
    },

    {
        accessorKey: 'fetched_at',
        header: 'Fetched At',
        cell: ({ getValue }) => {
            const raw = getValue() as string | null;
            if (!raw) return '-';
            const d = new Date(raw);
            if (isNaN(d.getTime())) return raw;

            const fmt = new Intl.DateTimeFormat(undefined, {
                year: 'numeric',
                month: 'short',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: false,
            });
            return fmt.format(d);
        },
    },
];
