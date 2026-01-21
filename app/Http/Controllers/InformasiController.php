<?php

namespace App\Http\Controllers;

use Inertia\Inertia;

class InformasiController extends Controller
{
    public static function index()
    {
        return Inertia::render("informasi/Index");
    }
}
