<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private const OLD_APPAREL_IMAGE = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=1200&q=80';

    private const NEW_APPAREL_IMAGE = 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80';

    private const OLD_ACCESSORY_IMAGE = 'https://images.unsplash.com/photo-1606744824163-985d376605aa?auto=format&fit=crop&w=1200&q=80';

    private const NEW_ACCESSORY_IMAGE = 'https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=1200&q=80';

    private const OLD_HERO_IMAGE = 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1200&q=80';

    public function up(): void
    {
        DB::table('categories')
            ->where('slug', 'baju-kaos-bali')
            ->where('image', self::OLD_APPAREL_IMAGE)
            ->update(['image' => self::NEW_APPAREL_IMAGE]);

        DB::table('categories')
            ->where('slug', 'kipas-aksesoris-bali')
            ->where('image', self::OLD_ACCESSORY_IMAGE)
            ->update(['image' => self::NEW_ACCESSORY_IMAGE]);

        DB::table('products')
            ->where('sku', 'DBG-BJU-001')
            ->where('main_image', self::OLD_APPAREL_IMAGE)
            ->update(['main_image' => self::NEW_APPAREL_IMAGE]);

        DB::table('products')
            ->where('sku', 'DBG-KPS-001')
            ->where('main_image', self::OLD_ACCESSORY_IMAGE)
            ->update(['main_image' => self::NEW_ACCESSORY_IMAGE]);

        DB::table('banners')
            ->where('position', 'hero')
            ->where('sort_order', 1)
            ->where('image', self::OLD_HERO_IMAGE)
            ->update(['image' => self::NEW_APPAREL_IMAGE]);
    }

    public function down(): void
    {
        DB::table('categories')
            ->where('slug', 'baju-kaos-bali')
            ->where('image', self::NEW_APPAREL_IMAGE)
            ->update(['image' => self::OLD_APPAREL_IMAGE]);

        DB::table('categories')
            ->where('slug', 'kipas-aksesoris-bali')
            ->where('image', self::NEW_ACCESSORY_IMAGE)
            ->update(['image' => self::OLD_ACCESSORY_IMAGE]);

        DB::table('products')
            ->where('sku', 'DBG-BJU-001')
            ->where('main_image', self::NEW_APPAREL_IMAGE)
            ->update(['main_image' => self::OLD_APPAREL_IMAGE]);

        DB::table('products')
            ->where('sku', 'DBG-KPS-001')
            ->where('main_image', self::NEW_ACCESSORY_IMAGE)
            ->update(['main_image' => self::OLD_ACCESSORY_IMAGE]);

        DB::table('banners')
            ->where('position', 'hero')
            ->where('sort_order', 1)
            ->where('image', self::NEW_APPAREL_IMAGE)
            ->update(['image' => self::OLD_HERO_IMAGE]);
    }
};
