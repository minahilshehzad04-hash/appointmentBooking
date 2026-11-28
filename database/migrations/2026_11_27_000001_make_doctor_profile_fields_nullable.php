<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('doctors', function (Blueprint $table) {
            $table->string('qualification')->nullable()->change();
            $table->string('specialization')->nullable()->change();
        });
    }

    public function down(): void
    {
        DB::table('doctors')->whereNull('qualification')->update(['qualification' => '']);
        DB::table('doctors')->whereNull('specialization')->update(['specialization' => '']);

        Schema::table('doctors', function (Blueprint $table) {
            $table->string('qualification')->nullable(false)->change();
            $table->string('specialization')->nullable(false)->change();
        });
    }
};
