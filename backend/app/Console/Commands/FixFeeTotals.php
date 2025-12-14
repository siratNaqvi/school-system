<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;

class FixFeeTotals extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'fix:fee-totals';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Recalculate total_amount for all fee challans based on fee_details';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('Starting fee total synchronization...');

        $challans = \App\Models\FeeChallan::all();
        $bar = $this->output->createProgressBar(count($challans));
        $bar->start();

        foreach ($challans as $challan) {
            // detailed saving logic handled by model event
            $challan->save();
            $bar->advance();
        }

        $bar->finish();
        $this->newLine();
        $this->info('All fee totals have been synchronized.');
    }
}
