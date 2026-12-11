<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('addresses', function (Blueprint $table) {
            $table->char('province_code', 2)->nullable()->after('province');
            $table->char('city_code', 4)->nullable()->after('city');
            $table->char('district_code', 7)->nullable()->after('district');
            $table->string('village')->nullable()->after('district_code');
            $table->char('village_code', 10)->nullable()->after('village');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('addresses', function (Blueprint $table) {
            $table->dropColumn([
                'province_code',
                'city_code',
                'district_code',
                'village',
                'village_code',
            ]);
        });
    }
};
