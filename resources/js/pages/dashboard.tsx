import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import {
    AlertTriangle,
    Flame,
    RefreshCw,
    Thermometer,
    WifiOff,
    Wind,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Label, Pie, PieChart } from 'recharts';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

export const description = 'Environmental Monitoring Dashboard';

const POLL_INTERVAL = 5000;

const chartConfig: ChartConfig = {
    value: { label: 'Value' },
};

export default function Dashboard() {
    const [suhu, setSuhu] = useState<number>(0);
    const [asap, setAsap] = useState<number>(0);
    // api tetap disimpan sebagai number (0/1), tapi diperlakukan sebagai boolean di UI
    const [api, setApi] = useState<number>(0);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isError, setIsError] = useState<boolean>(false);
    const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

    const mounted = useRef(true);

    useEffect(() => {
        mounted.current = true;

        const fetchAll = async () => {
            try {
                const url = '/blynk/data';
                const res = await axios.get(url, { timeout: 10000 });

                // normalisasi: handle both { suhu, asap, api } and { success: true, data: { ... } }
                const root = res.data ?? {};
                const body =
                    root &&
                    typeof root === 'object' &&
                    'data' in root &&
                    root.data
                        ? root.data
                        : root;

                console.log('blynk payload', root, 'normalized', body);

                const maybeNum = (v: unknown) => {
                    if (v === null || v === undefined) return NaN;
                    if (typeof v === 'boolean') return v ? 1 : 0;
                    if (typeof v === 'number') return v;
                    if (typeof v === 'string' && !isNaN(Number(v))) {
                        // handle "1" / "0" or "1.0"
                        return Number(v);
                    }
                    if (
                        Array.isArray(v) &&
                        v.length > 0 &&
                        !isNaN(Number(v[0]))
                    )
                        return Number(v[0]);
                    if (
                        typeof v === 'object' &&
                        v !== null &&
                        'value' in (v as any)
                    ) {
                        const vv = (v as any).value;
                        if (typeof vv === 'boolean') return vv ? 1 : 0;
                        return !isNaN(Number(vv)) ? Number(vv) : NaN;
                    }
                    return NaN;
                };

                if (!mounted.current) return;

                const s = maybeNum(body.suhu);
                const a = maybeNum(body.asap);
                const p = maybeNum(body.api);

                if (!isNaN(s)) setSuhu(s);
                if (!isNaN(a)) setAsap(a);
                // untuk api kita set 1 atau 0 jika bisa, otherwise ignore
                if (!isNaN(p)) setApi(p ? 1 : 0);

                setIsLoading(false);
                setIsError(false);
                setLastUpdate(new Date());
            } catch (err) {
                console.error('Fetch Blynk failed', err);
                setIsLoading(false);
                setIsError(true);
            }
        };

        fetchAll();
        const id = setInterval(fetchAll, POLL_INTERVAL);
        return () => {
            mounted.current = false;
            clearInterval(id);
        };
    }, []);

    const getStatus = (value: number, max: number, type: string) => {
        // special handling untuk api (boolean)
        if (type === 'api') {
            const detected = value > 0.5; // treat >0.5 as true
            if (detected) return { label: 'Deteksi', color: 'bg-red-500' };
            return { label: 'Aman', color: 'bg-green-500' };
        }

        const percentage = (value / max) * 100;
        if (type === 'suhu') {
            if (percentage > 83)
                return { label: 'Bahaya', color: 'bg-red-500' };
            if (percentage > 66)
                return { label: 'Tinggi', color: 'bg-orange-500' };
            if (percentage > 33)
                return { label: 'Normal', color: 'bg-green-500' };
            return { label: 'Rendah', color: 'bg-blue-500' };
        }
        if (percentage > 75) return { label: 'Bahaya', color: 'bg-red-500' };
        if (percentage > 50)
            return { label: 'Peringatan', color: 'bg-yellow-500' };
        if (percentage > 25) return { label: 'Normal', color: 'bg-green-500' };
        return { label: 'Aman', color: 'bg-blue-500' };
    };

    const suhuStatus = getStatus(suhu, 60, 'suhu');
    const asapStatus = getStatus(asap, 100, 'asap');
    const apiStatus = getStatus(api, 1, 'api');

    const suhuData = [
        { label: 'Suhu', value: suhu, fill: 'hsl(var(--chart-1))' },
        {
            label: 'Remaining',
            value: Math.max(0, 100 - suhu),
            fill: 'hsl(var(--muted))',
        },
    ];
    const asapData = [
        { label: 'Asap', value: asap, fill: 'hsl(var(--chart-2))' },
        {
            label: 'Remaining',
            value: Math.max(0, 60 - asap),
            fill: 'hsl(var(--muted))',
        },
    ];

    // Untuk api: tampilkan sebagai pie Detected / No Fire (value 1/0)
    const apiDetected = api > 0.5;
    const apiData = [
        {
            label: 'Api',
            value: apiDetected ? 1 : 0,
            fill: 'hsl(var(--chart-3))',
        },
        {
            label: 'Tidak Ada',
            value: apiDetected ? 0 : 1,
            fill: 'hsl(var(--muted))',
        },
    ];

    const hasAlert = suhu > 50 || asap > 75 || apiDetected;

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard - Monitoring Lingkungan" />
            <div className="space-y-6 p-4 md:p-8">
                {/* Header Section */}
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">
                            Monitoring Lingkungan Produksi
                        </h1>
                        <p className="mt-1 text-muted-foreground">
                            Data real-time dari sensor IoT
                        </p>
                    </div>
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <RefreshCw className="h-4 w-4 animate-spin" />
                            <span>
                                Update: {lastUpdate.toLocaleTimeString('id-ID')}
                            </span>
                        </div>
                        {isError && (
                            <Badge
                                variant="destructive"
                                className="flex items-center gap-1"
                            >
                                <WifiOff className="h-3 w-3" />
                                Offline
                            </Badge>
                        )}
                        {!isError && (
                            <Badge
                                variant="outline"
                                className="flex items-center gap-1 border-green-200 bg-green-50 text-green-700"
                            >
                                <div className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
                                Online
                            </Badge>
                        )}
                    </div>
                </div>

                {/* Alert Section */}
                {hasAlert && (
                    <Alert variant="destructive">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                            <strong>Peringatan:</strong> Terdeteksi nilai sensor
                            yang melebihi batas aman segera evakuasi diri.
                            {suhu > 50 && ' Suhu tinggi.'}
                            {asap > 75 && ' Level asap tinggi.'}
                            {apiDetected && ' Deteksi api.'}
                        </AlertDescription>
                    </Alert>
                )}

                {/* Charts Grid */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {/* === SUHU === */}
                    <Card className="flex flex-col border-2 transition-all hover:shadow-lg">
                        <CardHeader className="items-center pb-2">
                            <div className="mb-2 flex items-center gap-2">
                                <div className="rounded-lg bg-blue-100 p-2">
                                    <Thermometer className="h-5 w-5 text-blue-600" />
                                </div>
                                <Badge className={suhuStatus.color}>
                                    {suhuStatus.label}
                                </Badge>
                            </div>
                            <CardTitle className="text-xl">Suhu</CardTitle>
                             <CardDescription>Batas Aman :0-34%</CardDescription>
                              <CardDescription>Batas Waspada :35-38%</CardDescription>
                               <CardDescription>Maksimal Bahaya:39-100%</CardDescription>
                        </CardHeader>

                         <CardContent className="text-center space-y-2">
                            <div className="text-4xl font-bold">
                                {suhu.toFixed(1)}°C
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Indikator suhu memantau tingkat panas lingkungan.
                                Suhu tinggi berpotensi membahayakan peralatan dan
                                keselamatan kerja.
                            </p>
                        </CardContent>

                        <CardContent className="flex-1 pb-4">
                            <ChartContainer
                                config={chartConfig}
                                className="mx-auto aspect-square max-h-[240px]"
                            >
                                <PieChart>
                                    <ChartTooltip
                                        cursor={false}
                                        content={
                                            <ChartTooltipContent hideLabel />
                                        }
                                    />
                                    <Pie
                                        data={suhuData}
                                        dataKey="value"
                                        nameKey="label"
                                        innerRadius={70}
                                        outerRadius={90}
                                        strokeWidth={0}
                                        startAngle={90}
                                        endAngle={-270}
                                    >
                                        <Label
                                            content={({ viewBox }) =>
                                                viewBox && 'cx' in viewBox ? (
                                                    <text
                                                        x={viewBox.cx}
                                                        y={viewBox.cy}
                                                        textAnchor="middle"
                                                        dominantBaseline="middle"
                                                    >
                                                        <tspan
                                                            x={viewBox.cx}
                                                            y={
                                                                (viewBox.cy ||
                                                                    0) - 10
                                                            }
                                                            className="fill-foreground text-4xl font-bold"
                                                        >
                                                            {suhu.toFixed(1)}
                                                        </tspan>
                                                        <tspan
                                                            x={viewBox.cx}
                                                            y={
                                                                (viewBox.cy ||
                                                                    0) + 20
                                                            }
                                                            className="fill-muted-foreground text-sm"
                                                        >
                                                            °Celsius
                                                        </tspan>
                                                    </text>
                                                ) : null
                                            }
                                        />
                                    </Pie>
                                </PieChart>
                            </ChartContainer>
                            <div className="mt-4 text-center text-sm text-muted-foreground">
                                {((suhu / 60) * 100).toFixed(0)}% dari maksimal
                            </div>
                        </CardContent>
                    </Card>

                    {/* === ASAP === */}
                    <Card className="flex flex-col border-2 transition-all hover:shadow-lg">
                        <CardHeader className="items-center pb-2">
                            <div className="mb-2 flex items-center gap-2">
                                <div className="rounded-lg bg-gray-100 p-2">
                                    <Wind className="h-5 w-5 text-gray-600" />
                                </div>
                                <Badge className={asapStatus.color}>
                                    {asapStatus.label}
                                </Badge>
                            </div>
                            <CardTitle className="text-xl">Asap</CardTitle>
                             <CardDescription>Batas Aman :0-30%</CardDescription>
                              <CardDescription>Batas Waspada :31-35%</CardDescription>
                               <CardDescription>Maksimal Bahaya:36-100%</CardDescription>
                        </CardHeader>

                         <CardContent className="text-center space-y-2">

                            <div className="text-4xl font-bold">
                                {asap.toFixed(0)}%
                            </div>

                            <p className="text-xs text-muted-foreground">
                                Indikator asap mendeteksi keberadaan asap sebagai
                                tanda awal kebakaran.
                            </p>

                        </CardContent>

                        <CardContent className="flex-1 pb-4">
                            <ChartContainer
                                config={chartConfig}
                                className="mx-auto aspect-square max-h-[240px]"
                            >
                                <PieChart>
                                    <ChartTooltip
                                        cursor={false}
                                        content={
                                            <ChartTooltipContent hideLabel />
                                        }
                                    />
                                    <Pie
                                        data={asapData}
                                        dataKey="value"
                                        nameKey="label"
                                        innerRadius={70}
                                        outerRadius={90}
                                        strokeWidth={0}
                                        startAngle={90}
                                        endAngle={-270}
                                    >
                                        <Label
                                            content={({ viewBox }) =>
                                                viewBox && 'cx' in viewBox ? (
                                                    <text
                                                        x={viewBox.cx}
                                                        y={viewBox.cy}
                                                        textAnchor="middle"
                                                        dominantBaseline="middle"
                                                    >
                                                        <tspan
                                                            x={viewBox.cx}
                                                            y={
                                                                (viewBox.cy ||
                                                                    0) - 10
                                                            }
                                                            className="fill-foreground text-4xl font-bold"
                                                        >
                                                            {asap.toFixed(0)}
                                                        </tspan>
                                                        <tspan
                                                            x={viewBox.cx}
                                                            y={
                                                                (viewBox.cy ||
                                                                    0) + 20
                                                            }
                                                            className="fill-muted-foreground text-sm"
                                                        >
                                                            Persen
                                                        </tspan>
                                                    </text>
                                                ) : null
                                            }
                                        />
                                    </Pie>
                                </PieChart>
                            </ChartContainer>
                            <div className="mt-4 text-center text-sm text-muted-foreground">
                                {asap.toFixed(0)}% terdeteksi
                            </div>
                        </CardContent>
                    </Card>

                    {/* === API (boolean) === */}
                    <Card className="flex flex-col border-2 transition-all hover:shadow-lg">
                        <CardHeader className="items-center pb-2">
                            <div className="mb-2 flex items-center gap-2">
                                <div className="rounded-lg bg-red-100 p-2">
                                    <Flame className="h-5 w-5 text-red-600" />
                                </div>
                                <Badge className={apiStatus.color}>
                                    {apiStatus.label}
                                </Badge>
                            </div>
                            <CardTitle className="text-xl">Api</CardTitle>
                            <CardDescription>
                                Deteksi: 1 = ada, 0 = tidak ada
                            </CardDescription>
                        </CardHeader>

                         <CardContent className="text-center space-y-2">
                            <div className="text-xl font-bold">
                                {apiDetected
                                    ? 'API TERDETEKSI'
                                    : 'TIDAK ADA API'}
                            </div>
                            <p className="text-xs text-muted-foreground">
                                Sensor api mendeteksi nyala api secara langsung
                                dan menandai kondisi darurat.
                            </p>
                        </CardContent>

                        <CardContent className="flex-1 pb-4">
                            <ChartContainer
                                config={chartConfig}
                                className="mx-auto aspect-square max-h-[240px]"
                            >
                                <PieChart>
                                    <ChartTooltip
                                        cursor={false}
                                        content={
                                            <ChartTooltipContent hideLabel />
                                        }
                                    />
                                    <Pie
                                        data={apiData}
                                        dataKey="value"
                                        nameKey="label"
                                        innerRadius={70}
                                        outerRadius={90}
                                        strokeWidth={0}
                                        startAngle={90}
                                        endAngle={-270}
                                    >
                                        <Label
                                            content={({ viewBox }) =>
                                                viewBox && 'cx' in viewBox ? (
                                                    <text
                                                        x={viewBox.cx}
                                                        y={viewBox.cy}
                                                        textAnchor="middle"
                                                        dominantBaseline="middle"
                                                    >
                                                        <tspan
                                                            x={viewBox.cx}
                                                            y={
                                                                (viewBox.cy ||
                                                                    0) - 6
                                                            }
                                                            className="fill-foreground text-lg font-bold"
                                                        >
                                                            {apiDetected
                                                                ? 'DETEKSI'
                                                                : 'TIDAK ADA'}
                                                        </tspan>
                                                        <tspan
                                                            x={viewBox.cx}
                                                            y={
                                                                (viewBox.cy ||
                                                                    0) + 18
                                                            }
                                                            className="fill-muted-foreground text-sm"
                                                        >
                                                            {apiDetected
                                                                ? 'Api terdeteksi'
                                                                : 'Tidak ada api'}
                                                        </tspan>
                                                    </text>
                                                ) : null
                                            }
                                        />
                                    </Pie>
                                </PieChart>
                            </ChartContainer>
                            <div className="mt-4 text-center text-sm text-muted-foreground">
                                {apiDetected
                                    ? 'Api terdeteksi'
                                    : 'Tidak ada api'}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
