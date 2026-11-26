import { ChangeDetectorRef, Component, HostListener, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { DashboardService } from '../../services/dashboard.service';
import {
  SettingsPreferences,
  SettingsPreferencesService,
  StaffMember,
  WorkspaceLanguage,
  WorkspaceTheme,
} from '../../services/settings-preferences.service';
import { SystemHealth, SystemHealthService } from '../../services/system-health.service';

type SettingsSection = 'about-store' | 'appearance-language' | 'staff-permissions' |
  'subscriptions-gift-cards' | 'privacy-center' | 'terms-conditions' |
  'help-support' | 'system-diagnostics';
type PermissionKey = keyof SettingsPreferences['permissions'];
type PrivacyKey = keyof SettingsPreferences['privacy'];
type ExportFormat = 'json' | 'csv';

interface PolicySummary {
  id: string;
  title: string;
  updated: string;
  summary: string;
}

@Component({
  selector: 'app-settings',
  standalone: false,
  templateUrl: './settings.component.html',
})
export class SettingsComponent implements OnInit {
  readonly sections: Array<{ id: SettingsSection; label: string; icon: string }> = [
    { id: 'about-store', label: 'About Store', icon: 'bi-shop' },
    { id: 'appearance-language', label: 'Appearance & Language', icon: 'bi-palette' },
    { id: 'staff-permissions', label: 'Staff & Permissions', icon: 'bi-people' },
    { id: 'subscriptions-gift-cards', label: 'Subscriptions & Gift Cards', icon: 'bi-credit-card' },
    { id: 'privacy-center', label: 'Privacy Center', icon: 'bi-shield-check' },
    { id: 'terms-conditions', label: 'Terms & Conditions', icon: 'bi-file-earmark-text' },
    { id: 'help-support', label: 'Help & Support', icon: 'bi-question-circle' },
  ];

  readonly languages: Array<{ code: WorkspaceLanguage; label: string; currency: string }> = [
    { code: 'en-US', label: 'English (US)', currency: 'USD' },
    { code: 'en-GB', label: 'English (UK)', currency: 'GBP' },
    { code: 'en-IN', label: 'English (India)', currency: 'INR' },
    { code: 'hi-IN', label: 'Hindi', currency: 'INR' },
    { code: 'kn-IN', label: 'Kannada', currency: 'INR' },
    { code: 'es-ES', label: 'Spanish', currency: 'EUR' },
    { code: 'fr-FR', label: 'French', currency: 'EUR' },
  ];

  readonly policies: PolicySummary[] = [
    {
      id: 'merchant-terms',
      title: 'Merchant Terms of Service',
      updated: 'Workspace summary',
      summary: 'Defines acceptable use of the internal retail operations workspace. A company-approved agreement has not been configured.',
    },
    {
      id: 'returns-policy',
      title: 'Return & Refund Policy',
      updated: 'Workspace summary',
      summary: 'Summarizes how staff may record returns and refunds. This application does not process payments or issue refunds.',
    },
    {
      id: 'data-processing',
      title: 'Data Processing Agreement',
      updated: 'Workspace summary',
      summary: 'Describes the handling of customer and order data. Configure your organization-approved data processing terms before relying on this summary.',
    },
  ];

  readonly storeForm: FormGroup<{
    storeName: FormControl<string>;
    contactEmail: FormControl<string>;
    phone: FormControl<string>;
    taxId: FormControl<string>;
    descriptionAddress: FormControl<string>;
  }>;
  readonly inviteForm: FormGroup<{
    name: FormControl<string>;
    email: FormControl<string>;
    role: FormControl<StaffMember['role']>;
  }>;

  health: SystemHealth | null = null;
  healthLoading = false;
  healthError = '';
  preferenceError = '';
  notice = '';
  exportError = '';
  exportLoading = false;
  voucherCode = '';
  voucherMessage = '';
  selectedTheme: WorkspaceTheme = 'light';
  selectedLanguage: WorkspaceLanguage = 'en-IN';
  staff: StaffMember[] = [];
  permissions: SettingsPreferences['permissions'] = {
    manageOrders: true,
    editCatalogue: true,
    deleteRecords: false,
  };
  privacy: SettingsPreferences['privacy'] = {
    maskCustomerData: false,
    retainOrderAuditLog: true,
    analyticsSharing: false,
  };
  giftCardRedemption = false;
  inviteOpen = false;
  termsModal: PolicySummary | null = null;
  expandedPolicy = '';
  activeSection: SettingsSection = 'about-store';
  settingsSearch = '';

  constructor(
    private readonly formBuilder: FormBuilder,
    private readonly systemHealth: SystemHealthService,
    private readonly preferencesService: SettingsPreferencesService,
    private readonly dashboard: DashboardService,
    private readonly changeDetector: ChangeDetectorRef,
  ) {
    this.storeForm = this.formBuilder.nonNullable.group({
      storeName: ['Merchflow Retail Operations', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      contactEmail: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
      phone: ['', [Validators.maxLength(30), Validators.pattern(/^[+()\d.\-\s]*$/)]],
      taxId: ['', [Validators.maxLength(30)]],
      descriptionAddress: ['', [Validators.required, Validators.maxLength(500)]],
    });
    this.inviteForm = this.formBuilder.nonNullable.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(254)]],
      role: this.formBuilder.nonNullable.control<StaffMember['role']>('Store Manager', Validators.required),
    });
  }

  ngOnInit(): void {
    const stored = this.preferencesService.load();
    this.preferenceError = stored.error ?? '';
    this.applyPreferences(stored.preferences);
    this.refreshHealth();
  }

  @HostListener('window:keydown', ['$event'])
  handleThemeShortcut(event: KeyboardEvent): void {
    if (!event.altKey || event.key.toLowerCase() !== 't') return;
    const target = event.target;
    if (target instanceof HTMLElement && (
      target.isContentEditable ||
      ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
    )) return;
    event.preventDefault();
    this.setTheme(this.selectedTheme === 'light' ? 'dark' : 'light');
  }

  saveStore(): void {
    if (this.storeForm.invalid) {
      this.storeForm.markAllAsTouched();
      return;
    }
    const result = this.persist({
      storeName: this.storeForm.controls.storeName.value.trim(),
      contactEmail: this.storeForm.controls.contactEmail.value.trim(),
      phone: this.storeForm.controls.phone.value.trim(),
      taxId: this.storeForm.controls.taxId.value.trim(),
      descriptionAddress: this.storeForm.controls.descriptionAddress.value.trim(),
    });
    if (!result) this.notice = 'Store profile saved in this browser.';
  }

  setTheme(theme: WorkspaceTheme): void {
    this.selectedTheme = theme;
    document.body.classList.toggle('theme-dark', theme === 'dark');
    const result = this.persist({ theme });
    this.notice = result ? '' : `${theme === 'dark' ? 'Espresso Night' : 'Mocha & Sand'} theme selected and saved.`;
  }

  saveLanguage(): void {
    const result = this.persist({ language: this.selectedLanguage });
    if (!result) this.notice = 'Language and regional format preference saved.';
  }

  togglePermission(key: PermissionKey, checked: boolean): void {
    this.permissions = { ...this.permissions, [key]: checked };
    this.savePreferencePatch({ permissions: this.permissions }, 'Permission preferences saved locally.');
  }

  togglePrivacy(key: PrivacyKey, checked: boolean): void {
    this.privacy = { ...this.privacy, [key]: checked };
    this.savePreferencePatch({ privacy: this.privacy }, 'Privacy preferences saved locally.');
  }

  setGiftCardRedemption(enabled: boolean): void {
    this.giftCardRedemption = enabled;
    this.savePreferencePatch({ giftCardRedemption: enabled }, 'Gift card preference saved locally.');
  }

  openInvite(): void {
    this.inviteForm.reset({ name: '', email: '', role: 'Store Manager' });
    this.inviteOpen = true;
  }

  inviteStaff(): void {
    if (this.inviteForm.invalid) {
      this.inviteForm.markAllAsTouched();
      return;
    }
    const member: StaffMember = {
      id: `${Date.now()}`,
      name: this.inviteForm.controls.name.value.trim(),
      email: this.inviteForm.controls.email.value.trim(),
      role: this.inviteForm.controls.role.value,
    };
    const updatedStaff = [...this.staff, member];
    const result = this.persist({ staff: updatedStaff });
    if (!result) {
      this.staff = updatedStaff;
      this.inviteOpen = false;
      this.notice = 'Staff entry saved locally. This application does not send invitations or enforce permissions.';
    }
  }

  removeStaff(memberId: string): void {
    const updatedStaff = this.staff.filter((member) => member.id !== memberId);
    const result = this.persist({ staff: updatedStaff });
    if (!result) {
      this.staff = updatedStaff;
      this.notice = 'Staff entry removed from this browser.';
    }
  }

  applyVoucher(): void {
    this.voucherMessage = this.voucherCode.trim()
      ? 'Voucher redemption is not connected to a POS or checkout service; no code was redeemed.'
      : 'Enter a voucher code first.';
  }

  downloadStoreData(format: ExportFormat): void {
    this.exportLoading = true;
    this.exportError = '';
    this.dashboard.loadSummary().subscribe({
      next: (data) => {
        const content = format === 'json' ? JSON.stringify(data, null, 2) : this.toCsv(data);
        const mimeType = format === 'json' ? 'application/json' : 'text/csv';
        const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `merchflow-store-data.${format}`;
        link.click();
        URL.revokeObjectURL(url);
        this.exportLoading = false;
        this.notice = `Store data exported as ${format.toUpperCase()}.`;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.exportLoading = false;
        this.exportError = 'Could not export store data. Check API connectivity and try again.';
        this.changeDetector.markForCheck();
      },
    });
  }

  refreshHealth(): void {
    this.healthLoading = true;
    this.healthError = '';
    this.systemHealth.getHealth().subscribe({
      next: (health) => {
        this.health = health;
        this.healthLoading = false;
        this.changeDetector.markForCheck();
      },
      error: () => {
        this.health = null;
        this.healthError = 'Could not retrieve application and database status. Check the backend connection and retry.';
        this.healthLoading = false;
        this.changeDetector.markForCheck();
      },
    });
  }

  isUp(status: string | undefined): boolean {
    return status?.toUpperCase() === 'UP';
  }

  fieldInvalid(field: keyof typeof this.storeForm.controls): boolean {
    const control = this.storeForm.controls[field];
    return control.invalid && (control.touched || control.dirty);
  }

  languagePreview(): string {
    const choice = this.languages.find((language) => language.code === this.selectedLanguage);
    if (!choice) return '';
    const number = new Intl.NumberFormat(choice.code, { style: 'currency', currency: choice.currency }).format(12345.67);
    const date = new Intl.DateTimeFormat(choice.code, { dateStyle: 'medium' }).format(new Date('2026-03-08T12:00:00'));
    return `${number} · ${date}`;
  }

  filteredSections(): SettingsSection[] {
    const search = this.settingsSearch.trim().toLowerCase();
    return this.sections
      .filter((section) => !search || section.label.toLowerCase().includes(search))
      .map((section) => section.id);
  }

  openTerms(policy: PolicySummary): void {
    this.termsModal = policy;
  }

  closeTerms(): void {
    this.termsModal = null;
  }

  onAnchorChange(section: SettingsSection): void {
    this.activeSection = section;
    this.changeDetector.markForCheck();
  }

  get currentStoreName(): string {
    return this.storeForm.controls.storeName.value || 'Merchflow Retail Operations';
  }

  get languageLabel(): string {
    return this.languages.find((language) => language.code === this.selectedLanguage)?.label ?? 'English (India)';
  }

  private applyPreferences(preferences: SettingsPreferences): void {
    this.storeForm.patchValue({
      storeName: preferences.storeName,
      contactEmail: preferences.contactEmail,
      phone: preferences.phone,
      taxId: preferences.taxId,
      descriptionAddress: preferences.descriptionAddress,
    });
    this.selectedTheme = preferences.theme;
    this.selectedLanguage = preferences.language;
    this.permissions = preferences.permissions;
    this.privacy = preferences.privacy;
    this.giftCardRedemption = preferences.giftCardRedemption;
    this.staff = preferences.staff;
    document.body.classList.toggle('theme-dark', this.selectedTheme === 'dark');
  }

  private persist(patch: Partial<SettingsPreferences>): string | null {
    const loaded = this.preferencesService.load();
    if (loaded.error && !this.preferenceError) this.preferenceError = loaded.error;
    const next: SettingsPreferences = {
      ...loaded.preferences,
      ...patch,
      permissions: patch.permissions ?? loaded.preferences.permissions,
      privacy: patch.privacy ?? loaded.preferences.privacy,
      staff: patch.staff ?? loaded.preferences.staff,
      theme: patch.theme ?? loaded.preferences.theme,
      language: patch.language ?? loaded.preferences.language,
      giftCardRedemption: patch.giftCardRedemption ?? loaded.preferences.giftCardRedemption,
      storeName: patch.storeName ?? loaded.preferences.storeName,
      contactEmail: patch.contactEmail ?? loaded.preferences.contactEmail,
      phone: patch.phone ?? loaded.preferences.phone,
      taxId: patch.taxId ?? loaded.preferences.taxId,
      descriptionAddress: patch.descriptionAddress ?? loaded.preferences.descriptionAddress,
    };
    const error = this.preferencesService.save(next);
    this.preferenceError = error ?? '';
    if (error) this.notice = '';
    return error;
  }

  private savePreferencePatch(patch: Partial<SettingsPreferences>, message: string): void {
    const result = this.persist(patch);
    this.notice = result ? '' : message;
  }

  private toCsv(data: {
    categories: Array<Record<string, unknown>>;
    products: Array<Record<string, unknown>>;
    customers: Array<Record<string, unknown>>;
    orders: Array<Record<string, unknown>>;
  }): string {
    const rows = [
      ['entity', 'recordId', 'data'],
      ...Object.entries(data).flatMap(([entity, records]) =>
        records.map((record) => [
          entity,
          String(record['categoryId'] ?? record['productId'] ?? record['customerId'] ?? record['orderId'] ?? ''),
          JSON.stringify(record),
        ]),
      ),
    ];
    return rows.map((row) => row.map((value) => `"${value.replaceAll('"', '""')}"`).join(',')).join('\r\n');
  }
}
