export interface AuthUser {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    role: 'admin' | 'customer';
    avatar: string | null;
}

export interface StoreInfo {
    name: string;
    tagline: string;
    description: string;
    whatsapp_owner: string;
    email: string;
    phone: string;
    address: string;
    announcement_text: string;
    instagram_url: string;
    tiktok_url: string;
    facebook_url: string;
    seo_meta_title: string;
    seo_meta_description: string;
    logo: string | null;
    favicon: string | null;
}

export interface CategoryItem {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    image: string;
    is_active: boolean;
    sort_order: number;
    meta_title?: string | null;
    meta_description?: string | null;
    products_count?: number | null;
}

export interface ProductCardItem {
    id: number;
    name: string;
    slug: string;
    sku: string;
    short_description: string | null;
    price: number;
    discount_price: number | null;
    effective_price: number;
    discount_percentage: number;
    stock: number;
    low_stock_threshold: number;
    weight: number;
    main_image: string;
    is_active: boolean;
    is_featured: boolean;
    sold_count: number;
    category: {
        id: number;
        name: string;
        slug: string;
    } | null;
}

export interface ProductDetailItem extends ProductCardItem {
    description: string | null;
    gallery: string[];
    category_id?: number;
    gallery_records?: { id: number; url: string }[];
    meta_title?: string | null;
    meta_description?: string | null;
}

export interface BannerItem {
    id: number;
    title: string;
    subtitle: string | null;
    badge_text: string | null;
    image: string;
    mobile_image: string | null;
    cta_text: string | null;
    cta_url: string | null;
    position: 'hero' | 'promo' | 'secondary';
    is_active: boolean;
    sort_order: number;
}

export interface CartItemData {
    id: number;
    product_id: number;
    name: string;
    slug: string;
    sku: string;
    category_name: string | null;
    image: string;
    price: number;
    discount_price: number | null;
    unit_price: number;
    quantity: number;
    stock: number;
    is_active: boolean;
    is_available: boolean;
    subtotal: number;
}

export interface CartPayload {
    items: CartItemData[];
    subtotal: number;
    total_items: number;
    total_weight: number;
    has_unavailable: boolean;
}

export interface AddressItem {
    id: number;
    label: string;
    recipient_name: string;
    whatsapp: string;
    address_line: string;
    province: string | null;
    province_code: string | null;
    city: string;
    city_code: string | null;
    district: string;
    district_code: string | null;
    village: string | null;
    village_code: string | null;
    postal_code: string;
    notes: string | null;
    is_default: boolean;
}

export interface BankAccountItem {
    id: number;
    bank_name: string;
    account_name: string;
    account_number: string;
    branch: string | null;
    is_active: boolean;
    sort_order: number;
}

export interface ShippingMethodItem {
    id: number;
    name: string;
    code: string;
    description: string | null;
    base_cost: number | string;
    estimated_days: string | null;
    is_active: boolean;
    sort_order: number;
}

export interface PaymentProofItem {
    id: number;
    original_filename: string;
    status: 'pending' | 'approved' | 'rejected';
    sender_name: string | null;
    transfer_amount: number | null;
    transfer_date: string | null;
    notes?: string | null;
    review_notes: string | null;
    created_at: string | null;
    preview_url: string;
}

export interface PaymentData {
    id: number;
    bank_name: string;
    account_name: string;
    account_number: string;
    amount: number;
    status: string;
    rejection_reason: string | null;
    verified_by_name?: string | null;
    verified_at?: string | null;
    proofs: PaymentProofItem[];
}

export interface OrderItemData {
    id: number;
    product_name: string;
    sku: string;
    image: string;
    unit_price: number;
    quantity: number;
    subtotal: number;
}

export interface OrderSummaryData {
    id: number;
    order_number: string;
    recipient_name: string;
    recipient_whatsapp: string;
    shipping_address: string;
    shipping_city: string;
    shipping_district: string;
    shipping_postal_code: string;
    shipping_method_name: string;
    shipping_estimated_days: string | null;
    subtotal: number;
    shipping_fee: number;
    discount_amount: number;
    total_amount: number;
    order_status: string;
    payment_status: string;
    notes: string | null;
    admin_notes: string | null;
    tracking_number: string | null;
    created_at: string | null;
    paid_at: string | null;
    shipped_at: string | null;
    completed_at: string | null;
    cancelled_at: string | null;
}

export interface PaginatedData<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links: { url: string | null; label: string; active: boolean }[];
}

export interface SharedPageProps {
    auth: {
        user: AuthUser | null;
    };
    store: StoreInfo;
    navCategories: {
        id: number;
        name: string;
        slug: string;
        description?: string | null;
        image: string;
        products_count?: number;
    }[];
    cartSummary: {
        total_items: number;
        subtotal: number;
    };
    flash: {
        success?: string | null;
        error?: string | null;
        info?: string | null;
    };
    reverb: {
        key?: string | null;
        host?: string | null;
        port?: number | string | null;
        scheme?: string | null;
    };
    mediaFallback: string;
    adminUnreadNotifications?: number;
    [key: string]: unknown;
}
