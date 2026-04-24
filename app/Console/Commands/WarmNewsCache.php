<?php

namespace App\Console\Commands;

use App\Services\KiteNewsService;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Cache;

#[Signature('news:warm-cache')]
#[Description('Pre-fetch and cache all news categories from Kite')]
class WarmNewsCache extends Command
{
    public function handle(KiteNewsService $news): int
    {
        $this->info('Clearing stale news cache...');

        $categoryMap = $news->getCategoryMap();

        if (empty($categoryMap)) {
            $this->error('Failed to fetch categories from Kite.');

            return self::FAILURE;
        }

        $this->info(sprintf('Warming %d categories...', count($categoryMap)));

        $bar = $this->output->createProgressBar(count($categoryMap));
        $bar->start();

        $failed = 0;

        foreach ($categoryMap as $slug => $file) {
            Cache::forget('kite:stories:'.md5($file));

            $data = $news->getCategoryStories($file);

            if (empty($data['clusters'])) {
                $this->newLine();
                $this->warn("  No stories for: {$slug}");
                $failed++;
            }

            $bar->advance();
        }

        $bar->finish();
        $this->newLine(2);

        $warmed = count($categoryMap) - $failed;
        $this->info("Done. {$warmed} categories warmed, {$failed} empty.");

        return $failed > 0 ? self::FAILURE : self::SUCCESS;
    }
}
