<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::create('fee_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('fee_challan_id')->constrained('fee_challans')->onDelete('cascade');
            
            $table->decimal('amount_paid', 10, 2);
            $table->date('payment_date');
            
            // Cash, Bank Transfer, Online, Cheque
            $table->string('payment_method')->default('Cash'); 
            $table->string('transaction_id')->nullable(); // For Bank/Online payments
            
            $table->string('remarks')->nullable();
            $table->foreignId('collected_by')->nullable()->constrained('users'); // Admin/Accountant ID
            
            $table->timestamps();
        });
    }

    public function down()
    {
        Schema::dropIfExists('fee_payments');
    }
};