<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Schema::table('sensors_logs', function (Blueprint $table) {
        //     $table->renameColumn('humidity', 'smoke_level');
        //     $table->renameColumn('humidity_status', 'smoke_status');
        // });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Schema::table('sensors_logs', function (Blueprint $table) {
        //     $table->renameColumn('smoke_level', 'humidity');
        //     $table->renameColumn('smoke_status', 'humidity_status');
        // });
    }
};
