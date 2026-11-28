<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\UserController;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/contact',function(){
    return view('contact');
});

Route::get('/user',[UserController::class,'index']);
Route::get('/about', [UserController::class, 'showAbout'])
    ->middleware('ageCheck');
