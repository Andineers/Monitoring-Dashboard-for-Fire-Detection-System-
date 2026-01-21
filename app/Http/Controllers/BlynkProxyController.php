<?php

namespace App\Http\Controllers;

use App\Models\SensorsLogs;
use Illuminate\Http\Client\Pool;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class BlynkProxyController extends Controller
{
    public function getLatest(Request $req)
    {
        $token = config('services.blynk.token');
        $base = rtrim(config('services.blynk.base_url', 'https://blynk.cloud'), '/');

        $suhuPin = $req->query('suhu_pin', 'V1');
        $asapPin  = $req->query('asap_pin', 'V3');
        $apiPin   = $req->query('api_pin', 'V4');

        $start = microtime(true);

        // default client options
        $opts = [
            'connect_timeout' => 6,
            'timeout' => 8,
            'verify' => false,
            'curl' => [
                // force IPv4 (fallback numeric 1 if const unavailable)
                CURLOPT_IPRESOLVE => defined('CURL_IPRESOLVE_V4') ? CURL_IPRESOLVE_V4 : 1,
            ],
        ];

        try {
            $client = Http::withOptions($opts);

            // 1) try pool first
            $responses = [];
            try {
                $responses = $client->pool(function (\Illuminate\Http\Client\Pool $pool) use ($base, $token, $suhuPin, $asapPin, $apiPin) {
                    return [
                        's' => $pool->as('s')->get("{$base}/external/api/get", ['token' => $token, 'pin' => $suhuPin]),
                        'a' => $pool->as('a')->get("{$base}/external/api/get", ['token' => $token, 'pin' => $asapPin]),
                        'p' => $pool->as('p')->get("{$base}/external/api/get", ['token' => $token, 'pin' => $apiPin]),
                    ];
                });
            } catch (\Throwable $e) {
                // pool failed; log and fallback to serial below
                Log::warning('blynk:pool failed, will fallback to serial', ['msg' => $e->getMessage(), 'elapsed_ms' => (microtime(true) - $start) * 1000]);
                $responses = [];
            }

            // helper to inspect a response (may be null if pool failed)
            $inspect = function ($r) {
                if ($r === null) return ['ok' => null, 'status' => null, 'body' => null, 'headers' => null];
                return [
                    'ok' => method_exists($r, 'ok') ? $r->ok() : null,
                    'status' => method_exists($r, 'status') ? $r->status() : null,
                    'body' => method_exists($r, 'body') ? $r->body() : null,
                    'headers' => method_exists($r, 'headers') ? $r->headers() : null,
                ];
            };

            $sRes = $responses['s'] ?? null;
            $aRes = $responses['a'] ?? null;
            $pRes = $responses['p'] ?? null;

            Log::debug('blynk:after-pool-inspect', ['s' => $inspect($sRes), 'a' => $inspect($aRes), 'p' => $inspect($pRes), 'elapsed_ms' => (microtime(true) - $start) * 1000]);

            // 2) If any of them are empty/not ok, fallback to serial requests
            $needFallback = false;
            foreach (['s' => $sRes, 'a' => $aRes, 'p' => $pRes] as $key => $r) {
                if ($r === null) {
                    $needFallback = true;
                    break;
                }
                if (method_exists($r, 'ok') && !$r->ok()) {
                    $needFallback = true;
                    break;
                }
                // if body empty
                $body = method_exists($r, 'body') ? trim($r->body()) : null;
                if ($body === '' || $body === null) {
                    $needFallback = true;
                    break;
                }
            }

            if ($needFallback) {
                Log::info('blynk:fallback_to_serial', ['elapsed_ms' => (microtime(true) - $start) * 1000]);

                // do serial (explicit) requests with same options
                $sRes = $client->get("{$base}/external/api/get", ['token' => $token, 'pin' => $suhuPin]);
                $aRes = $client->get("{$base}/external/api/get", ['token' => $token, 'pin' => $asapPin]);
                $pRes = $client->get("{$base}/external/api/get", ['token' => $token, 'pin' => $apiPin]);

                Log::debug('blynk:after-serial-inspect', [
                    's' => $inspect($sRes),
                    'a' => $inspect($aRes),
                    'p' => $inspect($pRes),
                    'elapsed_ms' => (microtime(true) - $start) * 1000
                ]);
            }

            // parse responses
            $s = $this->parseResp($sRes);
            $a = $this->parseResp($aRes);
            $p = $this->parseResp($pRes);

            $payload = [
                'temperature' => is_numeric($s) ? floatval($s) : null,
                'temperature_status' => $this->temperatureStatus($s),
                'smoke_level' => is_numeric($a) ? floatval($a) : null,
                'smoke_status' => $this->smokeStatus($a),
                'fire_level' => is_numeric($p) ? floatval($p) : null,
                'fire_status' => $this->fireStatus($p),
                'fetched_at' => now(),
            ];

            $log = SensorsLogs::create($payload);
            Log::debug('blynk:after save', ['total_elapsed_ms' => (microtime(true) - $start) * 1000]);

            return response()->json([
                'suhu' => $s,
                'asap' => $a,
                'api' => $p,
                'saved' => $log,
            ], 200);
        } catch (\Throwable $e) {
            Log::error('BlynkProxyController@getLatest failed', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
                'elapsed_ms' => (microtime(true) - $start) * 1000,
            ]);
            if (config('app.debug')) {
                return response()->json([
                    'error' => 'blynk fetch failed',
                    'msg' => $e->getMessage(),
                    'trace' => $e->getTraceAsString(),
                ], 500);
            }
            return response()->json(['error' => 'blynk fetch failed', 'msg' => 'See server logs'], 500);
        }
    }

    private function parseResp($response)
    {
        try {
            if (method_exists($response, 'ok') && !$response->ok()) {
                return null;
            }

            if (method_exists($response, 'json')) {
                $json = $response->json();
                if (is_array($json) && count($json) > 0 && (is_numeric($json[0]) || (is_string($json[0]) && is_numeric($json[0])))) {
                    return floatval($json[0]);
                }
                if (is_array($json) && isset($json['value'])) {
                    return floatval($json['value']);
                }
            }

            $body = is_string($response) ? $response : (method_exists($response, 'body') ? $response->body() : null);
            if ($body !== null) {
                $trim = trim($body);
                if (is_numeric($trim)) return floatval($trim);

                $decoded = @json_decode($trim, true);
                if (is_array($decoded) && count($decoded) > 0 && is_numeric($decoded[0])) return floatval($decoded[0]);
                if (is_array($decoded) && isset($decoded['value'])) return floatval($decoded['value']);
            }
        } catch (\Throwable $e) {
            // ignore
        }

        return null;
    }

    // RETURN STRINGS IN BAHASA INDONESIA
    private function temperatureStatus($val)
    {
        if (!is_numeric($val)) return null;
        $v = floatval($val);
        if ($v >= 50) return 'kritis';
        if ($v >= 35) return 'tinggi';
        if ($v >= 25) return 'normal';
        return 'rendah';
    }

    private function smokeStatus($val)
    {
        if (!is_numeric($val)) return null;
        $v = floatval($val);
        if ($v >= 36) return 'bahaya';
        if ($v >= 30) return 'waspada';
        if ($v >= 29) return 'normal';
        return 'aman';
    }

    private function fireStatus($val)
    {
        if (!is_numeric($val)) return null;
        $v = floatval($val);
        if ($v >= 5) return 'alarm';
        if ($v >= 1) return 'peringatan';
        return 'aman';
    }
}
