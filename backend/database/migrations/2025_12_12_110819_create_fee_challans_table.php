<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::create('fee_challans', function (Blueprint $table) {
            $table->id();
            // Links to your existing students table (student_profiles)
            $table->foreignId('student_id')->constrained('student_profiles')->onDelete('cascade');
            
            $table->decimal('amount_payable', 10, 2);
            $table->date('due_date');
            $table->string('generated_month'); // e.g., "Dec-2025"
            $table->enum('status', ['paid', 'unpaid', 'partial', 'late'])->default('unpaid');
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('fee_challans');
    }
};
