<?php

namespace App\Http\Controllers;

use App\Models\SensorsLogs;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;

class PDFController extends Controller
{
    public function generatePDF(Request $request)
    {
        $range = $request->query('range', null);
        $query = SensorsLogs::query();
        if ($range) {
            $now = Carbon::now();
            switch ($range) {
                case '1h':
                    $threshold = $now->copy()->subHours(1);
                    break;
                case '1d':
                    $threshold = $now->copy()->subDays(1);
                    break;
                case '1w':
                    $threshold = $now->copy()->subWeek();
                    break;
                case '1m':
                    $threshold = $now->copy()->subMonth();
                    break;
                default:
                    $threshold = null;
            }

            if ($threshold) {
                $query->where('fetched_at', '>=', $threshold);
            }
        }
        $sensorLogs = $query->orderBy('fetched_at', 'desc')->paginate(100)->withQueryString();

        $data = [
            'title' => 'Sensor Logs Report',
            'date'  => now()->format('Y-m-d H:i:s'),
            'logs'  => $sensorLogs,
        ];

        $pdf = Pdf::loadView('pdf.sensors_logs', $data);

        $output = $pdf->output();

        return response($output, 200)
            ->header('Content-Type', 'application/pdf')
            ->header('Content-Disposition', 'inline; filename="sensor_logs.pdf"');
        // ->header('Content-Disposition', 'attachment; filename="sensor_logs.pdf"');
    }
}
