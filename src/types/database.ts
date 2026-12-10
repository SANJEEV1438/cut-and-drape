export type Locale = 'en' | 'ta';

export interface ShopSettings {
  id: number;
  business_name: string;
  phone: string;
  open_time: string;
  close_time: string;
  address_url: string;
  updated_at?: string;
}

export interface Category {
  id: string;
  slug: string;
  name_en: string;
  name_ta: string;
  kind: 'design' | 'service';
  sort_order: number;
}

export interface PriceItem {
  id: string;
  category_id: string;
  name_en: string;
  name_ta: string;
  min_price: number;
  max_price: number | null;
  open_ended: boolean;
  notes?: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface DesignImage {
  id: string;
  design_id: string;
  storage_path: string;
  original_path?: string | null;
  bg_removed: boolean;
  sort_order: number;
}

export interface Design {
  id: string;
  slug: string;
  title: string;
  category_id: string | null;
  category?: Category | null;
  fabric: string | null;
  thread_details: string | null;
  time_taken: string | null;
  completion_date: string | null;
  price: number | null;
  customer_name: string | null;
  show_in_gallery: boolean;
  is_featured: boolean;
  featured_order: number;
  created_at: string;
  images?: DesignImage[];
}

export interface Testimonial {
  id: string;
  customer_name: string;
  quote: string;
  photo_path: string | null;
  is_visible: boolean;
  sort_order: number;
  created_at?: string;
}

export interface AboutContent {
  id: number;
  story_en: string;
  story_ta: string;
  portrait_path: string | null;
  workshop_photos: string[];
  updated_at?: string;
}

export type EnquiryStatus = 'new' | 'contacted' | 'done';

export interface Enquiry {
  id: string;
  customer_name: string;
  phone: string;
  description: string;
  reference_photo_path: string | null;
  preferred_date: string | null;
  status: EnquiryStatus;
  created_at: string;
}

export interface Customer {
  id: string;
  phone: string;
  name: string;
  created_at: string;
}

export interface BillAddon {
  name: string;
  price: number;
}

export interface BillItem {
  id: string;
  bill_id: string;
  price_item_id: string | null;
  item_name_en: string;
  quantity: number;
  description: string | null;
  unit_price: number;
  line_total: number;
  addons: BillAddon[];
  price_out_of_range: boolean;
  sort_order: number;
}

export interface Bill {
  id: string;
  bill_number: string;
  customer_id: string;
  customer?: Customer;
  status: 'active' | 'cancelled';
  subtotal: number;
  points_redeemed: number;
  loyalty_discount: number;
  total: number;
  points_earned: number;
  notes: string | null;
  created_at: string;
  updated_at: string;
  items?: BillItem[];
}

export interface BillChangeLog {
  id: string;
  bill_id: string;
  changed_by: string | null;
  summary: string;
  diff: Record<string, unknown>;
  created_at: string;
}

export type PointsLedgerType = 'earn' | 'redeem' | 'expiry' | 'reversal';

export interface PointsLedgerEntry {
  id: string;
  customer_id: string;
  bill_id: string | null;
  type: PointsLedgerType;
  points: number;
  remaining_points: number;
  expires_at: string | null;
  note: string | null;
  created_at: string;
}
