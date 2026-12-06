<?php

namespace Database\Factories;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Product>
 */
class ProductFactory extends Factory
{
    public function definition(): array
    {
        $name = 'Oleh-Oleh ' . ucwords(fake()->unique()->words(2, true));

        return [
            'category_id' => Category::factory(),
            'name' => $name,
            'slug' => Str::slug($name) . '-' . fake()->unique()->numberBetween(100, 9999),
            'sku' => 'DBG-' . strtoupper(Str::random(6)),
            'short_description' => fake()->sentence(),
            'description' => fake()->paragraph(),
            'price' => fake()->numberBetween(25, 250) * 1000,
            'discount_price' => null,
            'stock' => 25,
            'low_stock_threshold' => 5,
            'weight' => 300,
            'main_image' => config('store_media.fallback_image'),
            'is_active' => true,
            'is_featured' => false,
            'sold_count' => 0,
        ];
    }
}
