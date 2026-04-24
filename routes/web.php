<?php

use App\Http\Controllers\NewsController;
use Illuminate\Support\Facades\Route;
use Laravel\Fortify\Features;

Route::get('/', [NewsController::class, 'index'])->name('home');
Route::get('/api/news/{slug}', [NewsController::class, 'stories'])->name('news.stories');

Route::inertia('/welcome', 'Welcome', [
    'canRegister' => Features::enabled(Features::registration()),
])->name('welcome');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'Dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
