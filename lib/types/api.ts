// API Response Types
export interface AuthResponse {
  success: boolean;
  message: string;
  tokenLength?: number;
  tokenPreview?: string;
  token?: string; // full access token (for debugging / manual calls)
  error?: string;
}

export interface PatientDemographics {
  mrn?: string;
  dob?: string;
  sex?: string;
  race?: string;
  ethnicity?: string;
  zipCode?: string;
  name?: {
    family?: string;
    given?: string[];
  };
}

export interface EncounterDetail {
  visitDate?: string;
  providerType?: string;
  encounterType?: string;
  status?: string;
}

export interface Diagnosis {
  code?: string;
  display?: string;
  system?: string;
  onsetDate?: string;
  status?: string;
}

export interface ProcedureDetail {
  code?: string;
  display?: string;
  system?: string;
  performedDate?: string;
  status?: string;
}

export interface VitalSign {
  type?: string;
  code?: string;
  display?: string;
  value?: number | string;
  unit?: string;
  date?: string;
}

export interface LabResult {
  code?: string;
  display?: string;
  system?: string;
  value?: number | string;
  unit?: string;
  date?: string;
}

export interface Medication {
  code?: string;
  display?: string;
  status?: string;
  startDate?: string;
  endDate?: string;
  dosage?: string;
}

export interface Allergy {
  code?: string;
  display?: string;
  type?: string;
  status?: string;
  onsetDate?: string;
  reaction?: string[];
}

export interface Problem {
  code?: string;
  display?: string;
  status?: string;
  onsetDate?: string;
  recordedDate?: string;
}

export interface ClinicalNote {
  type?: string;
  date?: string;
  description?: string;
  url?: string;
}

export interface PatientDataResponse {
  demographics: PatientDemographics;
  encounters: EncounterDetail[];
  diagnoses: Diagnosis[];
  procedures: ProcedureDetail[];
  vitals: VitalSign[];
  labResults: LabResult[];
  medications: Medication[];
  allergies: Allergy[];
  problems: Problem[];
  clinicalNotes: ClinicalNote[];
}

export interface ApiError {
  error: string;
  message?: string;
}

