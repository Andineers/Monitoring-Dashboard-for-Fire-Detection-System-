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
        Schema::create('sensors_logs', function (Blueprint $table) {
            $table->id();
            $table->decimal('temperature', 8, 2)->nullable();
            $table->string('temperature_status')->nullable();
            $table->decimal('humidity', 8, 2)->nullable();
            $table->string('humidity_status')->nullable();
            $table->decimal('fire_level', 8, 2)->nullable();
            $table->string('fire_status')->nullable();
            $table->timestamp('fetched_at')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('sensors_logs');
    }
};
