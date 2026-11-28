
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointments', function (Blueprint $table) {
            $table->id();

            // Patient who booked the appointment
            $table->foreignId('patient_id')
                  ->constrained('users')
                  ->cascadeOnDelete();

            // Doctor receiving the appointment
            $table->foreignId('doctor_id')
                  ->constrained('doctors')
                  ->cascadeOnDelete();

            // Selected time slot
            $table->foreignId('time_slot_id')
                  ->constrained('time_slots')
                  ->restrictOnDelete();

            $table->text('reason')->nullable();

            $table->string('status')->default('pending');
            // pending, accepted, rejected, cancelled, completed

            $table->text('doctor_notes')->nullable();

            $table->timestamps();

            $table->index(['doctor_id', 'status']);
            $table->index(['patient_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointments');
    }
};
