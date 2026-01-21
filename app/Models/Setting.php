<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Setting extends Model
{
    protected $fillable = [
        'temp_threshold',
        'smoke_threshold',
        'fire_threshold',
    ];
}
