import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { EDUCATION_TEMPLATES } from '../data/clinicalData';
import { db } from '../firebase';
import type {
  EducationTemplate,
  PatientPackage,
  TeachBackResult,
} from '../types/clinical';

/**
 * Firestore Collection Constants
 */
export const COLLECTIONS = {
  TEMPLATES: 'templates',
  PATIENT_PACKAGES: 'patient_packages',
} as const;

const STORAGE_KEYS = {
  TEMPLATES: 'medibridge_firestore_templates_v1',
  PACKAGES: 'medibridge_firestore_patient_packages_v1',
} as const;

/**
 * Firestore rejects fields with `undefined` values.
 * Recursively strips `undefined` properties before writing documents.
 */
function sanitizeForFirestore<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeForFirestore(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        cleaned[k] = sanitizeForFirestore(v);
      }
    }
    return cleaned as T;
  }
  return value;
}

export interface RepositoryAdapter {
  listTemplates(): Promise<EducationTemplate[]>;
  listPackages(): Promise<PatientPackage[]>;
  getPackageById(id: string): Promise<PatientPackage | null>;
  savePackage(pkg: PatientPackage): Promise<PatientPackage>;
  updateTeachBackResult(
    packageId: string,
    result: TeachBackResult,
  ): Promise<PatientPackage | null>;
  deletePackage(id: string): Promise<void>;
}

class FirestoreClinicalRepository implements RepositoryAdapter {
  private readStoragePackages(): PatientPackage[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PACKAGES);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private writeStoragePackages(packages: PatientPackage[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PACKAGES, JSON.stringify(packages));
    } catch {
      // Ignore quota errors cleanly
    }
  }

  async listTemplates(): Promise<EducationTemplate[]> {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.TEMPLATES);
      if (!raw) {
        localStorage.setItem(
          STORAGE_KEYS.TEMPLATES,
          JSON.stringify(EDUCATION_TEMPLATES),
        );
        return EDUCATION_TEMPLATES;
      }
      const parsed = JSON.parse(raw) as EducationTemplate[];
      if (!Array.isArray(parsed) || parsed.length < EDUCATION_TEMPLATES.length) {
        localStorage.setItem(
          STORAGE_KEYS.TEMPLATES,
          JSON.stringify(EDUCATION_TEMPLATES),
        );
        return EDUCATION_TEMPLATES;
      }
      return parsed;
    } catch {
      return EDUCATION_TEMPLATES;
    }
  }

  async listPackages(): Promise<PatientPackage[]> {
    const localPackages = this.readStoragePackages();
    try {
      const q = query(
        collection(db, COLLECTIONS.PATIENT_PACKAGES),
        orderBy('createdAt', 'desc'),
        limit(30),
      );
      const snapshot = await getDocs(q);
      if (!snapshot.empty) {
        const remoteMap = new Map<string, PatientPackage>();
        snapshot.forEach((d) => {
          remoteMap.set(d.id, d.data() as PatientPackage);
        });
        for (const localPkg of localPackages) {
          if (!remoteMap.has(localPkg.id)) {
            remoteMap.set(localPkg.id, localPkg);
          }
        }
        const merged = Array.from(remoteMap.values())
          .sort(
            (a, b) =>
              new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
          )
          .slice(0, 30);
        this.writeStoragePackages(merged);
        return merged;
      }
    } catch (error) {
      console.error('Firestore listPackages fallback to localStorage:', error);
    }

    return localPackages.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  async getPackageById(id: string): Promise<PatientPackage | null> {
    const cleanId = id.trim();
    if (!cleanId) return null;

    // 1. Prioritize Firestore `patient_packages` for cross-device QR scanning
    try {
      const docRef = doc(db, COLLECTIONS.PATIENT_PACKAGES, cleanId);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const remotePkg = snap.data() as PatientPackage;
        const localPackages = this.readStoragePackages().filter(
          (p) => p.id !== cleanId,
        );
        this.writeStoragePackages([remotePkg, ...localPackages].slice(0, 30));
        return remotePkg;
      }
    } catch (error) {
      console.error('Firestore getDoc error:', error);
    }

    // 2. Fallback to localStorage cache
    const localPackages = this.readStoragePackages();
    const localMatch = localPackages.find((pkg) => pkg.id === cleanId);
    if (localMatch) {
      return localMatch;
    }

    // 3. Fallback to Express in-memory relay
    try {
      const res = await fetch(`/api/packages/${encodeURIComponent(cleanId)}`);
      if (!res.ok) return null;
      const remotePkg = (await res.json()) as PatientPackage;
      this.writeStoragePackages([remotePkg, ...localPackages].slice(0, 30));
      return remotePkg;
    } catch {
      return null;
    }
  }

  async savePackage(pkg: PatientPackage): Promise<PatientPackage> {
    const current = this.readStoragePackages().filter((p) => p.id !== pkg.id);
    const updated = [pkg, ...current].slice(0, 30);
    this.writeStoragePackages(updated);

    // Sync asynchronously to Firestore `patient_packages` with package ID as Document ID
    try {
      const docRef = doc(db, COLLECTIONS.PATIENT_PACKAGES, pkg.id);
      await setDoc(docRef, sanitizeForFirestore(pkg));
    } catch (error) {
      console.error('Firestore setDoc error:', error);
    }

    // Also mirror to Express memory store
    try {
      await fetch('/api/packages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pkg),
      });
    } catch {
      // Non-blocking mirror
    }

    return pkg;
  }

  async updateTeachBackResult(
    packageId: string,
    result: TeachBackResult,
  ): Promise<PatientPackage | null> {
    const timestamp = new Date().toISOString();
    const enrichedResult: TeachBackResult = {
      ...result,
      updatedAt: timestamp,
      completedAt: result.passed ? result.completedAt || timestamp : undefined,
    };
    const sanitizedResult = sanitizeForFirestore(enrichedResult);

    // 1. Update local cache immediately
    const current = this.readStoragePackages();
    let updatedPkg: PatientPackage | null = null;
    const nextList = current.map((pkg) => {
      if (pkg.id === packageId) {
        updatedPkg = { ...pkg, teachBackResult: sanitizedResult };
        return updatedPkg;
      }
      return pkg;
    });
    if (updatedPkg) {
      this.writeStoragePackages(nextList);
    }

    // 2. Update Firestore document via updateDoc
    try {
      const docRef = doc(db, COLLECTIONS.PATIENT_PACKAGES, packageId);
      await updateDoc(docRef, {
        teachBackResult: sanitizedResult,
        teachBackUpdatedAt: timestamp,
      });
    } catch (error) {
      console.error('Firestore updateDoc error:', error);
    }

    // 3. Mirror to Express store
    try {
      const res = await fetch(
        `/api/packages/${encodeURIComponent(packageId)}/teachback`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sanitizedResult),
        },
      );
      if (res.ok && !updatedPkg) {
        updatedPkg = (await res.json()) as PatientPackage;
      }
    } catch {
      // Non-blocking mirror
    }

    return updatedPkg;
  }

  async deletePackage(id: string): Promise<void> {
    const next = this.readStoragePackages().filter((pkg) => pkg.id !== id);
    this.writeStoragePackages(next);
  }
}

export const clinicalRepository: RepositoryAdapter =
  new FirestoreClinicalRepository();
