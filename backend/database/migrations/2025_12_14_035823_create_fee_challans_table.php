<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('fee_challans', function (Blueprint $table) {
            $table->id();
            $table->string('challan_no')->unique(); // Unique Bill ID (e.g. CH-2025-0001)
            
            // Relationships
            $table->foreignId('student_id')->constrained('student_profiles')->onDelete('cascade');
            $table->foreignId('school_class_id')->constrained('school_classes')->onDelete('cascade');
            
            // Period Info
            $table->string('fee_month'); // e.g., "October 2025"
            $table->string('academic_year')->nullable(); // e.g., "2025-2026"
            $table->date('issue_date');
            $table->date('due_date');
            
            // Financials
            // fee_details stores the snapshot: {"Tuition": 5000, "Lab": 200, "Arrears": 1000}
            $table->json('fee_details')->nullable(); 
            $table->decimal('total_amount', 10, 2);
            $table->decimal('paid_amount', 10, 2)->default(0);
            $table->decimal('arrears', 10, 2)->default(0); // Previous unpaid balance
            $table->decimal('fine', 10, 2)->default(0);    // Late fee if applicable
            
            $table->enum('status', ['unpaid', 'partial', 'paid', 'overdue'])->default('unpaid');
            
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('fee_challans');
    }
};