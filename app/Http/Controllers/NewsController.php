<?php

namespace App\Http\Controllers;

use App\Services\KiteNewsService;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class NewsController extends Controller
{
    public function __construct(private KiteNewsService $news) {}

    public function index(): Response
    {
        $data = $this->news->getCategories();

        $categories = collect($data['categories'] ?? [])
            ->map(fn (array $cat) => [
                'name' => $cat['name'],
                'slug' => $this->news->slugify($cat['name']),
                'file' => $cat['file'],
            ])
            ->values()
            ->all();

        return Inertia::render('News/Index', [
            'categories' => $categories,
            'timestamp' => $data['timestamp'] ?? 0,
        ]);
    }

    public function stories(string $slug): JsonResponse
    {
        $map = $this->news->getCategoryMap();

        if (! isset($map[$slug])) {
            return response()->json(['error' => 'Category not found'], 404);
        }

        $data = $this->news->getCategoryStories($map[$slug]);

        return response()->json($data);
    }
}
