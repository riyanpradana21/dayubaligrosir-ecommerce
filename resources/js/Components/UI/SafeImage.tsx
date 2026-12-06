import React, { useState } from 'react';
import { usePage } from '@inertiajs/react';
import type { SharedPageProps } from '@/types';

interface SafeImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
    src?: string | null;
    alt: string;
    fallbackSrc?: string;
}

export function SafeImage({ src, alt, fallbackSrc, className = '', ...rest }: SafeImageProps) {
    const { mediaFallback } = usePage<SharedPageProps>().props;
    const defaultFallback = fallbackSrc || mediaFallback;
    const [imgSrc, setImgSrc] = useState<string>(src || defaultFallback);

    React.useEffect(() => {
        setImgSrc(src || defaultFallback);
    }, [src, defaultFallback]);

    return (
        <img
            src={imgSrc}
            alt={alt}
            loading="lazy"
            onError={() => {
                if (imgSrc !== defaultFallback) {
                    setImgSrc(defaultFallback);
                }
            }}
            className={className}
            {...rest}
        />
    );
}
