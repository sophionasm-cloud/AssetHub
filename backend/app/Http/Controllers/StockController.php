<?php

namespace App\Http\Controllers;

use App\Models\Stock;

class StockController extends Controller
{
    // Get all stocks
    public function index()
    {
        return response()->json(Stock::all());
    }

    // Get single stock
    public function show($id)
    {
        $stock = Stock::find($id);
        
        if (!$stock) {
            return response()->json(['message' => 'Stock not found'], 404);
        }
        
        return response()->json($stock);
    }
}