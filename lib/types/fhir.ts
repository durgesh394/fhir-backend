// FHIR Resource Types
export interface Patient {
  id?: string;
  resourceType: 'Patient';
  identifier?: Array<{
    system?: string;
    value?: string;
    type?: {
      coding?: Array<{
        system?: string;
        code?: string;
        display?: string;
      }>;
    };
  }>;
  name?: Array<{
    family?: string;
    given?: string[];
    use?: string;
  }>;
  gender?: string;
  birthDate?: string;
  address?: Array<{
    postalCode?: string;
    city?: string;
    state?: string;
    line?: string[];
  }>;
  extension?: Array<{
    url: string;
    valueCodeableConcept?: {
      coding?: Array<{
        system?: string;
        code?: string;
        display?: string;
      }>;
    };
    valueString?: string;
  }>;
}

export interface Encounter {
  id?: string;
  resourceType: 'Encounter';
  status?: string;
  class?: {
    system?: string;
    code?: string;
    display?: string;
  };
  type?: Array<{
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  }>;
  period?: {
    start?: string;
    end?: string;
  };
  participant?: Array<{
    type?: Array<{
      coding?: Array<{
        system?: string;
        code?: string;
        display?: string;
      }>;
    }>;
    individual?: {
      reference?: string;
      display?: string;
    };
  }>;
  serviceType?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
}

export interface Condition {
  id?: string;
  resourceType: 'Condition';
  clinicalStatus?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
  code?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
  onsetDateTime?: string;
  recordedDate?: string;
  note?: Array<{
    text?: string;
  }>;
}

export interface Procedure {
  id?: string;
  resourceType: 'Procedure';
  status?: string;
  code?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
  performedDateTime?: string;
  performedPeriod?: {
    start?: string;
    end?: string;
  };
  performer?: Array<{
    actor?: {
      reference?: string;
      display?: string;
    };
  }>;
}

export interface Observation {
  id?: string;
  resourceType: 'Observation';
  status?: string;
  code?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
  effectiveDateTime?: string;
  valueQuantity?: {
    value?: number;
    unit?: string;
    system?: string;
    code?: string;
  };
  valueString?: string;
  valueCodeableConcept?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
  component?: Array<{
    code?: {
      coding?: Array<{
        system?: string;
        code?: string;
        display?: string;
      }>;
    };
    valueQuantity?: {
      value?: number;
      unit?: string;
      system?: string;
      code?: string;
    };
  }>;
}

export interface MedicationStatement {
  id?: string;
  resourceType: 'MedicationStatement';
  status?: string;
  medicationCodeableConcept?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
  medicationReference?: {
    reference?: string;
    display?: string;
  };
  effectivePeriod?: {
    start?: string;
    end?: string;
  };
  dosage?: Array<{
    text?: string;
    route?: {
      coding?: Array<{
        system?: string;
        code?: string;
        display?: string;
      }>;
    };
  }>;
}

export interface AllergyIntolerance {
  id?: string;
  resourceType: 'AllergyIntolerance';
  clinicalStatus?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
  type?: string;
  category?: string[];
  code?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
  onsetDateTime?: string;
  reaction?: Array<{
    manifestation?: Array<{
      coding?: Array<{
        system?: string;
        code?: string;
        display?: string;
      }>;
    }>;
  }>;
}

export interface DocumentReference {
  id?: string;
  resourceType: 'DocumentReference';
  status?: string;
  type?: {
    coding?: Array<{
      system?: string;
      code?: string;
      display?: string;
    }>;
  };
  date?: string;
  content?: Array<{
    attachment?: {
      contentType?: string;
      url?: string;
    };
  }>;
  description?: string;
}

export interface FHIRBundle {
  resourceType: 'Bundle';
  type?: string;
  entry?: Array<{
    resource?: Patient | Encounter | Condition | Procedure | Observation | MedicationStatement | AllergyIntolerance | DocumentReference;
  }>;
  total?: number;
}

// Aggregated Patient Data Response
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

