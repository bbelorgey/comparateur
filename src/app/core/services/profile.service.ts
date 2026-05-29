import { Injectable, computed, signal } from '@angular/core';
import { Profile, createEmptyProfile } from '../models/profile.model';

const STORAGE_KEY = 'comparateur:profile';

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private readonly _profile = signal<Profile>(this.loadInitial());

  readonly profile = this._profile.asReadonly();

  readonly isCompositionCompleted = computed(() => {
    const p = this._profile();
    return !!p.composition;
  });

  readonly isProfilCompleted = computed(() => {
    const p = this._profile();
    const hasAdherent = !!p.adherent?.birthDate?.year && p.adherent.birthDate.year > 1900;
    const hasLocation = !!p.location?.postalCode && p.location.postalCode.length === 5 && !!p.location.city;
    const hasContact = !!p.contact?.email && !!p.contact?.name && !!p.contact?.firstname;
    return hasAdherent && hasLocation && hasContact;
  });

  readonly isBesoinsCompleted = computed(() => {
    const p = this._profile();
    return !!p.needs && !!p.needs.hospiLevel && !!p.needs.dentalLevel;
  });

  isStepCompleted(step: 'composition' | 'profil' | 'besoins'): boolean {
    switch (step) {
      case 'composition':
        return this.isCompositionCompleted();
      case 'profil':
        return this.isProfilCompleted();
      case 'besoins':
        return this.isBesoinsCompleted();
    }
  }

  update(partial: Partial<Profile>): void {
    this._profile.update((current) => ({ ...current, ...partial }));
    this.save();
  }

  save(): void {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._profile()));
    } catch {
      // ignore
    }
  }

  load(): void {
    this._profile.set(this.loadInitial());
  }

  reset(): void {
    this._profile.set(createEmptyProfile());
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  private loadInitial(): Profile {
    if (typeof localStorage === 'undefined') return createEmptyProfile();
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createEmptyProfile();
      const parsed = JSON.parse(raw) as Profile;
      return { ...createEmptyProfile(), ...parsed };
    } catch {
      return createEmptyProfile();
    }
  }
}
