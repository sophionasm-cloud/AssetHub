<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Stock extends Model
{
    protected $fillable = ['code', 'name', 'current_price', 'description'];

    public function holdings()
    {
        return $this->hasMany(Holding::class);
    }

    public function transactions()
    {
        return $this->hasMany(Transaction::class);
    }
}