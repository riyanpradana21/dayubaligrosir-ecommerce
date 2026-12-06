<?php

namespace Database\Seeders;

use App\Models\Address;
use App\Models\BankAccount;
use App\Models\Banner;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ShippingMethod;
use App\Models\StoreSetting;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class StoreBaselineSeeder extends Seeder
{
    public function run(): void
    {
        User::query()->updateOrCreate(
            ['email' => 'admin@dayubaligrosir.id'],
            [
                'name' => 'Admin Dayu Bali Grosir',
                'phone' => '081234567890',
                'role' => User::ROLE_ADMIN,
                'is_active' => true,
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
            ]
        );

        $customer = User::query()->updateOrCreate(
            ['email' => 'customer@dayubaligrosir.id'],
            [
                'name' => 'Made Sari (Contoh Pelanggan)',
                'phone' => '081987654321',
                'role' => User::ROLE_CUSTOMER,
                'is_active' => true,
                'email_verified_at' => now(),
                'password' => Hash::make('password'),
            ]
        );

        Address::query()->updateOrCreate(
            ['user_id' => $customer->id, 'label' => 'Rumah Denpasar'],
            [
                'recipient_name' => 'Made Sari',
                'whatsapp' => '081987654321',
                'address_line' => 'Jl. Tukad Yeh Aya No. 45, Renon',
                'province' => 'Bali',
                'city' => 'Kota Denpasar',
                'district' => 'Denpasar Selatan',
                'postal_code' => '80226',
                'notes' => 'Catatan contoh alamat pelanggan',
                'is_default' => true,
            ]
        );

        StoreSetting::setMany([
            'store_name' => 'Dayu Bali Grosir',
            'store_tagline' => 'Pusat Grosir & Eceran Busana & Oleh-Oleh Khas Bali',
            'store_description' => 'Dayu Bali Grosir menyediakan aneka baju Barong, daster pantai rayon, celana Aladin, kamen Bali, kipas kayu cendana, dan tas anyaman rotan khas Bali dengan harga grosir maupun eceran.',
            'whatsapp_owner' => '6281234567890',
            'store_email' => 'halo@dayubaligrosir.id',
            'store_phone' => '+62 812-3456-7890',
            'store_address' => 'Jl. By Pass Ngurah Rai No. 88, Denpasar Selatan, Kota Denpasar, Bali 80222',
            'announcement_text' => 'Pusat Grosir Busana & Oleh-Oleh Khas Bali • Harga Langsung Pengrajin • Kirim Seluruh Indonesia',
            'instagram_url' => 'https://instagram.com/dayubaligrosir',
            'tiktok_url' => 'https://tiktok.com/@dayubaligrosir',
            'facebook_url' => 'https://facebook.com/dayubaligrosir',
            'seo_meta_title' => 'Dayu Bali Grosir — Pusat Baju, Daster, Kamen & Oleh-Oleh Khas Bali',
            'seo_meta_description' => 'Belanja oleh-oleh busana dan kerajinan khas Bali: baju Barong, daster pantai, celana Aladin, kamen Bali, kipas Bali, dan tas rotan harga grosir.',
            'store_logo' => '',
            'store_favicon' => '',
        ], 'general');

        $banks = [
            ['bank_name' => 'Bank BCA', 'account_name' => 'Dayu Bali Grosir', 'account_number' => '1460889912', 'branch' => 'Denpasar', 'sort_order' => 1],
            ['bank_name' => 'Bank Mandiri', 'account_name' => 'Dayu Bali Grosir', 'account_number' => '1450011223344', 'branch' => 'Kuta Bali', 'sort_order' => 2],
            ['bank_name' => 'Bank BRI', 'account_name' => 'Dayu Bali Grosir', 'account_number' => '055601000889501', 'branch' => 'Badung', 'sort_order' => 3],
        ];
        foreach ($banks as $bank) {
            BankAccount::query()->updateOrCreate(
                ['bank_name' => $bank['bank_name'], 'account_number' => $bank['account_number']],
                $bank + ['is_active' => true]
            );
        }

        $shippings = [
            ['code' => 'jne_reg', 'name' => 'JNE Reguler', 'description' => 'Pengiriman reguler ke seluruh Indonesia dengan pengemasan rapi.', 'base_cost' => 22000, 'estimated_days' => '2-4 hari kerja', 'sort_order' => 1],
            ['code' => 'jnt_exp', 'name' => 'J&T Express', 'description' => 'Pengiriman cepat langsung dari gudang Denpasar.', 'base_cost' => 24000, 'estimated_days' => '2-3 hari kerja', 'sort_order' => 2],
            ['code' => 'kargo_grosir', 'name' => 'Kargo Grosir Bali', 'description' => 'Tarif hemat khusus pembelian grosir baju, daster, dan kamen dalam jumlah kodi.', 'base_cost' => 35000, 'estimated_days' => '3-5 hari kerja', 'sort_order' => 3],
            ['code' => 'pickup_store', 'name' => 'Ambil di Toko (Denpasar)', 'description' => 'Ambil langsung pesanan di outlet Dayu Bali Grosir Denpasar.', 'base_cost' => 0, 'estimated_days' => 'Siap dalam 2 jam', 'sort_order' => 4],
        ];
        foreach ($shippings as $ship) {
            ShippingMethod::query()->updateOrCreate(['code' => $ship['code']], $ship + ['is_active' => true]);
        }

        Banner::query()->delete();
        $banners = [
            [
                'title' => 'Koleksi Busana & Oleh-Oleh Khas Bali',
                'subtitle' => 'Baju Barong, Daster Rayon, Celana Pantai, Kamen Bali & Kipas Cendana langsung dari pengrajin Pulau Dewata.',
                'badge_text' => 'GROSIR & ECERAN',
                'image' => config('store_media.banners.hero_primary'),
                'cta_text' => 'Belanja Sekarang',
                'cta_url' => '/shop',
                'position' => 'hero',
                'sort_order' => 1,
            ],
            [
                'title' => 'Paket Grosir Baju Barong & Daster Pantai',
                'subtitle' => 'Bahan rayon adem berkualitas ekspor, motif beragam, cocok untuk oleh-oleh maupun reseller seluruh Indonesia.',
                'badge_text' => 'KOLEKSI BUSANA',
                'image' => config('store_media.banners.hero_secondary'),
                'cta_text' => 'Lihat Koleksi Daster',
                'cta_url' => '/category/daster-dress-bali',
                'position' => 'hero',
                'sort_order' => 2,
            ],
            [
                'title' => 'Kamen Bali, Kipas Cendana & Anyaman Rotan',
                'subtitle' => 'Kerajinan tangan dan kain tradisional khas Bali untuk acara adat, suvenir, dan koleksi pribadi.',
                'badge_text' => 'KARYA PENGRAJIN',
                'image' => config('store_media.banners.promo_craft'),
                'cta_text' => 'Jelajahi Kerajinan',
                'cta_url' => '/category/kipas-aksesoris-bali',
                'position' => 'promo',
                'sort_order' => 1,
            ],
        ];
        foreach ($banners as $banner) {
            Banner::query()->create($banner + ['is_active' => true]);
        }

        // Reset the prior catalog before seeding the current merchandise assortment.
        Product::withTrashed()->forceDelete();
        Category::withTrashed()->forceDelete();

        $categoriesData = [
            ['slug' => 'baju-kaos-bali', 'name' => 'Baju & Kaos Bali', 'description' => 'Kaos Barong, kemeja pantai rayon, dan atasan motif khas Bali bahan katun adem.', 'sort_order' => 1],
            ['slug' => 'daster-dress-bali', 'name' => 'Daster & Dress Bali', 'description' => 'Daster payung rayon, dress pantai tie-dye, dan setelan santai khas Bali.', 'sort_order' => 2],
            ['slug' => 'celana-pantai-bali', 'name' => 'Celana Pantai & Aladin', 'description' => 'Celana aladin, kulot rayon motif Bali, dan celana santai harian.', 'sort_order' => 3],
            ['slug' => 'kamen-kain-bali', 'name' => 'Kamen & Kain Bali', 'description' => 'Kamen jadi bordir, kamen prada, kain endek, dan selendang adat Bali.', 'sort_order' => 4],
            ['slug' => 'kipas-aksesoris-bali', 'name' => 'Kipas Bali & Aksesoris', 'description' => 'Kipas kayu cendana harum, kipas kain lukis Bali, topi pantai, dan syal.', 'sort_order' => 5],
            ['slug' => 'tas-kerajinan-bali', 'name' => 'Tas Rotan & Kerajinan', 'description' => 'Tas anyaman rotan ata Ubud dan suvenir kerajinan tangan asli Bali.', 'sort_order' => 6],
        ];

        $categoriesBySlug = [];
        foreach ($categoriesData as $cat) {
            $categoriesBySlug[$cat['slug']] = Category::query()->create([
                'slug' => $cat['slug'],
                'name' => $cat['name'],
                'description' => $cat['description'],
                'image' => config('store_media.categories.' . $cat['slug']),
                'is_active' => true,
                'sort_order' => $cat['sort_order'],
                'meta_title' => $cat['name'] . ' — Dayu Bali Grosir',
                'meta_description' => $cat['description'],
            ]);
        }

        $productsData = [
            [
                'category' => 'baju-kaos-bali',
                'sku' => 'DBG-BJU-001',
                'slug' => 'kaos-barong-bali-katun-combed-dewasa',
                'name' => 'Kaos Barong Khas Bali Katun Combed Premium (Dewasa)',
                'short_description' => 'Kaos lukis Barong khas Bali bahan katun adem, sablon halus tahan cuci.',
                'description' => "Kaos Barong ikonik khas Pulau Dewata berbahan katun lembut dan menyerap keringat.\n\nUkuran tersedia: M, L, XL, XXL (tulis pilihan ukuran & warna di catatan pesanan).\nCocok untuk oleh-oleh keluarga maupun paket grosir kodian.",
                'price' => 45000,
                'discount_price' => 35000,
                'stock' => 120,
                'weight' => 220,
                'image' => config('store_media.products.tshirt_barong'),
                'gallery' => [config('store_media.products.shirt_rayon')],
                'is_featured' => true,
                'sold_count' => 284,
            ],
            [
                'category' => 'baju-kaos-bali',
                'sku' => 'DBG-BJU-002',
                'slug' => 'kemeja-pantai-rayon-motif-daun-tropis',
                'name' => 'Kemeja Pantai Rayon Motif Tropis Bali Lengan Pendek',
                'short_description' => 'Kemeja santai bahan rayon santung adem dengan motif tropis khas Bali.',
                'description' => "Kemeja pantai pria & wanita (unisex) berbahan rayon premium yang jatuh dan sejuk dipakai di cuaca tropis.\n\nTersedia pilihan motif daun tropis dan bunga kamboja.",
                'price' => 78000,
                'discount_price' => 65000,
                'stock' => 75,
                'weight' => 250,
                'image' => config('store_media.products.shirt_rayon'),
                'gallery' => [config('store_media.products.tshirt_barong')],
                'is_featured' => true,
                'sold_count' => 165,
            ],
            [
                'category' => 'daster-dress-bali',
                'sku' => 'DBG-DST-001',
                'slug' => 'daster-payung-rayon-tie-dye-bali',
                'name' => 'Daster Payung Rayon Tie-Dye Khas Bali (All Size)',
                'short_description' => 'Daster Bali adem bahan rayon grade A, potongan lebar nyaman untuk harian.',
                'description' => "Daster payung handmade pewarnaan tie-dye asli pengrajin Sukawati Bali.\n\nLingkar Dada: ±115 cm | Panjang: ±110 cm.\nBahan rayon santung tebal, tidak menerawang, dan sangat adem.",
                'price' => 62000,
                'discount_price' => 49000,
                'stock' => 95,
                'weight' => 260,
                'image' => config('store_media.products.daster_pantai'),
                'gallery' => [config('store_media.products.dress_bali')],
                'is_featured' => true,
                'sold_count' => 312,
            ],
            [
                'category' => 'daster-dress-bali',
                'sku' => 'DBG-DST-002',
                'slug' => 'dress-pantai-bali-tali-serut-motif-bunga',
                'name' => 'Dress Pantai Bali Tali Serut Motif Bunga Kamboja',
                'short_description' => 'Midi dress santai khas pantai Kuta & Seminyak dengan bahan rayon jatuh.',
                'description' => 'Dress pantai model tali serut dada yang fleksibel dan nyaman. Cocok untuk liburan maupun pakaian santai di rumah.',
                'price' => 89000,
                'discount_price' => 75000,
                'stock' => 54,
                'weight' => 280,
                'image' => config('store_media.products.dress_bali'),
                'gallery' => [config('store_media.products.daster_pantai')],
                'is_featured' => true,
                'sold_count' => 142,
            ],
            [
                'category' => 'celana-pantai-bali',
                'sku' => 'DBG-CLN-001',
                'slug' => 'celana-aladin-bali-rayon-karet-pinggang',
                'name' => 'Celana Aladin Panjang Khas Bali Karet Pinggang',
                'short_description' => 'Celana Aladin panjang motif etnik Bali dengan karet pergelangan kaki.',
                'description' => 'Celana Aladin favorit wisatawan! Bahan rayon lembut, pinggang full karet melar hingga 110 cm, nyaman untuk santai maupun yoga.',
                'price' => 55000,
                'discount_price' => 44000,
                'stock' => 110,
                'weight' => 240,
                'image' => config('store_media.products.celana_aladin'),
                'gallery' => [config('store_media.products.celana_kulot')],
                'is_featured' => true,
                'sold_count' => 230,
            ],
            [
                'category' => 'celana-pantai-bali',
                'sku' => 'DBG-CLN-002',
                'slug' => 'celana-kulot-pantai-bali-motif-tie-dye',
                'name' => 'Celana Kulot Pantai Bali Motif Tie-Dye (7/8)',
                'short_description' => 'Celana kulot potong lebar 7/8 dengan saku kanan-kiri.',
                'description' => 'Kulot santai khas Bali dengan bahan adem dan tidak mudah kusut. Tersedia beragam pilihan warna cerah khas tropis.',
                'price' => 59000,
                'discount_price' => null,
                'stock' => 64,
                'weight' => 230,
                'image' => config('store_media.products.celana_kulot'),
                'gallery' => [config('store_media.products.celana_aladin')],
                'is_featured' => false,
                'sold_count' => 98,
            ],
            [
                'category' => 'kamen-kain-bali',
                'sku' => 'DBG-KMN-001',
                'slug' => 'kamen-bali-jadi-bordir-prada-halus',
                'name' => 'Kamen Bali Jadi Bordir Prada Halus + Selendang',
                'short_description' => 'Kamen jadi praktis langsung pakai dengan detail prada emas dan selendang serasi.',
                'description' => "Kamen adat Bali model rok jadi dengan belahan samping rapi dan pinggang karet elastis.\n\nSudah termasuk selendang serasi. Cocok untuk acara adat, kondangan, maupun seragam kantor.",
                'price' => 145000,
                'discount_price' => 125000,
                'stock' => 42,
                'weight' => 420,
                'image' => config('store_media.products.kamen_prada'),
                'gallery' => [config('store_media.products.kain_endek'), config('store_media.products.selendang_bali')],
                'is_featured' => true,
                'sold_count' => 176,
            ],
            [
                'category' => 'kamen-kain-bali',
                'sku' => 'DBG-KMN-002',
                'slug' => 'kain-kamen-lembaran-endek-tenun-bali',
                'name' => 'Kain Kamen Lembaran Motif Endek Khas Klungkung (2m)',
                'short_description' => 'Kain tenun motif endek Bali ukuran 200×110 cm serbaguna untuk kamen atau bahan kemeja.',
                'description' => 'Kain lembaran motif Endek Bali yang elegan, halus, dan tidak luntur. Dapat digunakan sebagai kamen lilit maupun bahan jahit busana.',
                'price' => 115000,
                'discount_price' => 98000,
                'stock' => 36,
                'weight' => 350,
                'image' => config('store_media.products.kain_endek'),
                'gallery' => [config('store_media.products.kamen_prada')],
                'is_featured' => false,
                'sold_count' => 88,
            ],
            [
                'category' => 'kamen-kain-bali',
                'sku' => 'DBG-KMN-003',
                'slug' => 'selendang-sifon-bordir-adat-bali',
                'name' => 'Selendang Sifon & Syal Tenun Adat Bali',
                'short_description' => 'Pelengkap busana kamen Bali dengan ujung rumbai tenun rapi.',
                'description' => 'Selendang ringan dan elegan dengan motif khas Bali untuk acara adat maupun aksesori busana.',
                'price' => 45000,
                'discount_price' => null,
                'stock' => 80,
                'weight' => 120,
                'image' => config('store_media.products.selendang_bali'),
                'gallery' => [],
                'is_featured' => false,
                'sold_count' => 109,
            ],
            [
                'category' => 'kipas-aksesoris-bali',
                'sku' => 'DBG-KPS-001',
                'slug' => 'kipas-tangan-kayu-cendana-ukir-bali',
                'name' => 'Kipas Tangan Kayu Cendana Ukir Khas Bali (Aroma Alami)',
                'short_description' => 'Kipas lipat kayu ukir motif Bali beraroma cendana lembut, cocok untuk suvenir.',
                'description' => "Kipas tangan lipat kerajinan pengrajin Gianyar dengan ukiran halus tembus cahaya dan aroma kayu cendana alami.\n\nPanjang saat dilipat: ±21 cm.\nSangat populer untuk oleh-oleh maupun suvenir pernikahan.",
                'price' => 32000,
                'discount_price' => 25000,
                'stock' => 4,
                'weight' => 90,
                'image' => config('store_media.products.kipas_cendana'),
                'gallery' => [config('store_media.products.kerajinan_rattan')],
                'is_featured' => true,
                'sold_count' => 345,
            ],
            [
                'category' => 'kipas-aksesoris-bali',
                'sku' => 'DBG-KPS-002',
                'slug' => 'topi-anyaman-pandan-pantai-bali',
                'name' => 'Topi Pantai Anyaman Pandan Khas Bali Pita Etnik',
                'short_description' => 'Topi lebar pelindung matahari dari anyaman pandan alami pengrajin Bali.',
                'description' => 'Ringan, lentur, dan elegan untuk melengkapi gaya liburan pantai Anda di Bali.',
                'price' => 65000,
                'discount_price' => 54000,
                'stock' => 48,
                'weight' => 180,
                'image' => config('store_media.products.topi_pantai'),
                'gallery' => [],
                'is_featured' => false,
                'sold_count' => 77,
            ],
            [
                'category' => 'tas-kerajinan-bali',
                'sku' => 'DBG-TAS-001',
                'slug' => 'tas-rotan-ata-bulat-handmade-ubud',
                'name' => 'Tas Rotan Ata Bulat Handmade Khas Ubud (20cm)',
                'short_description' => 'Tas selempang rotan ata asli Tenganan dengan furing kain batik Bali.',
                'description' => 'Dianyam langsung oleh pengrajin desa Tenganan, Karangasem. Dilengkapi tali kulit sintetis kokoh dan klip pengunci.',
                'price' => 185000,
                'discount_price' => 159000,
                'stock' => 26,
                'weight' => 450,
                'image' => config('store_media.products.tas_rotan'),
                'gallery' => [config('store_media.products.tas_anyaman'), config('store_media.products.kerajinan_rattan')],
                'is_featured' => true,
                'sold_count' => 138,
            ],
            [
                'category' => 'tas-kerajinan-bali',
                'sku' => 'DBG-TAS-002',
                'slug' => 'tas-tote-anyaman-pantai-bali-lapis-kain',
                'name' => 'Tas Tote Anyaman Pantai Bali Lapis Kain Etnik',
                'short_description' => 'Tas jinjing anyaman ukuran besar dengan resleting penutup atas.',
                'description' => 'Kapasitas luas untuk perlengkapan pantai maupun belanja harian. Jahitan rapi dan kuat.',
                'price' => 140000,
                'discount_price' => null,
                'stock' => 30,
                'weight' => 390,
                'image' => config('store_media.products.tas_anyaman'),
                'gallery' => [config('store_media.products.tas_rotan')],
                'is_featured' => false,
                'sold_count' => 64,
            ],
        ];

        foreach ($productsData as $item) {
            $category = $categoriesBySlug[$item['category']];
            $product = Product::query()->create([
                'category_id' => $category->id,
                'sku' => $item['sku'],
                'name' => $item['name'],
                'slug' => $item['slug'],
                'short_description' => $item['short_description'],
                'description' => $item['description'],
                'price' => $item['price'],
                'discount_price' => $item['discount_price'],
                'stock' => $item['stock'],
                'low_stock_threshold' => 5,
                'weight' => $item['weight'],
                'main_image' => $item['image'],
                'is_active' => true,
                'is_featured' => $item['is_featured'],
                'sold_count' => $item['sold_count'],
                'meta_title' => $item['name'] . ' — Dayu Bali Grosir',
                'meta_description' => $item['short_description'],
            ]);

            foreach ($item['gallery'] as $idx => $galleryUrl) {
                ProductImage::query()->create([
                    'product_id' => $product->id,
                    'image_path' => $galleryUrl,
                    'alt_text' => $product->name . ' galeri ' . ($idx + 1),
                    'sort_order' => $idx + 1,
                ]);
            }
        }
    }
}
