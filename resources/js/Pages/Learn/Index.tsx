import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '@/components/ui/accordion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import AppLayout from '@/layouts/app-layout';
import { dashboard } from '@/routes';
import { BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Dashboard',
        href: dashboard().url,
    },
    {
        title: 'Informasi',
        href: '/Informasi',
    },
];

export default function Index() {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Informasi" />

            <div className="p-8">
                <Card>
                    <CardHeader>
                        <CardTitle className="text-xl">
                            Steps to Prevent Spare Part Factory Fires 🔥
                        </CardTitle>
                    </CardHeader>

                    <Separator />

                    <CardContent className="flex flex-col gap-8 md:flex-row">
                        {/* Column 1 */}
                        <section className="w-full md:w-1/2">
                            <h3 className="mb-4 text-lg font-medium">
                                Prevention Measures
                            </h3>
                            <Accordion type="multiple" className="space-y-2">
                                <AccordionItem value="col1-item-1">
                                    <AccordionTrigger>
                                        Dilarang Merokok di Area Produksi
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        Merokok dapat memicu percikan api
                                        terutama di area yang terdapat bahan
                                        kimia, pelarut, oli, atau debu mudah
                                        terbakar.
                                    </AccordionContent>
                                </AccordionItem>

                                <AccordionItem value="col1-item-2">
                                    <AccordionTrigger>
                                        Dilarang Menggunakan Peralatan Listrik
                                        Tidak Standar
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        Stopkontak overload, kabel terkelupas,
                                        dan adaptor tidak sesuai standar dapat
                                        menyebabkan korsleting.
                                    </AccordionContent>
                                </AccordionItem>

                                <AccordionItem value="col1-item-3">
                                    <AccordionTrigger>
                                        Dilarang Menyimpan Bahan Kimia Mudah
                                        Terbakar Tanpa Label
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        Bahan seperti thinner, alkohol industri,
                                        dan pelarut harus disimpan sesuai
                                        standar safety.
                                    </AccordionContent>
                                </AccordionItem>

                                <AccordionItem value="col1-item-4">
                                    <AccordionTrigger>
                                        Dilarang Melakukan Pengelasan Tanpa Izin
                                        & Pengamanan
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        Sparks dari kegiatan welding sangat
                                        berpotensi memicu api jika tidak
                                        menggunakan fire blanket dan APAR dekat
                                        area kerja.
                                    </AccordionContent>
                                </AccordionItem>

                                <AccordionItem value="col1-item-5">
                                    <AccordionTrigger>
                                        Dilarang Membuang Limbah Berminyak
                                        Secara Sembarangan
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        Kain bekas oli/grease mudah memanas
                                        sendiri (self-ignition) jika ditumpuk.
                                    </AccordionContent>
                                </AccordionItem>

                                <AccordionItem value="col1-item-6">
                                    <AccordionTrigger>
                                        Dilarang Mengoperasikan Mesin Tanpa
                                        Perawatan
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        Mesin panas, friksi, dan tumpukan debu
                                        dapat menjadi sumber api.
                                    </AccordionContent>
                                </AccordionItem>

                                <AccordionItem value="col1-item-7">
                                    <AccordionTrigger>
                                        Dilarang Menutup Jalur Evakuasi &
                                        Hydrant
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        Jalur yang terhalang akan memperlambat
                                        penanganan kebakaran.
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </section>

                        {/* Column 2 - contoh alternatif / checklist / duplicate removed or you can put other content */}
                        <section className="w-full md:w-1/2">
                            <h3 className="mb-4 text-lg font-medium">
                                Additional Controls
                            </h3>
                            <Accordion type="multiple" className="space-y-2">
                                <AccordionItem value="col2-item-1">
                                    <AccordionTrigger>
                                        Inspeksi Rutin Sistem Listrik
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        Jadwalkan pemeriksaan berkala untuk
                                        panel listrik, kabel, dan mesin untuk
                                        mendeteksi potensi masalah sejak dini.
                                    </AccordionContent>
                                </AccordionItem>

                                <AccordionItem value="col2-item-2">
                                    <AccordionTrigger>
                                        Pelatihan Karyawan & Simulasi Evakuasi
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        Berikan training cara pakai APAR,
                                        pemadaman awal, dan jalur evakuasi
                                        secara berkala.
                                    </AccordionContent>
                                </AccordionItem>

                                <AccordionItem value="col2-item-3">
                                    <AccordionTrigger>
                                        Sediakan APAR & Fire Blanket yang Mudah
                                        Dijangkau
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        Pastikan pemadam kebakaran portabel dan
                                        fire blanket tersedia di titik strategis
                                        dan dalam kondisi baik.
                                    </AccordionContent>
                                </AccordionItem>

                                <AccordionItem value="col2-item-4">
                                    <AccordionTrigger>
                                        Pengelolaan Limbah & Gudang Bahan dengan
                                        Baik
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        Simpan bahan mudah terbakar di tempat
                                        tertutup, berlabel, dan jauh dari sumber
                                        panas.
                                    </AccordionContent>
                                </AccordionItem>

                                <AccordionItem value="col2-item-5">
                                    <AccordionTrigger>
                                        Sistem Deteksi & Alarm Kebakaran
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        Pasang smoke detector dan alarm yang
                                        rutin diuji fungsinya.
                                    </AccordionContent>
                                </AccordionItem>

                                <AccordionItem value="col2-item-6">
                                    <AccordionTrigger>
                                        Kontrak dengan Jasa Pemadam Profesional
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        Pastikan ada kerjasama atau akses cepat
                                        ke layanan pemadam kebakaran lokal untuk
                                        respon darurat.
                                    </AccordionContent>
                                </AccordionItem>

                                <AccordionItem value="col2-item-7">
                                    <AccordionTrigger>
                                        Log & Checklist Pemeliharaan
                                    </AccordionTrigger>
                                    <AccordionContent>
                                        Simpan catatan pemeriksaan, perbaikan,
                                        dan pelatihan untuk audit dan perbaikan
                                        berkelanjutan.
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                        </section>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
