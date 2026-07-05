<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Portfolio extends Model
{
    protected $fillable = ['user_id', 'balance', 'total_value'];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function holdings()
    {
        return $this->hasMany(Holding::class);
    }

    public function transactions()
    {
        return $this->hasMany(Transaction::class);
    }
}