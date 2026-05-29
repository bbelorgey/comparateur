import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, of } from 'rxjs';

export interface City {
  nom: string;
  code: string;
}

interface GeoApiResponse {
  nom: string;
  code: string;
}

@Injectable({ providedIn: 'root' })
export class GeoService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'https://geo.api.gouv.fr/communes';

  getCities(postalCode: string): Observable<City[]> {
    if (!postalCode || postalCode.length !== 5) {
      return of([]);
    }
    const url = `${this.baseUrl}?codePostal=${postalCode}&fields=nom&limit=10`;
    return this.http.get<GeoApiResponse[]>(url).pipe(
      map((response) =>
        (response ?? [])
          .map((c) => ({ nom: c.nom, code: c.code }))
          .sort((a, b) => a.nom.localeCompare(b.nom, 'fr'))
      ),
      catchError(() => of([]))
    );
  }
}
