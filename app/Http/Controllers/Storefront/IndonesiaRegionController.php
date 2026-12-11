<?php

namespace App\Http\Controllers\Storefront;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Laravolt\Indonesia\Models\City;
use Laravolt\Indonesia\Models\District;
use Laravolt\Indonesia\Models\Province;
use Laravolt\Indonesia\Models\Village;

class IndonesiaRegionController extends Controller
{
    public function provinces(): JsonResponse
    {
        return response()->json([
            'data' => Province::query()->orderBy('name')->get(['code', 'name']),
        ]);
    }

    public function cities(string $provinceCode): JsonResponse
    {
        return response()->json([
            'data' => City::query()
                ->where('province_code', $provinceCode)
                ->orderBy('name')
                ->get(['code', 'name']),
        ]);
    }

    public function districts(string $cityCode): JsonResponse
    {
        return response()->json([
            'data' => District::query()
                ->where('city_code', $cityCode)
                ->orderBy('name')
                ->get(['code', 'name']),
        ]);
    }

    public function villages(string $districtCode): JsonResponse
    {
        return response()->json([
            'data' => Village::query()
                ->where('district_code', $districtCode)
                ->orderBy('name')
                ->get(['code', 'name']),
        ]);
    }
}
