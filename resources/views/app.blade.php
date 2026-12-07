<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <title inertia>{{ config('app.name', 'Dayu Bali Grosir') }}</title>
        <meta name="theme-color" content="#174D38">
        <meta name="mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-capable" content="yes">
        <meta name="apple-mobile-web-app-status-bar-style" content="default">
        <meta name="apple-mobile-web-app-title" content="{{ $page['props']['store']['name'] ?? config('app.name', 'Dayu Bali Grosir') }}">
        <link rel="manifest" href="/manifest.webmanifest">
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png">
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&display=swap" rel="stylesheet">
        @if(!empty($page['props']['store']['favicon']))
            <link rel="icon" href="{{ $page['props']['store']['favicon'] }}">
        @else
            <link rel="icon" type="image/svg+xml" href="/favicon.svg">
            <link rel="alternate icon" href="/favicon.ico">
        @endif
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="bg-[#FFFDF9] text-[#242424] antialiased selection:bg-[#174D38] selection:text-white">
        @inertia
    </body>
</html>
