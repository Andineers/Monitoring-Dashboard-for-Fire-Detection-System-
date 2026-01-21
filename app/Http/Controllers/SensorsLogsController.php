<?php

namespace App\Http\Controllers;

use App\Models\SensorsLogs;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;

class SensorsLogsController extends Controller
{
    protected function applyRangeFilter($query, $range)
    {
        if (! $range) return $query;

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

        return $query;
    }

    /**
     * Display a listing of the resource.
     * Supports:
     *  - ?per_page=20 (default)
     *  - ?per_page=all  OR ?per_page=0  -> returns all matching rows (no pagination)
     */
    public function index(Request $request)
    {
        $range = $request->query('range');
        $fetchAll = $request->boolean('fetchAll', false);

        $query = SensorsLogs::query();

        if ($range) {
            $now = Carbon::now();

            $threshold = match ($range) {
                '1h' => $now->copy()->subHour(),
                '1d' => $now->copy()->subDay(),
                '1w' => $now->copy()->subWeek(),
                '1m' => $now->copy()->subMonth(),
                default => null,
            };

            if ($threshold) {
                $query->where('fetched_at', '>=', $threshold);
            }
        }

        // 🔥 API MODE (JSON)
        if ($fetchAll) {
            $rows = $query
                ->orderBy('fetched_at', 'desc')
                ->get();

            $data = $rows->map(fn($r) => [
                'id' => $r->id,
                'temperature' => $r->temperature,
                'temperature_status' => $r->temperature_status,
                'fire_level' => $r->fire_level,
                'fire_status' => $r->fire_status,
                'smoke_level' => $r->smoke_level,
                'smoke_status' => $r->smoke_status,
                'fetched_at' => optional($r->fetched_at)->toDateTimeString(),
            ]);

            return response()->json([
                'success' => true,
                'data' => $data,
            ]);
        }

        // 🖥️ INERTIA MODE (PAGE)
        $logs = $query
            ->orderBy('fetched_at', 'desc')
            ->paginate(100)
            ->withQueryString();

        return Inertia::render('SensorsLogs/Index', [
            'sensorLogs' => $logs,
        ]);
    }


    // ... loadMore, export, store unchanged (you may keep your existing implementations) ...
}
