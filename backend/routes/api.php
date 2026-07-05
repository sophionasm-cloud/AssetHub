<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\StockController;
use App\Http\Controllers\PortfolioController;
use Illuminate\Support\Facades\Route;

/**
 * PUBLIC ROUTES - No authentication required
 */

// Authentication Routes
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/auth/login', [AuthController::class, 'login']);

// Stock Routes - Read Only
Route::get('/stocks', [StockController::class, 'index']);
Route::get('/stocks/{id}', [StockController::class, 'show']);


/**
 * PROTECTED ROUTES - Authentication required (Sanctum)
 */

Route::middleware('auth:sanctum')->group(function () {
    
    // Auth Routes
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    
    // Portfolio Routes
    Route::get('/portfolio', [PortfolioController::class, 'getPortfolio']);
    Route::get('/portfolio/holdings', [PortfolioController::class, 'getHoldings']);
    Route::get('/portfolio/transactions', [PortfolioController::class, 'getTransactions']);
    Route::post('/portfolio/buy', [PortfolioController::class, 'buyStock']);
    Route::post('/portfolio/sell', [PortfolioController::class, 'sellStock']);
    
});
