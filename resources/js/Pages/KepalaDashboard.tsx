// resources/js/Pages/Dashboard/KepalaDashboard.tsx

import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import AppLayout from '@/layouts/app-layout';
import ThresholdForm from '@/components/ThresholdForm';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import axios from 'axios';
import { AlertTriangle, Flame, Thermometer, WifiOff, Wind, Clock } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface Props {
    threshold: {
        temp_threshold: number;
        smoke_threshold: number;
        fire_threshold: number;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Dashboard Kepala Produksi', href: '/kepala/dashboard' },
];

export default function KepalaDashboard({ threshold }: Props) {
    // --- MONITORING STATE ---
    const [suhu, setSuhu] = useState<number>(0);
    const [asap, setAsap] = useState<number>(0);
    const [api, setApi] = useState<number>(0);
    const [isError, setIsError] = useState<boolean>(false);
    const [lastUpdate, setLastUpdate] = useState<string>("-");

    // --- LOGIKA DINAMIS ---
    // Kita langsung pakai nilai dari props 'threshold' agar ketika form di-save,
    // warna status di dashboard ikut berubah otomatis tanpa refresh.
    const currentTempLimit = threshold?.temp_threshold ?? 30;
    const currentSmokeLimit = threshold?.smoke_threshold ?? 35;
    const isFireEnabled = threshold?.fire_threshold === 1;

    const mounted = useRef(true);

    useEffect(() => {
        mounted.current = true;
        const fetchData = async () => {
            try {
                const res = await axios.get('/blynk/data');
                const body = res.data?.data ?? res.data ?? {};

                if (!mounted.current) return;

                setSuhu(Number(body.suhu) || 0);
                setAsap(Number(body.asap) || 0);
                setApi(Number(body.api) || 0);

                setIsError(false);
                setLastUpdate(new Date().toLocaleTimeString());
            } catch (err) {
                console.error("Polling error:", err);
                setIsError(true);
            }
        };

        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => {
            mounted.current = false;
            clearInterval(interval);
        };
    }, []);

    const getStatusInfo = (val: number, limit: number) => {
        if (val >= limit) return { label: 'Bahaya', color: 'bg-red-600 animate-pulse' };
        if (val >= limit - 5) return { label: 'Waspada', color: 'bg-orange-500' };
        return { label: 'Aman', color: 'bg-green-500' };
    };

    const apiStatus = api === 1
        ? { label: 'TERDETEKSI', color: 'bg-red-600 animate-bounce' }
        : { label: 'Aman', color: 'bg-green-500' };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Kepala Dashboard - IoT Control" />

            <div className="space-y-6 p-6">
                {/* HEADER */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-4">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Monitoring & Kontrol Produksi</h1>
                        <p className="text-muted-foreground italic flex items-center gap-2">
                            <Clock className="w-4 h-4" /> Terakhir diperbarui: {lastUpdate}
                        </p>
                    </div>
                    <Badge variant={isError ? "destructive" : "outline"} className="px-4 py-1 text-sm">
                        {isError ? <WifiOff className="w-4 h-4 mr-2" /> : <div className="w-2 h-2 bg-green-500 rounded-full mr-2 animate-pulse" />}
                        {isError ? "Koneksi Alat Terputus" : "Sistem Online"}
                    </Badge>
                </div>

                {/* ALERT DARURAT */}
                {(suhu >= currentTempLimit || asap >= currentSmokeLimit || (api === 1 && isFireEnabled)) && (
                    <Alert variant="destructive" className="border-2 shadow-lg animate-pulse">
                        <AlertTriangle className="h-5 w-5" />
                        <AlertDescription className="text-lg font-black uppercase">
                            Bahaya! Kondisi area melewati ambang batas ({currentTempLimit}°C / {currentSmokeLimit}% Asap)
                        </AlertDescription>
                    </Alert>
                )}

                {/* MAIN GRID */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                    {/* MONITORING (Kolom 1, 2, 3) */}
                    <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* SUHU */}
                        <Card className="overflow-hidden border-t-4 border-t-blue-500 shadow-sm">
                            <CardHeader className="flex flex-row items-center justify-between pb-2 bg-slate-50/50">
                                <CardTitle className="text-xs font-bold uppercase">Suhu</CardTitle>
                                <Thermometer className="h-4 w-4 text-blue-500" />
                            </CardHeader>
                            <CardContent className="pt-6 text-center">
                                <span className="text-5xl font-black">{suhu.toFixed(1)}°C</span>
                                <div className="mt-4">
                                    <Badge className={getStatusInfo(suhu, currentTempLimit).color}>
                                        {getStatusInfo(suhu, currentTempLimit).label}
                                    </Badge>
                                </div>
                                <p className="text-[10px] text-muted-foreground mt-2 italic">Ambang Batas: {currentTempLimit}°C</p>
                            </CardContent>
                        </Card>

                        {/* ASAP */}
                        <Card className="overflow-hidden border-t-4 border-t-slate-500 shadow-sm">
                            <CardHeader className="flex flex-row items-center justify-between pb-2 bg-slate-50/50">
                                <CardTitle className="text-xs font-bold uppercase">Asap</CardTitle>
                                <Wind className="h-4 w-4 text-slate-500" />
                            </CardHeader>
                            <CardContent className="pt-6 text-center">
                                <span className="text-5xl font-black">{asap}%</span>
                                <div className="mt-4">
                                    <Badge className={getStatusInfo(asap, currentSmokeLimit).color}>
                                        {getStatusInfo(asap, currentSmokeLimit).label}
                                    </Badge>
                                </div>
                                <p className="text-[10px] text-muted-foreground mt-2 italic">Ambang Batas: {currentSmokeLimit}%</p>
                            </CardContent>
                        </Card>

                        {/* API */}
                        <Card className={`overflow-hidden border-t-4 shadow-sm transition-colors ${api === 1 ? 'border-t-red-600 bg-red-50' : 'border-t-orange-500'}`}>
                            <CardHeader className="flex flex-row items-center justify-between pb-2 bg-slate-50/50">
                                <CardTitle className="text-xs font-bold uppercase">Api</CardTitle>
                                <Flame className={`h-4 w-4 ${api === 1 ? 'text-red-600' : 'text-orange-500'}`} />
                            </CardHeader>
                            <CardContent className="pt-6 text-center">
                                <span className={`text-2xl font-black ${api === 1 ? 'text-red-600' : ''}`}>
                                    {apiStatus.label}
                                </span>
                                <div className="mt-6">
                                    <Badge className={apiStatus.color}>
                                        {api === 1 ? 'BAHAYA' : 'AMAN'}
                                    </Badge>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* CONTROL PANEL / THRESHOLD FORM (Kolom 4) */}
                    <div className="lg:col-span-1 space-y-4">
                        <ThresholdForm initialData={threshold} />

                        <Card className="bg-amber-50 border-amber-200 p-4">
                            <p className="text-[11px] text-amber-800 leading-relaxed">
                                <strong>Catatan:</strong> Nilai ambang batas yang Anda simpan akan menjadi acuan warna status (Aman/Bahaya) pada dashboard ini.
                            </p>
                        </Card>
                    </div>

                </div>
            </div>
        </AppLayout>
    );
}
