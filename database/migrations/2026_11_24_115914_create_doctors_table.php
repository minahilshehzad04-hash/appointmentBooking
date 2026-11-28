
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('doctors', function (Blueprint $table) {
            $table->id();

            // Link doctor to users table
            $table->foreignId('user_id')
                  ->unique()
                  ->constrained('users')
                  ->cascadeOnDelete();

            // Professional information
            $table->string('qualification')->nullable();
            $table->string('specialization')->nullable();
            $table->integer('experience_years')->default(0);
            $table->string('license_number')->nullable()->unique();

            // Consultation details
            $table->decimal('consultation_fee', 10, 2)->default(0);
            $table->string('clinic_address')->nullable();
            $table->text('bio')->nullable();

            // Admin approval
            $table->string('approval_status')->default('pending');

            $table->timestamps();

            $table->index('approval_status');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('doctors');
    }
};
