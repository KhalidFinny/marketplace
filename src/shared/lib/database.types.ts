export type ListingRecord = {
  id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  seller_email: string;
  image_url: string;
  image_urls: string[];
  location: string;
  status: "available" | "sold";
  created_at: string;
  updated_at: string;
};

export type SellerAccountRecord = {
  seller_email: string;
  stripe_account_id: string;
  charges_enabled: boolean;
  details_submitted: boolean;
  onboarding_complete: boolean;
  created_at: string;
  updated_at: string;
};

export type OrderRecord = {
  id: string;
  listing_id: string;
  seller_email: string;
  seller_stripe_account_id: string;
  stripe_session_id: string;
  stripe_payment_intent_id: string | null;
  buyer_email: string | null;
  amount_total_cents: number;
  platform_fee_cents: number;
  currency: string;
  status: "paid";
  created_at: string;
};

export type MessageRecord = {
  id: string;
  listing_id: string;
  buyer_email: string | null;
  seller_email: string;
  message: string;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      listings: {
        Row: ListingRecord;
        Insert: {
          id?: string;
          title: string;
          description: string;
          price: number;
          category: string;
          seller_email: string;
          image_url: string;
          image_urls?: string[];
          location?: string;
          status?: "available" | "sold";
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<ListingRecord>;
        Relationships: [];
      };
      seller_accounts: {
        Row: SellerAccountRecord;
        Insert: {
          seller_email: string;
          stripe_account_id: string;
          charges_enabled?: boolean;
          details_submitted?: boolean;
          onboarding_complete?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<SellerAccountRecord>;
        Relationships: [];
      };
      orders: {
        Row: OrderRecord;
        Insert: {
          id?: string;
          listing_id: string;
          seller_email: string;
          seller_stripe_account_id: string;
          stripe_session_id: string;
          stripe_payment_intent_id?: string | null;
          buyer_email?: string | null;
          amount_total_cents: number;
          platform_fee_cents: number;
          currency?: string;
          status?: "paid";
          created_at?: string;
        };
        Update: Partial<OrderRecord>;
        Relationships: [];
      };
      messages: {
        Row: MessageRecord;
        Insert: {
          id?: string;
          listing_id: string;
          buyer_email?: string | null;
          seller_email: string;
          message: string;
          created_at?: string;
        };
        Update: Partial<MessageRecord>;
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      browse_listings: {
        Args: {
          p_category?: string | null;
          p_query?: string | null;
          p_min_price?: number | null;
          p_max_price?: number | null;
          p_location?: string | null;
          p_sort?: string | null;
        };
        Returns: ListingRecord[];
      };
      listing_locations: {
        Args: Record<never, never>;
        Returns: string[];
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
