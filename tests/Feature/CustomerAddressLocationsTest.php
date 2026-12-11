<?php

namespace Tests\Feature;

use App\Models\Address;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Laravolt\Indonesia\Models\City;
use Laravolt\Indonesia\Models\District;
use Laravolt\Indonesia\Models\Province;
use Laravolt\Indonesia\Models\Village;
use Tests\TestCase;

class CustomerAddressLocationsTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_region_endpoints_return_only_children_of_the_selected_parent(): void
    {
        $this->createRegionTree('11', 'Aceh', '1101', 'Kota A', '1101010', 'Kecamatan A', '1101010001', 'Desa A');
        $this->createRegionTree('12', 'Bali', '1201', 'Kota B', '1201010', 'Kecamatan B', '1201010001', 'Desa B');
        $this->actingAs(User::factory()->create());

        $this->getJson('/account/regions/provinces')
            ->assertOk()
            ->assertExactJson([
                'data' => [
                    ['code' => '11', 'name' => 'Aceh'],
                    ['code' => '12', 'name' => 'Bali'],
                ],
            ]);

        $this->getJson('/account/regions/provinces/11/cities')
            ->assertOk()
            ->assertExactJson(['data' => [['code' => '1101', 'name' => 'Kota A']]]);

        $this->getJson('/account/regions/cities/1101/districts')
            ->assertOk()
            ->assertExactJson(['data' => [['code' => '1101010', 'name' => 'Kecamatan A']]]);

        $this->getJson('/account/regions/districts/1101010/villages')
            ->assertOk()
            ->assertExactJson(['data' => [['code' => '1101010001', 'name' => 'Desa A']]]);
    }

    public function test_region_endpoints_redirect_guests_to_login(): void
    {
        $this->get('/account/regions/provinces')
            ->assertRedirect(route('login'));
    }

    public function test_customer_address_saves_canonical_region_names_and_codes(): void
    {
        $this->createRegionTree('11', 'Aceh', '1101', 'Kota A', '1101010', 'Kecamatan A', '1101010001', 'Desa A');
        $customer = User::factory()->create();
        $this->actingAs($customer);

        $response = $this->post('/account/addresses', $this->addressPayload([
            'province_code' => '11',
            'city_code' => '1101',
            'district_code' => '1101010',
            'village_code' => '1101010001',
            'city' => 'Nama kota palsu',
        ]));

        $response->assertRedirect()->assertSessionHasNoErrors();

        $address = Address::query()->whereBelongsTo($customer)->firstOrFail();
        $this->assertSame('Aceh', $address->province);
        $this->assertSame('Kota A', $address->city);
        $this->assertSame('Kecamatan A', $address->district);
        $this->assertSame('Desa A', $address->village);
        $this->assertSame('11', $address->province_code);
        $this->assertSame('1101', $address->city_code);
        $this->assertSame('1101010', $address->district_code);
        $this->assertSame('1101010001', $address->village_code);
    }

    public function test_customer_cannot_save_a_city_outside_the_selected_province(): void
    {
        $this->createRegionTree('11', 'Aceh', '1101', 'Kota A', '1101010', 'Kecamatan A', '1101010001', 'Desa A');
        $this->createRegionTree('12', 'Bali', '1201', 'Kota B', '1201010', 'Kecamatan B', '1201010001', 'Desa B');
        $customer = User::factory()->create();
        $this->actingAs($customer);

        $this->from('/account/addresses')->post('/account/addresses', $this->addressPayload([
            'province_code' => '11',
            'city_code' => '1201',
            'district_code' => '1201010',
            'village_code' => '1201010001',
        ]))
            ->assertRedirect('/account/addresses')
            ->assertSessionHasErrors(['city_code']);

        $this->assertDatabaseCount('addresses', 0);
    }

    public function test_customer_cannot_save_a_village_outside_the_selected_district(): void
    {
        $this->createRegionTree('11', 'Aceh', '1101', 'Kota A', '1101010', 'Kecamatan A', '1101010001', 'Desa A');
        $this->createRegionTree('12', 'Bali', '1201', 'Kota B', '1201010', 'Kecamatan B', '1201010001', 'Desa B');
        $customer = User::factory()->create();
        $this->actingAs($customer);

        $this->from('/account/addresses')->post('/account/addresses', $this->addressPayload([
            'province_code' => '11',
            'city_code' => '1101',
            'district_code' => '1101010',
            'village_code' => '1201010001',
        ]))
            ->assertRedirect('/account/addresses')
            ->assertSessionHasErrors(['village_code']);

        $this->assertDatabaseCount('addresses', 0);
    }

    public function test_customer_can_update_an_address_with_new_region_codes(): void
    {
        $this->createRegionTree('11', 'Aceh', '1101', 'Kota A', '1101010', 'Kecamatan A', '1101010001', 'Desa A');
        $this->createRegionTree('12', 'Bali', '1201', 'Kota B', '1201010', 'Kecamatan B', '1201010001', 'Desa B');
        $customer = User::factory()->create();
        $address = $customer->addresses()->create([
            'label' => 'Rumah',
            'recipient_name' => 'Budi Santoso',
            'whatsapp' => '08123456789',
            'address_line' => 'Jalan Merdeka',
            'city' => 'Kota lama',
            'district' => 'Kecamatan lama',
            'postal_code' => '80111',
        ]);
        $this->actingAs($customer);

        $response = $this->put("/account/addresses/{$address->id}", $this->addressPayload([
            'province_code' => '12',
            'city_code' => '1201',
            'district_code' => '1201010',
            'village_code' => '1201010001',
        ]));

        $response->assertRedirect()->assertSessionHasNoErrors();
        $address->refresh();
        $this->assertSame('Bali', $address->province);
        $this->assertSame('Kota B', $address->city);
        $this->assertSame('Kecamatan B', $address->district);
        $this->assertSame('Desa B', $address->village);
        $this->assertSame('12', $address->province_code);
    }

    private function createRegionTree(
        string $provinceCode,
        string $provinceName,
        string $cityCode,
        string $cityName,
        string $districtCode,
        string $districtName,
        string $villageCode,
        string $villageName,
    ): void {
        Province::query()->create(['code' => $provinceCode, 'name' => $provinceName]);
        City::query()->create([
            'code' => $cityCode,
            'province_code' => $provinceCode,
            'name' => $cityName,
        ]);
        District::query()->create([
            'code' => $districtCode,
            'city_code' => $cityCode,
            'name' => $districtName,
        ]);
        Village::query()->create([
            'code' => $villageCode,
            'district_code' => $districtCode,
            'name' => $villageName,
        ]);
    }

    private function addressPayload(array $regions): array
    {
        return [
            'label' => 'Rumah',
            'recipient_name' => 'Budi Santoso',
            'whatsapp' => '08123456789',
            'address_line' => 'Jalan Merdeka',
            'postal_code' => '80111',
            'notes' => '',
            'is_default' => true,
            ...$regions,
        ];
    }
}
