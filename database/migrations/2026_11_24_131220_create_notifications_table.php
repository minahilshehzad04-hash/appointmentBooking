<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            $table->foreignId('user_id')
                ->nullable()
                ->constrained('users')
                ->cascadeOnDelete();

            $table->string('title')->nullable();
            $table->text('message')->nullable();
            $table->string('type')->nullable();
            $table->boolean('is_read')->default(false);

            // Create index only after adding is_read
            $table->index(
                ['user_id', 'is_read'],
                'notifications_user_id_is_read_index'
            );
        });
    }

    public function down(): void
    {
        Schema::table('notifications', function (Blueprint $table) {
            $table->dropIndex('notifications_user_id_is_read_index');
            $table->dropForeign(['user_id']);

            $table->dropColumn([
                'user_id',
                'title',
                'message',
                'type',
                'is_read',
            ]);
        });
    }
};
