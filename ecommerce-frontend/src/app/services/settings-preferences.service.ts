import { Injectable } from '@angular/core';

export type WorkspaceTheme = 'light' | 'dark';
export type WorkspaceLanguage = 'en-US' | 'en-GB' | 'en-IN' | 'hi-IN' | 'kn-IN' | 'es-ES' | 'fr-FR';

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: 'Owner' | 'Store Manager' | 'Inventory Clerk';
}

export interface SettingsPreferences {
  storeName: string;
  contactEmail: string;
  phone: string;
  taxId: string;
  descriptionAddress: string;
  theme: WorkspaceTheme;
  language: WorkspaceLanguage;
  permissions: {
    manageOrders: boolean;
    editCatalogue: boolean;
    deleteRecords: boolean;
  };
  giftCardRedemption: boolean;
  privacy: {
    maskCustomerData: boolean;
    retainOrderAuditLog: boolean;
    analyticsSharing: boolean;
  };
  staff: StaffMember[];
}

const STORAGE_KEY = 'merchflow.workspace-settings.v1';

const DEFAULT_PREFERENCES: SettingsPreferences = {
  storeName: 'Merchflow Retail Operations',
  contactEmail: '',
  phone: '',
  taxId: '',
  descriptionAddress: '',
  theme: 'light',
  language: 'en-IN',
  permissions: {
    manageOrders: true,
    editCatalogue: true,
    deleteRecords: false,
  },
  giftCardRedemption: false,
  privacy: {
    maskCustomerData: false,
    retainOrderAuditLog: true,
    analyticsSharing: false,
  },
  staff: [],
};

@Injectable({ providedIn: 'root' })
export class SettingsPreferencesService {
  load(): { preferences: SettingsPreferences; error: string | null } {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return { preferences: structuredClone(DEFAULT_PREFERENCES), error: null };
      return {
        preferences: this.mergePreferences(JSON.parse(saved) as Partial<SettingsPreferences>),
        error: null,
      };
    } catch (error) {
      console.error('Unable to load saved Merchflow settings.', error);
      return {
        preferences: structuredClone(DEFAULT_PREFERENCES),
        error: 'Saved preferences could not be read. Defaults are shown until you save them again.',
      };
    }
  }

  save(preferences: SettingsPreferences): string | null {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
      return null;
    } catch (error) {
      console.error('Unable to save Merchflow settings.', error);
      return 'Settings could not be saved in this browser. Check storage availability and try again.';
    }
  }

  private mergePreferences(saved: Partial<SettingsPreferences>): SettingsPreferences {
    return {
      ...DEFAULT_PREFERENCES,
      ...saved,
      permissions: { ...DEFAULT_PREFERENCES.permissions, ...saved.permissions },
      privacy: { ...DEFAULT_PREFERENCES.privacy, ...saved.privacy },
      staff: Array.isArray(saved.staff) ? saved.staff : [],
    };
  }
}
