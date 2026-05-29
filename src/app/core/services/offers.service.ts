import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, shareReplay } from 'rxjs';
import { Offer, OfferSortBy } from '../models/offer.model';
import { Profile } from '../models/profile.model';

@Injectable({ providedIn: 'root' })
export class OffersService {
  private readonly http = inject(HttpClient);
  private offers$?: Observable<Offer[]>;

  private loadOffers(): Observable<Offer[]> {
    if (!this.offers$) {
      this.offers$ = this.http
        .get<Offer[]>('assets/mock-offers.json')
        .pipe(shareReplay({ bufferSize: 1, refCount: false }));
    }
    return this.offers$;
  }

  getOffers(profile: Profile): Observable<Offer[]> {
    return this.loadOffers().pipe(
      map((offers) => this.filterAndSort(offers, profile))
    );
  }

  sortOffers(offers: Offer[], by: OfferSortBy): Offer[] {
    const copy = [...offers];
    if (by === 'price') {
      return copy.sort((a, b) => a.rate - b.rate);
    }
    return copy.sort((a, b) => {
      if (b.stars !== a.stars) return b.stars - a.stars;
      return a.rate - b.rate;
    });
  }

  private filterAndSort(offers: Offer[], profile: Profile): Offer[] {
    const needs = profile.needs;
    let filtered = offers.filter((o) => {
      if (needs?.hospiLevel && o.coverages.hospi < needs.hospiLevel) return false;
      if (needs?.dentalLevel && o.coverages.dental < needs.dentalLevel) return false;
      return true;
    });

    if (needs?.hasOptical) {
      filtered = filtered.filter((o) => o.coverages.optical > 0);
    }
    if (needs?.hasAlternativeMedicine) {
      filtered = filtered.filter((o) => o.coverages.alternativeMedicine > 0);
    }
    if (needs?.hasPrivateRoom) {
      filtered = filtered.filter((o) => o.coverages.privateRoom > 0);
    }

    return filtered.sort((a, b) => a.rate - b.rate);
  }
}
