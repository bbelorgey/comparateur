export type Composition = 'seul' | 'couple' | 'famille';
export type Regime = 'SS' | 'TNS' | 'AGRI' | 'FONCT';
export type Gender = 'M' | 'F';

export interface BirthDate {
  day: number;
  month: number;
  year: number;
}

export interface Member {
  gender: Gender;
  birthDate: BirthDate;
  regime: Regime;
}

export interface Location {
  postalCode: string;
  city: string;
  department: string;
}

export interface EffectiveDate {
  day: number;
  month: number;
  year: number;
}

export interface Contact {
  name: string;
  firstname: string;
  email: string;
  phone: string;
}

export interface Needs {
  hospiLevel: 100 | 150 | 200 | 300;
  dentalLevel: 100 | 150 | 200 | 250;
  hasOptical: boolean;
  hasPrivateRoom: boolean;
  hasAlternativeMedicine: boolean;
}

export interface Profile {
  composition: Composition;
  adherent: Member;
  partner?: Member;
  children?: Member[];
  location: Location;
  effectiveDate: EffectiveDate;
  contact: Contact;
  needs: Needs;
}

export const createEmptyMember = (): Member => ({
  gender: 'M',
  birthDate: { day: 1, month: 1, year: 1980 },
  regime: 'SS',
});

export const createEmptyProfile = (): Profile => ({
  composition: 'seul',
  adherent: createEmptyMember(),
  partner: undefined,
  children: [],
  location: { postalCode: '', city: '', department: '' },
  effectiveDate: { day: 1, month: 1, year: new Date().getFullYear() },
  contact: { name: '', firstname: '', email: '', phone: '' },
  needs: {
    hospiLevel: 100,
    dentalLevel: 100,
    hasOptical: false,
    hasPrivateRoom: false,
    hasAlternativeMedicine: false,
  },
});
