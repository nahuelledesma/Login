export type Database = {
  public: {
    Tables: {
      organizations: {
        Row: {
          is_personal: boolean;
          name: string;
          owner_id: string;
        };
        Insert: {
          is_personal: boolean;
          name: string;
          owner_id: string;
        };
        Update: {
          is_personal?: boolean;
          name?: string;
          owner_id?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          full_name: string | null;
          id: string;
        };
        Insert: {
          full_name?: string | null;
          id: string;
        };
        Update: {
          full_name?: string | null;
          id?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
  audit: {
    Tables: {
      security_logs: {
        Row: { id: string };
        Insert: { id?: string };
        Update: { id?: string };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};