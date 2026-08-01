export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      allergies: {
        Row: {
          id: string
          org_id: string
          patient_id: string
          reaction: string | null
          severity: Database["public"]["Enums"]["severity"]
          substance: string
        }
        Insert: {
          id?: string
          org_id: string
          patient_id: string
          reaction?: string | null
          severity?: Database["public"]["Enums"]["severity"]
          substance: string
        }
        Update: {
          id?: string
          org_id?: string
          patient_id?: string
          reaction?: string | null
          severity?: Database["public"]["Enums"]["severity"]
          substance?: string
        }
        Relationships: [
          {
            foreignKeyName: "allergies_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "allergies_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      appointments: {
        Row: {
          ends_at: string
          id: string
          org_id: string
          patient_id: string
          provider_id: string | null
          starts_at: string
          status: Database["public"]["Enums"]["appointment_status"]
          type: string
        }
        Insert: {
          ends_at: string
          id?: string
          org_id: string
          patient_id: string
          provider_id?: string | null
          starts_at: string
          status?: Database["public"]["Enums"]["appointment_status"]
          type?: string
        }
        Update: {
          ends_at?: string
          id?: string
          org_id?: string
          patient_id?: string
          provider_id?: string | null
          starts_at?: string
          status?: Database["public"]["Enums"]["appointment_status"]
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          at: string
          id: number
          org_id: string
          row_id: string | null
          table_name: string
        }
        Insert: {
          action: string
          actor_id?: string | null
          at?: string
          id?: number
          org_id: string
          row_id?: string | null
          table_name: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          at?: string
          id?: number
          org_id?: string
          row_id?: string | null
          table_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      encounters: {
        Row: {
          author_id: string | null
          chief_complaint: string
          id: string
          note: Json
          org_id: string
          patient_id: string
          started_at: string
          status: Database["public"]["Enums"]["encounter_status"]
          type: string
        }
        Insert: {
          author_id?: string | null
          chief_complaint?: string
          id?: string
          note?: Json
          org_id: string
          patient_id: string
          started_at?: string
          status?: Database["public"]["Enums"]["encounter_status"]
          type?: string
        }
        Update: {
          author_id?: string | null
          chief_complaint?: string
          id?: string
          note?: Json
          org_id?: string
          patient_id?: string
          started_at?: string
          status?: Database["public"]["Enums"]["encounter_status"]
          type?: string
        }
        Relationships: [
          {
            foreignKeyName: "encounters_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "encounters_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      medications: {
        Row: {
          dose: string | null
          frequency: string | null
          id: string
          name: string
          org_id: string
          patient_id: string
          route: string | null
          started_on: string | null
          status: Database["public"]["Enums"]["medication_status"]
          stopped_on: string | null
        }
        Insert: {
          dose?: string | null
          frequency?: string | null
          id?: string
          name: string
          org_id: string
          patient_id: string
          route?: string | null
          started_on?: string | null
          status?: Database["public"]["Enums"]["medication_status"]
          stopped_on?: string | null
        }
        Update: {
          dose?: string | null
          frequency?: string | null
          id?: string
          name?: string
          org_id?: string
          patient_id?: string
          route?: string | null
          started_on?: string | null
          status?: Database["public"]["Enums"]["medication_status"]
          stopped_on?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "medications_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "medications_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      memberships: {
        Row: {
          created_at: string
          org_id: string
          role: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          org_id: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          org_id?: string
          role?: Database["public"]["Enums"]["member_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "memberships_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          created_at: string
          id: string
          name: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
        }
        Relationships: []
      }
      patients: {
        Row: {
          address: string | null
          created_at: string
          dob: string
          email: string | null
          first_name: string
          id: string
          insurance: string | null
          last_name: string
          mrn: string
          org_id: string
          phone: string | null
          sex: Database["public"]["Enums"]["sex_at_birth"]
        }
        Insert: {
          address?: string | null
          created_at?: string
          dob: string
          email?: string | null
          first_name: string
          id?: string
          insurance?: string | null
          last_name: string
          mrn: string
          org_id: string
          phone?: string | null
          sex?: Database["public"]["Enums"]["sex_at_birth"]
        }
        Update: {
          address?: string | null
          created_at?: string
          dob?: string
          email?: string | null
          first_name?: string
          id?: string
          insurance?: string | null
          last_name?: string
          mrn?: string
          org_id?: string
          phone?: string | null
          sex?: Database["public"]["Enums"]["sex_at_birth"]
        }
        Relationships: [
          {
            foreignKeyName: "patients_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      problems: {
        Row: {
          description: string
          icd10: string | null
          id: string
          onset_date: string | null
          org_id: string
          patient_id: string
          status: Database["public"]["Enums"]["problem_status"]
        }
        Insert: {
          description: string
          icd10?: string | null
          id?: string
          onset_date?: string | null
          org_id: string
          patient_id: string
          status?: Database["public"]["Enums"]["problem_status"]
        }
        Update: {
          description?: string
          icd10?: string | null
          id?: string
          onset_date?: string | null
          org_id?: string
          patient_id?: string
          status?: Database["public"]["Enums"]["problem_status"]
        }
        Relationships: [
          {
            foreignKeyName: "problems_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "problems_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          credentials: string
          full_name: string
          user_id: string
        }
        Insert: {
          avatar_url?: string | null
          credentials?: string
          full_name?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          credentials?: string
          full_name?: string
          user_id?: string
        }
        Relationships: []
      }
      tasks: {
        Row: {
          assignee_id: string | null
          due_at: string | null
          id: string
          org_id: string
          patient_id: string | null
          priority: Database["public"]["Enums"]["task_priority"]
          status: Database["public"]["Enums"]["task_status"]
          title: string
        }
        Insert: {
          assignee_id?: string | null
          due_at?: string | null
          id?: string
          org_id: string
          patient_id?: string | null
          priority?: Database["public"]["Enums"]["task_priority"]
          status?: Database["public"]["Enums"]["task_status"]
          title: string
        }
        Update: {
          assignee_id?: string | null
          due_at?: string | null
          id?: string
          org_id?: string
          patient_id?: string | null
          priority?: Database["public"]["Enums"]["task_priority"]
          status?: Database["public"]["Enums"]["task_status"]
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tasks_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
      vitals: {
        Row: {
          bp_diastolic: number | null
          bp_systolic: number | null
          encounter_id: string | null
          heart_rate: number | null
          height_cm: number | null
          id: string
          org_id: string
          patient_id: string
          recorded_at: string
          resp_rate: number | null
          spo2: number | null
          temp_c: number | null
          weight_kg: number | null
        }
        Insert: {
          bp_diastolic?: number | null
          bp_systolic?: number | null
          encounter_id?: string | null
          heart_rate?: number | null
          height_cm?: number | null
          id?: string
          org_id: string
          patient_id: string
          recorded_at?: string
          resp_rate?: number | null
          spo2?: number | null
          temp_c?: number | null
          weight_kg?: number | null
        }
        Update: {
          bp_diastolic?: number | null
          bp_systolic?: number | null
          encounter_id?: string | null
          heart_rate?: number | null
          height_cm?: number | null
          id?: string
          org_id?: string
          patient_id?: string
          recorded_at?: string
          resp_rate?: number | null
          spo2?: number | null
          temp_c?: number | null
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "vitals_encounter_id_fkey"
            columns: ["encounter_id"]
            isOneToOne: false
            referencedRelation: "encounters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vitals_org_id_fkey"
            columns: ["org_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vitals_patient_id_fkey"
            columns: ["patient_id"]
            isOneToOne: false
            referencedRelation: "patients"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: { Args: { org: string; roles: string[] }; Returns: boolean }
      is_member: { Args: { org: string }; Returns: boolean }
    }
    Enums: {
      appointment_status:
        | "scheduled"
        | "arrived"
        | "completed"
        | "cancelled"
        | "no_show"
      encounter_status: "draft" | "signed" | "amended"
      medication_status: "active" | "discontinued"
      member_role: "admin" | "clinician" | "staff"
      problem_status: "active" | "resolved"
      severity: "mild" | "moderate" | "severe"
      sex_at_birth: "female" | "male" | "other" | "unknown"
      task_priority: "low" | "normal" | "high"
      task_status: "open" | "in_progress" | "done"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      appointment_status: [
        "scheduled",
        "arrived",
        "completed",
        "cancelled",
        "no_show",
      ],
      encounter_status: ["draft", "signed", "amended"],
      medication_status: ["active", "discontinued"],
      member_role: ["admin", "clinician", "staff"],
      problem_status: ["active", "resolved"],
      severity: ["mild", "moderate", "severe"],
      sex_at_birth: ["female", "male", "other", "unknown"],
      task_priority: ["low", "normal", "high"],
      task_status: ["open", "in_progress", "done"],
    },
  },
} as const

