<?php

use App\Http\Controllers\BlynkProxyController;
use App\Http\Controllers\InformasiController;
use App\Http\Controllers\PDFController;
use App\Http\Controllers\SensorsLogsController;
use App\Http\Controllers\SettingsController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

/*
|--------------------------------------------------------------------------
| Public Routes
|--------------------------------------------------------------------------
*/

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

// Endpoint untuk mengambil data sensor dari Blynk (bisa diakses alat/frontend)
Route::get('/blynk/data', [BlynkProxyController::class, 'getLatest']);


/*
|--------------------------------------------------------------------------
| Authenticated Routes (Semua Role)
|--------------------------------------------------------------------------
*/

Route::middleware(['auth', 'verified'])->group(function () {

    // Dashboard standar untuk user biasa
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');

    // Fitur Log Sensor & History
    Route::get('history/load-more', [SensorsLogsController::class, 'loadMore'])->name('history.load_more');
    Route::get('history/export', [SensorsLogsController::class, 'export'])->name('history.export');
    Route::resource('history', SensorsLogsController::class);

    // Laporan PDF & Informasi
    Route::get('generate-pdf', [PDFController::class, 'generatePDF']);
    Route::get('/informasi', [InformasiController::class, 'index'])->name('informasi.index');

    /*
    |--------------------------------------------------------------------------
    | Role: Kepala Produksi Only
    |--------------------------------------------------------------------------
    */
    Route::middleware(['role:kepala_produksi'])->group(function () {

        Route::get('/kepala/dashboard', function () {
            return inertia('KepalaDashboard', [
                'threshold' => \App\Models\Setting::first() ?? [
                    'temp_threshold' => 30,
                    'smoke_threshold' => 35,
                    'fire_threshold' => 1
                ]
            ]);
        })->name('kepala.dashboard');

        // Endpoint untuk update threshold sensor
        Route::post('/settings', [SettingsController::class, 'update']);
    });
});

// Load rute tambahan untuk settings jika ada
require __DIR__ . '/settings.php';
