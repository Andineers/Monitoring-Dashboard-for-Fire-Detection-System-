// resources/js/Components/ThresholdForm.tsx

import { useForm } from '@inertiajs/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from "./ui/slider"; // Pastikan file slider.tsx sudah ada di folder ui
import { Switch } from "./ui/switch"; // Pastikan file switch.tsx sudah ada di folder ui
import { Minus, Plus, Save, Flame, Thermometer, Wind } from 'lucide-react';
import { cn } from "@/lib/utils";

interface Props {
    initialData: {
        temp_threshold: number;
        smoke_threshold: number;
        fire_threshold: number;
    };
}

export default function ThresholdForm({ initialData }: Props) {
    const { data, setData, post, processing } = useForm({
        temp_threshold: initialData?.temp_threshold ?? 30,
        smoke_threshold: initialData?.smoke_threshold ?? 35,
        fire_threshold: initialData?.fire_threshold ?? 1,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/settings', {
            preserveScroll: true,
            onSuccess: () => alert('Konfigurasi berhasil disinkronkan ke alat!'),
        });
    };

    return (
        <Card className="border-slate-800 shadow-2xl bg-slate-950 text-white">
            <CardHeader className="border-b border-slate-800 mb-4">
                <CardTitle className="flex items-center gap-2 text-lg font-bold tracking-tight">
                    <Save className="w-5 h-5 text-blue-500" />
                    Konfigurasi Threshold
                </CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={submit} className="space-y-10">

                    {/* TEMPERATURE SECTION (V10) */}
                    <div className="space-y-5">
                        <div className="flex justify-between items-end">
                            <div className="flex items-center gap-2">
                                <Thermometer className="w-4 h-4 text-orange-500" />
                                <Label className="text-sm font-semibold text-slate-400">Ambang Batas Suhu</Label>
                            </div>
                            <span className="text-2xl font-black text-blue-500 tracking-tighter">
                                {data.temp_threshold}<span className="text-sm">°C</span>
                            </span>
                        </div>

                        <div className="flex items-center gap-4">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="border-slate-800 bg-slate-900 hover:bg-slate-800"
                                onClick={() => setData('temp_threshold', Math.max(0, data.temp_threshold - 1))}
                            >
                                <Minus className="h-4 w-4" />
                            </Button>

                            <Slider
                                value={[data.temp_threshold]}
                                max={100}
                                min={0}
                                step={1}
                                onValueChange={(val: number[]) => setData('temp_threshold', val[0])}
                                className={cn("flex-1")}
                            />

                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="border-slate-800 bg-slate-900 hover:bg-slate-800"
                                onClick={() => setData('temp_threshold', Math.min(100, data.temp_threshold + 1))}
                            >
                                <Plus className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {/* SMOKE SECTION (V11) */}
                    <div className="space-y-5">
                        <div className="flex justify-between items-end">
                            <div className="flex items-center gap-2">
                                <Wind className="w-4 h-4 text-slate-400" />
                                <Label className="text-sm font-semibold text-slate-400">Ambang Batas Asap</Label>
                            </div>
                            <span className="text-2xl font-black text-slate-200 tracking-tighter">
                                {data.smoke_threshold}<span className="text-sm">%</span>
                            </span>
                        </div>

                        <Slider
                            value={[data.smoke_threshold]} // SUDAH DIPERBAIKI (Sebelumnya temp_threshold)
                            max={100}
                            min={0}
                            step={1}
                            onValueChange={(val: number[]) => setData('smoke_threshold', val[0])} // SUDAH DIPERBAIKI
                            className={cn("w-full")}
                        />
                    </div>

                    {/* FIRE SWITCH (V12) */}
                    <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/50 border border-slate-800 transition-all hover:border-slate-700">
                        <div className="flex items-center gap-3">
                            <div className={cn(
                                "p-2 rounded-lg transition-colors",
                                data.fire_threshold === 1 ? "bg-red-500/20" : "bg-slate-800"
                            )}>
                                <Flame className={cn(
                                    "w-5 h-5",
                                    data.fire_threshold === 1 ? "text-red-500" : "text-slate-500"
                                )} />
                            </div>
                            <div className="space-y-0.5">
                                <Label className="text-sm font-bold">Sistem Deteksi Api</Label>
                                <p className="text-[11px] text-slate-500 uppercase tracking-wider font-medium">
                                    Status: {data.fire_threshold === 1 ? 'Aktif' : 'Nonaktif'}
                                </p>
                            </div>
                        </div>
                        <Switch
                            checked={data.fire_threshold === 1}
                            onCheckedChange={(checked: boolean) => setData('fire_threshold', checked ? 1 : 0)}
                        />
                    </div>

                    <Button
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-base font-black uppercase tracking-widest transition-all shadow-lg shadow-blue-900/20"
                        disabled={processing}
                    >
                        {processing ? "Menghubungkan ke IoT..." : "Simpan Konfigurasi"}
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}
