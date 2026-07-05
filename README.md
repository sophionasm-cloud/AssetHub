---

# AssetHub — Ethiopian Stock Trading Platform

## What It Is
A web app for Ethiopian investors to buy, sell, and track stocks in Ethiopian Birr (ETB).

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Vue 3 + Vite + Tailwind CSS + Pinia |
| **Backend** | Laravel + Sanctum + MySQL |
| **Charts** | ApexCharts |
| **Icons** | Lucide Vue |

---

## Project Structure

```
frontend/
├── src/
│   ├── views/        # Pages (Login, Dashboard, Stocks, etc.)
│   ├── components/   # Reusable UI (Navbar, Charts, Trading Panel)
│   ├── stores/       # Pinia state (auth, stocks, portfolio)
│   ├── services/     # API calls to backend
│   ├── router/       # Page routes
│   └── i18n/         # English + Amharic translations
└── package.json

backend/
├── app/Http/Controllers/
│   ├── AuthController.php
│   ├── StockController.php
│   └── PortfolioController.php   # ← You need to create this
├── app/Models/
│   ├── User.php
│   ├── Stock.php
│   ├── Portfolio.php
│   ├── Holding.php
│   └── Transaction.php
├── routes/api.php
└── database/migrations/
```

---

## Quick Start

### 1. Backend (Laravel)

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate

# Edit .env — set your database credentials
# DB_DATABASE=assethub
# DB_USERNAME=root
# DB_PASSWORD=yourpassword

php artisan migrate
php artisan serve          # Runs on http://localhost:8000
```

### 2. Frontend (Vue 3)

```bash
cd frontend
npm install
npm run dev                # Runs on http://localhost:5173
```

---

## API Endpoints

### Already Working
| Method | Endpoint | What It Does |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Get login token |
| GET | `/api/auth/me` | Get current user |
| GET | `/api/stocks` | List all stocks |
| GET | `/api/stocks/{id}` | Get one stock |

### You Must Add These 5
| Method | Endpoint | What It Does |
|--------|----------|-------------|
| GET | `/api/portfolio` | Get user's cash balance & total value |
| GET | `/api/portfolio/holdings` | Get stocks user owns |
| GET | `/api/portfolio/transactions` | Get buy/sell history |
| POST | `/api/portfolio/buy` | Buy stock `{stock_id, quantity}` |
| POST | `/api/portfolio/sell` | Sell stock `{stock_id, quantity}` |

---

## Database Tables

| Table | Purpose |
|-------|---------|
| `users` | Accounts (investors + admins) |
| `stocks` | Available stocks (code, name, price) |
| `portfolios` | User's cash balance |
| `holdings` | Stocks user owns (quantity, purchase price) |
| `transactions` | Buy/sell history |

---

## Laravel: Add PortfolioController

Create `app/Http/Controllers/PortfolioController.php`:

```php
<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Stock;
use App\Models\Holding;
use App\Models\Transaction;

class PortfolioController extends Controller
{
    // GET /api/portfolio
    public function getPortfolio(Request $request)
    {
        return response()->json($request->user()->portfolio);
    }

    // GET /api/portfolio/holdings
    public function getHoldings(Request $request)
    {
        $holdings = $request->user()->portfolio
            ->holdings()->with('stock')->get();
        return response()->json($holdings);
    }

    // GET /api/portfolio/transactions
    public function getTransactions(Request $request)
    {
        $transactions = $request->user()->portfolio
            ->transactions()->with('stock')
            ->orderBy('created_at', 'desc')->get();
        return response()->json($transactions);
    }

    // POST /api/portfolio/buy
    public function buyStock(Request $request)
    {
        $validated = $request->validate([
            'stock_id' => 'required|exists:stocks,id',
            'quantity' => 'required|integer|min:1'
        ]);

        $stock = Stock::find($validated['stock_id']);
        $portfolio = $request->user()->portfolio;
        $totalCost = $stock->current_price * $validated['quantity'];

        if ($portfolio->balance < $totalCost) {
            return response()->json(['message' => 'Insufficient balance'], 400);
        }

        // Record transaction
        Transaction::create([
            'portfolio_id' => $portfolio->id,
            'stock_id' => $stock->id,
            'type' => 'buy',
            'quantity' => $validated['quantity'],
            'price_per_unit' => $stock->current_price,
            'total_cost' => $totalCost
        ]);

        // Update or create holding
        $holding = Holding::where('portfolio_id', $portfolio->id)
            ->where('stock_id', $stock->id)->first();

        if ($holding) {
            $holding->quantity += $validated['quantity'];
            $holding->save();
        } else {
            Holding::create([
                'portfolio_id' => $portfolio->id,
                'stock_id' => $stock->id,
                'quantity' => $validated['quantity'],
                'purchase_price' => $stock->current_price
            ]);
        }

        // Update balance
        $portfolio->balance -= $totalCost;
        $portfolio->save();

        return response()->json([
            'message' => 'Purchase successful',
            'portfolio' => $portfolio
        ], 201);
    }

    // POST /api/portfolio/sell
    public function sellStock(Request $request)
    {
        $validated = $request->validate([
            'stock_id' => 'required|exists:stocks,id',
            'quantity' => 'required|integer|min:1'
        ]);

        $stock = Stock::find($validated['stock_id']);
        $portfolio = $request->user()->portfolio;
        $holding = Holding::where('portfolio_id', $portfolio->id)
            ->where('stock_id', $stock->id)->first();

        if (!$holding || $holding->quantity < $validated['quantity']) {
            return response()->json(['message' => 'Insufficient holdings'], 400);
        }

        $totalValue = $stock->current_price * $validated['quantity'];

        // Record transaction
        Transaction::create([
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
            $holding->delete();
        } else {
            $holding->save();
        }

        // Update balance
        $portfolio->balance += $totalValue;
        $portfolio->save();

        return response()->json([
            'message' => 'Sale successful',
            'portfolio' => $portfolio
        ], 201);
    }
}
```

---

## Add Routes

In `routes/api.php`, add inside the `auth:sanctum` group:

```php
Route::get('/portfolio', [PortfolioController::class, 'getPortfolio']);
Route::get('/portfolio/holdings', [PortfolioController::class, 'getHoldings']);
Route::get('/portfolio/transactions', [PortfolioController::class, 'getTransactions']);
Route::post('/portfolio/buy', [PortfolioController::class, 'buyStock']);
Route::post('/portfolio/sell', [PortfolioController::class, 'sellStock']);
```

---

## Model Relationships

**User.php:**
```php
public function portfolio()
{
    return $this->hasOne(Portfolio::class);
}

// Auto-create portfolio when user registers
protected static function booted()
{
    static::created(function ($user) {
        $user->portfolio()->create([
            'balance' => 10000,
            'total_value' => 10000
        ]);
    });
}
```

**Portfolio.php:**
```php
protected $fillable = ['user_id', 'balance', 'total_value'];

public function user() { return $this->belongsTo(User::class); }
public function holdings() { return $this->hasMany(Holding::class); }
public function transactions() { return $this->hasMany(Transaction::class); }
```

**Holding.php:**
```php
protected $fillable = ['portfolio_id', 'stock_id', 'quantity', 'purchase_price'];

public function portfolio() { return $this->belongsTo(Portfolio::class); }
public function stock() { return $this->belongsTo(Stock::class); }
```

**Transaction.php:**
```php
protected $fillable = ['portfolio_id', 'stock_id', 'type', 'quantity', 'price_per_unit', 'total_cost'];

public function portfolio() { return $this->belongsTo(Portfolio::class); }
public function stock() { return $this->belongsTo(Stock::class); }
```

---

## Features

| Feature | Status |
|---------|--------|
| Register / Login | ✅ Working |
| Browse stocks | ✅ Working |
| Stock charts | ✅ Working |
| **Buy stock** | 🔴 Add `POST /api/portfolio/buy` |
| **Sell stock** | 🔴 Add `POST /api/portfolio/sell` |
| **View portfolio** | 🔴 Add `GET /api/portfolio` + holdings |
| **Transaction history** | 🔴 Add `GET /api/portfolio/transactions` |
| Watchlist | ✅ Frontend only (localStorage) |
| Admin panel | ✅ Frontend ready |
| English + Amharic | ✅ Working |
| Dark theme | ✅ Working |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `Failed to resolve import` | Use `./folder/index.js` not `./folder` |
| CORS errors | Add `http://localhost:5173` to Laravel `config/cors.php` |
| 401 Unauthorized | Check `Authorization: Bearer {token}` header |
| Admin page blank | Remove `data-aos` from page root div |
| Charts not showing | Run `npm install` again |

---

## Deploy

**Frontend:**
```bash
npm run build
# Upload `dist/` folder to Vercel/Netlify
```

**Backend:**
```bash
php artisan migrate --force
php artisan optimize
```

---

**Built for Ethiopian investors. 🇪🇹 Invest smart, track growth.**