<?php

namespace App\Services;

use Illuminate\Validation\ValidationException;
use Laravolt\Indonesia\Models\City;
use Laravolt\Indonesia\Models\District;
use Laravolt\Indonesia\Models\Province;
use Laravolt\Indonesia\Models\Village;

class AddressRegionService
{
    /**
     * @return array{
     *     province_code: string,
     *     province: string,
     *     city_code: string,
     *     city: string,
     *     district_code: string,
     *     district: string,
     *     village_code: string,
     *     village: string
     * }
     */
    public function resolve(string $provinceCode, string $cityCode, string $districtCode, string $villageCode): array
    {
        $province = Province::query()->where('code', $provinceCode)->first();
        $city = City::query()
            ->where('code', $cityCode)
            ->where('province_code', $provinceCode)
            ->first();
        $district = District::query()
            ->where('code', $districtCode)
            ->where('city_code', $cityCode)
            ->first();
        $village = Village::query()
            ->where('code', $villageCode)
            ->where('district_code', $districtCode)
            ->first();

        $errors = [];

        if (! $province) {
            $errors['province_code'] = 'Provinsi yang dipilih tidak valid.';
        }

        if (! $city) {
            $errors['city_code'] = 'Kota atau kabupaten tidak sesuai dengan provinsi.';
        }

        if (! $district) {
            $errors['district_code'] = 'Kecamatan tidak sesuai dengan kota atau kabupaten.';
        }

        if (! $village) {
            $errors['village_code'] = 'Desa atau kelurahan tidak sesuai dengan kecamatan.';
        }

        if ($errors !== []) {
            throw ValidationException::withMessages($errors);
        }

        return [
            'province_code' => $province->code,
            'province' => $province->name,
            'city_code' => $city->code,
            'city' => $city->name,
            'district_code' => $district->code,
            'district' => $district->name,
            'village_code' => $village->code,
            'village' => $village->name,
        ];
    }
}
