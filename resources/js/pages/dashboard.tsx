import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
];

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
import { Label, Pie, PieChart } from 'recharts';

export const description = 'Three donut charts';

const suhuData = [{ label: 'Suhu', value: 30, fill: 'var(--chart-1)' }];
const asapData = [{ label: 'Asap', value: 70, fill: 'var(--chart-2)' }];
const apiData = [{ label: 'Api', value: 10, fill: 'var(--chart-3)' }];

const chartConfig: ChartConfig = {
    value: { label: 'Value' },
};

export default function Dashboard() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Dashboard" />
            <div className="p-8">
                <div className="grid grid-cols-3 gap-4">
                    {/* ===== CHART SUHU ===== */}
                    <Card className="flex flex-col">
                        <CardHeader className="items-center pb-0">
                            <CardTitle>Suhu</CardTitle>
                            <CardDescription>Maks: 60°C</CardDescription>
                        </CardHeader>

                        <CardContent className="flex-1 pb-0">
                            <ChartContainer
                                config={chartConfig}
                                className="mx-auto aspect-square max-h-[220px]"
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
                                        innerRadius={60}
                                        strokeWidth={5}
                                        endAngle={
                                            (suhuData[0].value / 60) * 360
                                        }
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
                                                        <tspan className="fill-foreground text-2xl font-bold">
                                                            {suhuData[0].value}
                                                        </tspan>
                                                    </text>
                                                ) : null
                                            }
                                        />
                                    </Pie>
                                </PieChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>

                    {/* ===== CHART ASAP ===== */}
                    <Card className="flex flex-col">
                        <CardHeader className="items-center pb-0">
                            <CardTitle>Asap</CardTitle>
                            <CardDescription>Maks: 100%</CardDescription>
                        </CardHeader>

                        <CardContent className="flex-1 pb-0">
                            <ChartContainer
                                config={chartConfig}
                                className="mx-auto aspect-square max-h-[220px]"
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
                                        innerRadius={60}
                                        strokeWidth={5}
                                        endAngle={
                                            (asapData[0].value / 100) * 360
                                        }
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
                                                        <tspan className="fill-foreground text-2xl font-bold">
                                                            {asapData[0].value}
                                                        </tspan>
                                                    </text>
                                                ) : null
                                            }
                                        />
                                    </Pie>
                                </PieChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>

                    {/* ===== CHART API ===== */}
                    <Card className="flex flex-col">
                        <CardHeader className="items-center pb-0">
                            <CardTitle>Api</CardTitle>
                            <CardDescription>Maks: 100°C</CardDescription>
                        </CardHeader>

                        <CardContent className="flex-1 pb-0">
                            <ChartContainer
                                config={chartConfig}
                                className="mx-auto aspect-square max-h-[220px]"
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
                                        innerRadius={60}
                                        strokeWidth={5}
                                        endAngle={
                                            (apiData[0].value / 100) * 360
                                        }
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
                                                        <tspan className="fill-foreground text-2xl font-bold">
                                                            {apiData[0].value}
                                                        </tspan>
                                                    </text>
                                                ) : null
                                            }
                                        />
                                    </Pie>
                                </PieChart>
                            </ChartContainer>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </AppLayout>
    );
}
