<?php

use App\Services\KiteNewsService;
use Illuminate\Support\Facades\Cache;

test('warm cache command fetches all categories', function () {
    $service = Mockery::mock(KiteNewsService::class);

    $service->shouldReceive('getCategoryMap')
        ->once()
        ->andReturn([
            'world' => 'world.json',
            'tech' => 'tech.json',
        ]);

    $service->shouldReceive('getCategoryStories')
        ->with('world.json')
        ->once()
        ->andReturn(['category' => 'World', 'timestamp' => 1, 'read' => 5, 'clusters' => [['title' => 'Test']]]);

    $service->shouldReceive('getCategoryStories')
        ->with('tech.json')
        ->once()
        ->andReturn(['category' => 'Tech', 'timestamp' => 1, 'read' => 3, 'clusters' => [['title' => 'Test2']]]);

    app()->instance(KiteNewsService::class, $service);

    Cache::shouldReceive('forget')->twice();

    $this->artisan('news:warm-cache')
        ->expectsOutputToContain('Warming 2 categories')
        ->expectsOutputToContain('2 categories warmed')
        ->assertSuccessful();
});

test('warm cache command reports failure when categories empty', function () {
    $service = Mockery::mock(KiteNewsService::class);

    $service->shouldReceive('getCategoryMap')
        ->once()
        ->andReturn([]);

    app()->instance(KiteNewsService::class, $service);

    $this->artisan('news:warm-cache')
        ->expectsOutputToContain('Failed to fetch categories')
        ->assertFailed();
});
