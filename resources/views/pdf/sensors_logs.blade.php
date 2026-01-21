<!doctype html>
<html lang="en">

<head>
    <meta charset="utf-8" />
    <title>{{ $title ?? 'Report' }}</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
        /* simple, DomPDF-friendly styles */
        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 12px;
            color: #222;
        }

        .header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
        }

        .logo {
            width: 64px;
            height: 64px;
            background: #eee;
            display: flex;
            align-items: center;
            justify-content: center;
            font-weight: 700;
            color: #666;
        }

        .title {
            font-size: 18px;
            font-weight: 700;
        }

        .meta {
            font-size: 10px;
            color: #555;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 8px;
        }

        th,
        td {
            border: 1px solid #ddd;
            padding: 6px 8px;
            text-align: left;
            font-size: 11px;
        }

        th {
            background: #f7f7f7;
        }

        tfoot td {
            border: none;
            font-size: 10px;
            padding-top: 12px;
        }

        .small {
            font-size: 10px;
            color: #666;
        }
    </style>
</head>

<body>
    <div class="header">
        <div style="display:flex;gap:12px; align-items:center;">
            <div>
                <div class="title">{{ $title }}</div>
                <div class="small">{{ $date }}</div>
            </div>
        </div>
        <div class="meta">
            Generated: {{ now()->format('Y-m-d H:i:s') }}<br>
            Rows: {{ $logs->count() }}
        </div>
    </div>

    <div class="small">Note: this report contains sensor telemetry.</div>

    <table>
        <thead>
            <tr>
                <th style="width:30px">#</th>
                <th>Temperature (°C)</th>
                <th>Temp Status</th>
                <th>Smoke (%)</th>
                <th>Smoke Status</th>
                <th>Fire Level</th>
                <th>Fire Status</th>
                <th>Fetched At</th>
            </tr>
        </thead>
        <tbody>
            @foreach ($logs as $i => $log)
                <tr>
                    <td>{{ $i + 1 }}</td>
                    <td>{{ $log->temperature ?? '-' }}</td>
                    <td>{{ $log->temperature_status ?? '-' }}</td>
                    <td>{{ $log->smoke ?? '-' }}</td>
                    <td>{{ $log->smoke_status ?? '-' }}</td>
                    <td>{{ $log->fire_level ?? '-' }}</td>
                    <td>{{ $log->fire_status ?? '-' }}</td>
                    <td>{{ optional($log->fetched_at)->format('Y-m-d H:i:s') ?? '-' }}</td>
                </tr>
            @endforeach
        </tbody>
        <tfoot>
            <tr>
                <td colspan="8" class="small">
                    Prepared by: Your App — Generated on {{ now()->format('Y-m-d H:i:s') }}
                </td>
            </tr>
        </tfoot>
    </table>
</body>

</html>
