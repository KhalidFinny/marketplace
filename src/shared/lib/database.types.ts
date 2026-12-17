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
  created_at: string;
  updated_at: string;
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
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<ListingRecord>;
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
