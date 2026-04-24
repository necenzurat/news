<?php

namespace App\Services;

use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;

class KiteNewsService
{
    private const BASE_URL = 'https://kite.kagi.com';

    private const CACHE_TTL = 900; // 15 minutes

    /**
     * @return array{timestamp: int, categories: array<int, array{name: string, file: string}>}
     */
    public function getCategories(): array
    {
        return Cache::remember('kite:categories', self::CACHE_TTL, function () {
            $response = Http::timeout(10)->get(self::BASE_URL.'/kite.json');

            if ($response->failed()) {
                return ['timestamp' => 0, 'categories' => []];
            }

            return $response->json();
        });
    }

    /**
     * @return array{category: string, timestamp: int, read: int, clusters: array<int, mixed>}
     */
    public function getCategoryStories(string $filename): array
    {
        $cacheKey = 'kite:stories:'.md5($filename);

        return Cache::remember($cacheKey, self::CACHE_TTL, function () use ($filename) {
            $response = Http::timeout(15)
                ->withOptions(['decode_content' => true])
                ->get(self::BASE_URL.'/'.$filename);

            if ($response->failed()) {
                return ['category' => '', 'timestamp' => 0, 'read' => 0, 'clusters' => []];
            }

            return json_decode($response->body(), true, 512, JSON_INVALID_UTF8_IGNORE | JSON_INVALID_UTF8_SUBSTITUTE) ?? [
                'category' => '',
                'timestamp' => 0,
                'read' => 0,
                'clusters' => [],
            ];
        });
    }

    /**
     * @return array<string, string>
     */
    public function getCategoryMap(): array
    {
        $data = $this->getCategories();
        $map = [];

        foreach ($data['categories'] ?? [] as $cat) {
            $slug = $this->slugify($cat['name']);
            $map[$slug] = $cat['file'];
        }

        return $map;
    }

    public function slugify(string $name): string
    {
        return strtolower(
            trim(
                (string) preg_replace('/[^a-z0-9]+/i', '-', $name),
                '-'
            )
        );
    }
}
