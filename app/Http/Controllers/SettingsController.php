<?php

namespace App\Http\Controllers;

use App\Models\Setting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class SettingsController extends Controller
{
    public function update(Request $request)
    {
        // 1. Validasi Input
        $data = $request->validate([
            'temp_threshold'  => 'required|integer',
            'smoke_threshold' => 'required|integer',
            'fire_threshold'  => 'required|integer',
        ]);

        // 2. Simpan ke Database (Selalu update baris ID 1)
        $setting = Setting::updateOrCreate(['id' => 1], $data);

        // 3. 🔥 Sinkron ke Blynk Cloud
        $this->syncToBlynk($setting);

        // 4. Redirect balik ke Dashboard dengan flash message
        return back()->with('message', 'Threshold berhasil disimpan dan dikirim ke alat!');
    }

    private function syncToBlynk(Setting $setting)
    {
        // Pakai token lo langsung di sini
        $token = "HDVurb3Ql25dciNxmn19gFYaYxEDtOLT";

        // Gunakan Host SGP1 karena server Blynk lo ada di region tersebut
        $baseUrl = 'https://sgp1.blynk.cloud/external/api/get?token=HDVurb3Ql25dciNxmn19gFYaYxEDtOLT&V1';

        // Tembak API Blynk untuk update Virtual Pin
        // Arduino lo akan nerima ini lewat BLYNK_WRITE(V10), dll.
        Http::get($baseUrl, [
            'token' => $token,
            'V10'   => $setting->temp_threshold,
            'V11'   => $setting->smoke_threshold,
            'V12'   => $setting->fire_threshold,
        ]);
    }
}
