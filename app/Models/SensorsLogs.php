<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SensorsLogs extends Model
{
    //

    protected $fillable = [
        'temperature',
        'temperature_status',
        'smoke_level',
        'smoke_status',
        'fire_level',
        'fire_status',
        'fetched_at'
    ];

    protected $casts = [
        'temperature' => 'float',
        'smoke_level' => 'float',
        'fire_level' => 'float',
        'fetched_at' => 'datetime',
    ];
}
