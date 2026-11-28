<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class AdminUserSeeder extends Seeder
{
    public function run(): void
    {
        $email = env('ADMIN_EMAIL');
        $password = env('ADMIN_PASSWORD');

        if (!$email || !$password) {
            throw new \RuntimeException(
                'ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env'
            );
        }

        User::updateOrCreate(
            ['email' => $email],
            [
                'name' => 'System Admin',
                'password' => $password,
                'role' => 'admin',
            ]
        );
    }
}
