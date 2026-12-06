import { Head, usePage } from '@inertiajs/react';
import type { SharedPageProps } from '@/types';

interface SeoHeadProps {
    title?: string;
    description?: string;
    canonical?: string;
    image?: string;
    jsonLd?: Record<string, unknown> | null;
}

export function SeoHead({ title, description, canonical, image, jsonLd }: SeoHeadProps) {
    const { store } = usePage<SharedPageProps>().props;
    const finalTitle = title || store.seo_meta_title || store.name;
    const finalDesc = description || store.seo_meta_description || store.description;
    const currentUrl = typeof window !== 'undefined' ? window.location.href.split('#')[0] : canonical;

    return (
        <Head title={finalTitle}>
            <meta name="description" content={finalDesc} />
            {currentUrl && <link rel="canonical" href={canonical || currentUrl} />}
            <meta property="og:title" content={finalTitle} />
            <meta property="og:description" content={finalDesc} />
            <meta property="og:type" content="website" />
            {image && <meta property="og:image" content={image} />}
            {currentUrl && <meta property="og:url" content={canonical || currentUrl} />}
            {jsonLd && (
                <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
            )}
        </Head>
    );
}
