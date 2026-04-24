<?php

use App\Services\KiteNewsService;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

test('homepage renders News/Index with categories', function () {
    Http::fake([
        'kite.kagi.com/kite.json' => Http::response([
            'timestamp' => 1000000,
            'categories' => [
                ['name' => 'World', 'file' => 'world.json'],
                ['name' => 'Technology', 'file' => 'tech.json'],
            ],
        ]),
    ]);

    Cache::flush();

    $response = $this->get('/');

    $response->assertStatus(200);
    $response->assertInertia(fn ($page) => $page
        ->component('News/Index')
        ->has('categories', 2)
        ->where('categories.0.name', 'World')
        ->where('categories.0.slug', 'world')
        ->where('categories.1.name', 'Technology')
        ->where('categories.1.slug', 'technology')
        ->has('timestamp')
    );
});

test('stories API returns category data', function () {
    Http::fake([
        'kite.kagi.com/kite.json' => Http::response([
            'timestamp' => 1000000,
            'categories' => [
                ['name' => 'World', 'file' => 'world.json'],
            ],
        ]),
        'kite.kagi.com/world.json' => Http::response([
            'category' => 'World',
            'timestamp' => 1000000,
            'read' => 100,
            'clusters' => [
                [
                    'cluster_number' => 1,
                    'category' => 'Politics',
                    'title' => 'Test Story',
                    'short_summary' => 'A test summary',
                    'articles' => [],
                ],
            ],
        ]),
    ]);

    Cache::flush();

    $response = $this->getJson('/api/news/world');

    $response->assertStatus(200);
    $response->assertJsonPath('category', 'World');
    $response->assertJsonCount(1, 'clusters');
    $response->assertJsonPath('clusters.0.title', 'Test Story');
});

test('stories API returns 404 for unknown category', function () {
    Http::fake([
        'kite.kagi.com/kite.json' => Http::response([
            'timestamp' => 1000000,
            'categories' => [
                ['name' => 'World', 'file' => 'world.json'],
            ],
        ]),
    ]);

    Cache::flush();

    $response = $this->getJson('/api/news/nonexistent');

    $response->assertStatus(404);
});

test('KiteNewsService slugifies category names correctly', function () {
    $service = new KiteNewsService;

    expect($service->slugify('World'))->toBe('world');
    expect($service->slugify('USA'))->toBe('usa');
    expect($service->slugify('Bay Area'))->toBe('bay-area');
    expect($service->slugify('USA | Texas'))->toBe('usa-texas');
    expect($service->slugify('3D Printing'))->toBe('3d-printing');
    expect($service->slugify('Linux & OSS'))->toBe('linux-oss');
});

test('stories are cached after first fetch', function () {
    Http::fake([
        'kite.kagi.com/kite.json' => Http::response([
            'timestamp' => 1000000,
            'categories' => [
                ['name' => 'World', 'file' => 'world.json'],
            ],
        ]),
        'kite.kagi.com/world.json' => Http::response([
            'category' => 'World',
            'timestamp' => 1000000,
            'read' => 50,
            'clusters' => [],
        ]),
    ]);

    Cache::flush();

    $this->getJson('/api/news/world')->assertStatus(200);
    $this->getJson('/api/news/world')->assertStatus(200);

    Http::assertSentCount(2);
});
