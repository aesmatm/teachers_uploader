<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;

class MarkMigrationsAsRun extends Command
{
    protected $signature = 'migrate:mark-run {migration}';
    protected $description = 'Mark a migration as run without executing it';

    public function handle()
    {
        $migration = $this->argument('migration');
        
        // Get the latest batch number
        $latestBatch = DB::table('migrations')->max('batch') ?? 0;
        $newBatch = $latestBatch + 1;

        // Check if migration already exists
        $exists = DB::table('migrations')->where('migration', $migration)->exists();
        
        if ($exists) {
            $this->info("Migration {$migration} is already marked as run.");
            return 0;
        }

        // Insert migration record
        DB::table('migrations')->insert([
            'migration' => $migration,
            'batch' => $newBatch,
        ]);

        $this->info("Migration {$migration} marked as run (batch {$newBatch}).");
        return 0;
    }
}

