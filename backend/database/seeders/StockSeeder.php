<?php

namespace Database\Seeders;

use App\Models\Stock;
use Illuminate\Database\Seeder;

class StockSeeder extends Seeder
{
    public function run(): void
    {
        Stock::create([
            'code' => 'ETHIO',
            'name' => 'Ethio Telecom',
            'current_price' => 450.00,
            'description' => 'Ethiopian Telecommunications'
        ]);

        Stock::create([
            'code' => 'EAIRL',
            'name' => 'Ethiopian Airlines',
            'current_price' => 320.75,
            'description' => 'African Leading Airline'
        ]);

        Stock::create([
            'code' => 'CBE',
            'name' => 'Commercial Bank of Ethiopia',
            'current_price' => 280.50,
            'description' => 'Leading Ethiopian Bank'
        ]);

        Stock::create([
            'code' => 'DASHEN',
            'name' => 'Dashen Bank',
            'current_price' => 195.25,
            'description' => 'Private Bank Ethiopia'
        ]);

        Stock::create([
            'code' => 'AWASH',
            'name' => 'Awash Bank',
            'current_price' => 165.00,
            'description' => 'Finance and Banking'
        ]);

        Stock::create([
            'code' => 'ADDIS',
            'name' => 'Addis Tech Hub',
            'current_price' => 125.50,
            'description' => 'Ethiopian Tech Startup'
        ]);
    }
}