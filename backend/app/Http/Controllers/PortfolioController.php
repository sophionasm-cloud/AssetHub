<?php

namespace App\Http\Controllers;

use App\Models\Stock;
use App\Models\Holding;
use App\Models\Transaction;
use Illuminate\Http\Request;

class PortfolioController extends Controller
{
    /**
     * Get user's portfolio stats
     * GET /api/portfolio
     */
    public function getPortfolio(Request $request)
    {
        $portfolio = $request->user()->portfolio;
        
        if (!$portfolio) {
            return response()->json(['message' => 'Portfolio not found'], 404);
        }

        return response()->json($portfolio);
    }

    /**
     * Get all user holdings with stock details
     * GET /api/portfolio/holdings
     */
    public function getHoldings(Request $request)
    {
        $portfolio = $request->user()->portfolio;
        
        if (!$portfolio) {
            return response()->json(['message' => 'Portfolio not found'], 404);
        }

        $holdings = $portfolio->holdings()->with('stock')->get();
        return response()->json($holdings);
    }

    /**
     * Get all user transactions
     * GET /api/portfolio/transactions
     */
    public function getTransactions(Request $request)
    {
        $portfolio = $request->user()->portfolio;
        
        if (!$portfolio) {
            return response()->json(['message' => 'Portfolio not found'], 404);
        }

        $transactions = $portfolio->transactions()
            ->with('stock')
            ->orderBy('created_at', 'desc')
            ->get();
            
        return response()->json($transactions);
    }

    /**
     * Buy stocks
     * POST /api/portfolio/buy
     */
    public function buyStock(Request $request)
    {
        $validated = $request->validate([
            'stock_id' => 'required|exists:stocks,id',
            'quantity' => 'required|integer|min:1'
        ]);

        $stock = Stock::find($validated['stock_id']);
        $portfolio = $request->user()->portfolio;
        $totalCost = $stock->current_price * $validated['quantity'];

        // Check if user has enough balance
        if ($portfolio->balance < $totalCost) {
            return response()->json([
                'message' => 'Insufficient balance',
                'required' => $totalCost,
                'available' => $portfolio->balance
            ], 400);
        }

        // Create transaction record
        $transaction = Transaction::create([
            'portfolio_id' => $portfolio->id,
            'stock_id' => $stock->id,
            'type' => 'buy',
            'quantity' => $validated['quantity'],
            'price_per_unit' => $stock->current_price,
            'total_cost' => $totalCost
        ]);

        // Update or create holding
        $holding = Holding::where('portfolio_id', $portfolio->id)
            ->where('stock_id', $stock->id)
            ->first();

        if ($holding) {
            // User already owns this stock - increase quantity
            $holding->quantity += $validated['quantity'];
            $holding->save();
        } else {
            // New holding
            Holding::create([
                'portfolio_id' => $portfolio->id,
                'stock_id' => $stock->id,
                'quantity' => $validated['quantity'],
                'purchase_price' => $stock->current_price
            ]);
        }

        // Update portfolio balance and total value
        $portfolio->balance -= $totalCost;
        $portfolio->total_value = $this->calculatePortfolioValue($portfolio);
        $portfolio->save();

        return response()->json([
            'message' => 'Purchase successful',
            'transaction' => $transaction->load('stock'),
            'portfolio' => $portfolio
        ], 201);
    }

    /**
     * Sell stocks
     * POST /api/portfolio/sell
     */
    public function sellStock(Request $request)
    {
        $validated = $request->validate([
            'stock_id' => 'required|exists:stocks,id',
            'quantity' => 'required|integer|min:1'
        ]);

        $stock = Stock::find($validated['stock_id']);
        $portfolio = $request->user()->portfolio;
        
        // Check if user owns this stock
        $holding = Holding::where('portfolio_id', $portfolio->id)
            ->where('stock_id', $stock->id)
            ->first();

        if (!$holding || $holding->quantity < $validated['quantity']) {
            return response()->json([
                'message' => 'Insufficient holdings',
                'requested' => $validated['quantity'],
                'available' => $holding ? $holding->quantity : 0
            ], 400);
        }

        $totalValue = $stock->current_price * $validated['quantity'];

        // Create transaction record
        $transaction = Transaction::create([
            'portfolio_id' => $portfolio->id,
            'stock_id' => $stock->id,
            'type' => 'sell',
            'quantity' => $validated['quantity'],
            'price_per_unit' => $stock->current_price,
            'total_cost' => $totalValue
        ]);

        // Update holding
        $holding->quantity -= $validated['quantity'];
        
        if ($holding->quantity <= 0) {
            // Delete holding if user no longer owns any
            $holding->delete();
        } else {
            // Save updated holding
            $holding->save();
        }

        // Update portfolio balance and total value
        $portfolio->balance += $totalValue;
        $portfolio->total_value = $this->calculatePortfolioValue($portfolio);
        $portfolio->save();

        return response()->json([
            'message' => 'Sale successful',
            'transaction' => $transaction->load('stock'),
            'portfolio' => $portfolio
        ], 201);
    }

    /**
     * Helper: Calculate total portfolio value
     * (Cash balance + Holdings value)
     */
    private function calculatePortfolioValue($portfolio)
    {
        $holdingsValue = $portfolio->holdings()
            ->with('stock')
            ->get()
            ->sum(function ($holding) {
                return $holding->quantity * $holding->stock->current_price;
            });

        return $portfolio->balance + $holdingsValue;
    }
}
