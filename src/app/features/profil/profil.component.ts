import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Subject, debounceTime, distinctUntilChanged, switchMap, takeUntil } from 'rxjs';
import {
  BirthDate,
  Contact,
  EffectiveDate,
  Gender,
  Location,
  Member,
  Profile,
  Regime,
  createEmptyMember,
} from '../../core/models/profile.model';
import { City, GeoService } from '../../core/services/geo.service';
import { ProfileService } from '../../core/services/profile.service';

interface SelectOption<T> {
  value: T;
  label: string;
}

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="fade-in">
      <h2 class="text-2xl font-bold text-slate-900 mb-2">Votre profil</h2>
      <p class="text-slate-500 mb-8">
        Renseignez les informations nécessaires pour personnaliser votre comparaison.
      </p>

      <!-- Adherent section -->
      <section class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <h3 class="text-lg font-semibold text-slate-800 mb-4">Vous</h3>
        <ng-container
          [ngTemplateOutlet]="memberTpl"
          [ngTemplateOutletContext]="{ member: adherent(), update: updateAdherent.bind(this), years: adultYears }"
        ></ng-container>
      </section>

      <!-- Partner section -->
      <section
        *ngIf="showPartner()"
        class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6"
      >
        <h3 class="text-lg font-semibold text-slate-800 mb-4">Votre conjoint(e)</h3>
        <ng-container
          [ngTemplateOutlet]="memberTpl"
          [ngTemplateOutletContext]="{ member: partner(), update: updatePartner.bind(this), years: adultYears }"
        ></ng-container>
      </section>

      <!-- Children section -->
      <section
        *ngIf="showChildren()"
        class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6"
      >
        <div class="flex items-center justify-between mb-4">
          <h3 class="text-lg font-semibold text-slate-800">Enfants</h3>
          <button
            type="button"
            (click)="addChild()"
            class="text-sm bg-blue-50 hover:bg-blue-100 text-blue-700 px-3 py-2 rounded-lg font-medium transition-colors"
          >
            + Ajouter un enfant
          </button>
        </div>

        <div *ngIf="children().length === 0" class="text-sm text-slate-500">
          Aucun enfant ajouté pour l'instant.
        </div>

        <div *ngFor="let child of children(); let i = index" class="border-t border-slate-100 pt-4 mt-4 first:border-0 first:pt-0 first:mt-0">
          <div class="flex items-center justify-between mb-3">
            <span class="text-sm font-medium text-slate-700">Enfant {{ i + 1 }}</span>
            <button
              type="button"
              (click)="removeChild(i)"
              class="text-sm text-red-600 hover:text-red-700"
            >
              Supprimer
            </button>
          </div>
          <ng-container
            [ngTemplateOutlet]="memberTpl"
            [ngTemplateOutletContext]="{
              member: child,
              update: updateChildFn(i),
              years: childYears,
              hideRegime: true
            }"
          ></ng-container>
        </div>
      </section>

      <!-- Location section -->
      <section class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <h3 class="text-lg font-semibold text-slate-800 mb-4">Lieu d'habitation</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Code postal</label>
            <input
              type="text"
              maxlength="5"
              inputmode="numeric"
              pattern="[0-9]*"
              [ngModel]="location().postalCode"
              (ngModelChange)="onPostalCodeChange($event)"
              class="w-full border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              [ngClass]="{ 'border-red-500 focus:ring-red-500': postalCodeError() }"
              placeholder="75001"
            />
            <div *ngIf="postalCodeError()" class="text-xs text-red-600 mt-1">
              Le code postal doit contenir 5 chiffres.
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Ville</label>
            <select
              [ngModel]="location().city"
              (ngModelChange)="onCityChange($event)"
              [disabled]="cities().length === 0"
              class="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-400"
            >
              <option value="" disabled>
                {{ loadingCities() ? 'Chargement...' : (cities().length === 0 ? 'Saisissez un code postal' : 'Sélectionnez votre ville') }}
              </option>
              <option *ngFor="let city of cities()" [value]="city.nom">{{ city.nom }}</option>
            </select>
          </div>
        </div>
      </section>

      <!-- Effective date section -->
      <section class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <h3 class="text-lg font-semibold text-slate-800 mb-4">Date d'effet souhaitée</h3>
        <p class="text-sm text-slate-500 mb-4">
          La date de prise d'effet de votre contrat (minimum demain).
        </p>
        <div class="grid grid-cols-3 gap-3">
          <select
            [ngModel]="effectiveDate().day"
            (ngModelChange)="updateEffectiveDate({ day: +$event })"
            class="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option *ngFor="let d of days" [ngValue]="d">{{ d }}</option>
          </select>
          <select
            [ngModel]="effectiveDate().month"
            (ngModelChange)="updateEffectiveDate({ month: +$event })"
            class="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option *ngFor="let m of months" [ngValue]="m.value">{{ m.label }}</option>
          </select>
          <select
            [ngModel]="effectiveDate().year"
            (ngModelChange)="updateEffectiveDate({ year: +$event })"
            class="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option *ngFor="let y of effectiveYears" [ngValue]="y">{{ y }}</option>
          </select>
        </div>
        <div *ngIf="effectiveDateError()" class="text-xs text-red-600 mt-2">
          La date d'effet doit être au minimum demain et dans les 3 prochains mois.
        </div>
      </section>

      <!-- Contact section -->
      <section class="bg-white rounded-xl shadow-sm border border-slate-100 p-6 mb-6">
        <h3 class="text-lg font-semibold text-slate-800 mb-4">Coordonnées</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Prénom</label>
            <input
              type="text"
              [ngModel]="contact().firstname"
              (ngModelChange)="updateContact({ firstname: $event })"
              class="w-full border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Jean"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Nom</label>
            <input
              type="text"
              [ngModel]="contact().name"
              (ngModelChange)="updateContact({ name: $event })"
              class="w-full border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Dupont"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Email</label>
            <input
              type="email"
              [ngModel]="contact().email"
              (ngModelChange)="updateContact({ email: $event })"
              class="w-full border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              [ngClass]="{ 'border-red-500 focus:ring-red-500': emailError() }"
              placeholder="jean.dupont@email.fr"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Téléphone</label>
            <input
              type="tel"
              [ngModel]="contact().phone"
              (ngModelChange)="updateContact({ phone: $event })"
              class="w-full border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="+33 6 12 34 56 78"
            />
          </div>
        </div>
      </section>

      <div class="flex justify-between mt-8">
        <button
          type="button"
          (click)="back()"
          class="bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-lg font-medium transition-colors"
        >
          Retour
        </button>
        <button
          type="button"
          (click)="continue()"
          [disabled]="!canContinue()"
          class="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors disabled:bg-slate-300 disabled:cursor-not-allowed"
        >
          Continuer
        </button>
      </div>
    </div>

    <!-- Reusable member template -->
    <ng-template #memberTpl let-member="member" let-update="update" let-years="years" let-hideRegime="hideRegime">
      <div class="space-y-4">
        <div>
          <label class="block text-sm font-medium text-slate-700 mb-2">Civilité</label>
          <div class="inline-flex rounded-lg border border-slate-300 overflow-hidden">
            <button
              type="button"
              (click)="setGender(update, 'M')"
              class="px-5 py-2 text-sm font-medium transition-colors"
              [ngClass]="member.gender === 'M' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'"
            >
              Monsieur
            </button>
            <button
              type="button"
              (click)="setGender(update, 'F')"
              class="px-5 py-2 text-sm font-medium transition-colors border-l border-slate-300"
              [ngClass]="member.gender === 'F' ? 'bg-blue-600 text-white' : 'bg-white text-slate-700 hover:bg-slate-50'"
            >
              Madame
            </button>
          </div>
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700 mb-1">Date de naissance</label>
          <div class="grid grid-cols-3 gap-3">
            <select
              [ngModel]="member.birthDate.day"
              (ngModelChange)="setBirthDatePart(update, member, 'day', $event)"
              class="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option *ngFor="let d of days" [ngValue]="d">{{ d }}</option>
            </select>
            <select
              [ngModel]="member.birthDate.month"
              (ngModelChange)="setBirthDatePart(update, member, 'month', $event)"
              class="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option *ngFor="let m of months" [ngValue]="m.value">{{ m.label }}</option>
            </select>
            <select
              [ngModel]="member.birthDate.year"
              (ngModelChange)="setBirthDatePart(update, member, 'year', $event)"
              class="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option *ngFor="let y of years" [ngValue]="y">{{ y }}</option>
            </select>
          </div>
        </div>

        <div *ngIf="!hideRegime">
          <label class="block text-sm font-medium text-slate-700 mb-1">Régime obligatoire</label>
          <select
            [ngModel]="member.regime"
            (ngModelChange)="setRegime(update, $event)"
            class="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option *ngFor="let r of regimes" [ngValue]="r.value">{{ r.label }}</option>
          </select>
        </div>
      </div>
    </ng-template>
  `,
})
export class ProfilComponent implements OnInit, OnDestroy {
  private readonly profileService = inject(ProfileService);
  private readonly geoService = inject(GeoService);
  private readonly router = inject(Router);
  private readonly destroy$ = new Subject<void>();
  private readonly postalCodeInput$ = new Subject<string>();

  readonly profile = this.profileService.profile;
  readonly adherent = computed(() => this.profile().adherent);
  readonly partner = computed(() => this.profile().partner ?? createEmptyMember());
  readonly children = computed(() => this.profile().children ?? []);
  readonly location = computed(() => this.profile().location);
  readonly effectiveDate = computed(() => this.profile().effectiveDate);
  readonly contact = computed(() => this.profile().contact);
  readonly composition = computed(() => this.profile().composition);

  readonly showPartner = computed(
    () => this.composition() === 'couple' || this.composition() === 'famille'
  );
  readonly showChildren = computed(() => this.composition() === 'famille');

  readonly cities = signal<City[]>([]);
  readonly loadingCities = signal(false);

  readonly currentYear = new Date().getFullYear();
  readonly days: number[] = Array.from({ length: 31 }, (_, i) => i + 1);
  readonly months: SelectOption<number>[] = [
    { value: 1, label: 'Janvier' },
    { value: 2, label: 'Février' },
    { value: 3, label: 'Mars' },
    { value: 4, label: 'Avril' },
    { value: 5, label: 'Mai' },
    { value: 6, label: 'Juin' },
    { value: 7, label: 'Juillet' },
    { value: 8, label: 'Août' },
    { value: 9, label: 'Septembre' },
    { value: 10, label: 'Octobre' },
    { value: 11, label: 'Novembre' },
    { value: 12, label: 'Décembre' },
  ];
  readonly adultYears: number[] = Array.from(
    { length: 85 - 18 + 1 },
    (_, i) => this.currentYear - 18 - i
  );
  readonly childYears: number[] = Array.from(
    { length: 27 },
    (_, i) => this.currentYear - i
  );
  readonly effectiveYears: number[] = [this.currentYear, this.currentYear + 1];

  readonly regimes: SelectOption<Regime>[] = [
    { value: 'SS', label: 'Sécurité Sociale (Salarié)' },
    { value: 'TNS', label: 'Travailleur Non Salarié (TNS)' },
    { value: 'AGRI', label: 'Régime Agricole' },
    { value: 'FONCT', label: 'Fonctionnaire' },
  ];

  readonly postalCodeError = computed(() => {
    const pc = this.location().postalCode;
    return pc.length > 0 && pc.length !== 5;
  });

  readonly emailError = computed(() => {
    const email = this.contact().email;
    if (!email) return false;
    return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  });

  readonly effectiveDateError = computed(() => !this.isEffectiveDateValid());

  readonly canContinue = computed(() => {
    const a = this.adherent();
    if (!a?.birthDate?.year) return false;
    const loc = this.location();
    if (!loc.postalCode || loc.postalCode.length !== 5 || !loc.city) return false;
    const c = this.contact();
    if (!c.firstname || !c.name || !c.email || this.emailError()) return false;
    if (this.effectiveDateError()) return false;
    return true;
  });

  ngOnInit(): void {
    // Initialize effective date to tomorrow if not set or invalid
    if (!this.isEffectiveDateValid()) {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      this.profileService.update({
        effectiveDate: {
          day: tomorrow.getDate(),
          month: tomorrow.getMonth() + 1,
          year: tomorrow.getFullYear(),
        },
      });
    }

    // Ensure partner exists if needed
    if (this.showPartner() && !this.profile().partner) {
      this.profileService.update({ partner: createEmptyMember() });
    }

    // Pre-fetch cities if postal code already present
    const existingPostalCode = this.location().postalCode;
    if (existingPostalCode && existingPostalCode.length === 5) {
      this.fetchCities(existingPostalCode);
    }

    this.postalCodeInput$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((pc) => {
          if (pc.length !== 5) {
            this.cities.set([]);
            this.loadingCities.set(false);
            return [];
          }
          this.loadingCities.set(true);
          return this.geoService.getCities(pc);
        }),
        takeUntil(this.destroy$)
      )
      .subscribe((cities) => {
        this.loadingCities.set(false);
        this.cities.set(cities);
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setGender(update: (partial: Partial<Member>) => void, gender: Gender): void {
    update({ gender });
  }

  setBirthDatePart(
    update: (partial: Partial<Member>) => void,
    member: Member,
    part: keyof BirthDate,
    value: number | string
  ): void {
    const num = typeof value === 'string' ? Number(value) : value;
    const nextBirthDate: BirthDate = { ...member.birthDate, [part]: num };
    update({ birthDate: nextBirthDate });
  }

  setRegime(update: (partial: Partial<Member>) => void, regime: Regime): void {
    update({ regime });
  }

  updateAdherent(partial: Partial<Member>): void {
    this.profileService.update({ adherent: { ...this.adherent(), ...partial } });
  }

  updatePartner(partial: Partial<Member>): void {
    this.profileService.update({ partner: { ...this.partner(), ...partial } });
  }

  updateChildFn(index: number): (partial: Partial<Member>) => void {
    return (partial: Partial<Member>) => {
      const children = [...this.children()];
      children[index] = { ...children[index], ...partial };
      this.profileService.update({ children });
    };
  }

  addChild(): void {
    const child: Member = {
      ...createEmptyMember(),
      birthDate: { day: 1, month: 1, year: this.currentYear - 5 },
    };
    this.profileService.update({ children: [...this.children(), child] });
  }

  removeChild(index: number): void {
    const children = [...this.children()];
    children.splice(index, 1);
    this.profileService.update({ children });
  }

  onPostalCodeChange(value: string): void {
    const sanitized = (value ?? '').replace(/\D/g, '').slice(0, 5);
    const next: Location = { ...this.location(), postalCode: sanitized, city: '' };
    this.profileService.update({ location: next });
    this.postalCodeInput$.next(sanitized);
  }

  onCityChange(city: string): void {
    const loc = this.location();
    const next: Location = {
      ...loc,
      city,
      department: loc.postalCode ? loc.postalCode.slice(0, 2) : '',
    };
    this.profileService.update({ location: next });
  }

  updateContact(partial: Partial<Contact>): void {
    this.profileService.update({ contact: { ...this.contact(), ...partial } });
  }

  updateEffectiveDate(partial: Partial<EffectiveDate>): void {
    this.profileService.update({
      effectiveDate: { ...this.effectiveDate(), ...partial },
    });
  }

  back(): void {
    this.router.navigate(['/composition']);
  }

  continue(): void {
    if (!this.canContinue()) return;
    this.profileService.save();
    this.router.navigate(['/besoins']);
  }

  private fetchCities(postalCode: string): void {
    this.loadingCities.set(true);
    this.geoService.getCities(postalCode).subscribe((cities) => {
      this.loadingCities.set(false);
      this.cities.set(cities);
    });
  }

  private isEffectiveDateValid(): boolean {
    const ed = this.effectiveDate();
    if (!ed?.year) return false;
    const date = new Date(ed.year, ed.month - 1, ed.day);
    if (isNaN(date.getTime())) return false;
    const tomorrow = new Date();
    tomorrow.setHours(0, 0, 0, 0);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const max = new Date();
    max.setHours(0, 0, 0, 0);
    max.setMonth(max.getMonth() + 3);
    return date.getTime() >= tomorrow.getTime() && date.getTime() <= max.getTime();
  }
}
