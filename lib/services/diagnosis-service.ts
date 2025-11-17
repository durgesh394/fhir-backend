import { getEpicAuthService } from './epic-auth';
import { Condition, FHIRBundle, Diagnosis } from '../types/fhir';

export class DiagnosisService {
  /**
   * Get conditions/diagnoses for a patient
   */
  async getPatientDiagnoses(patientId: string, limit: number = 100): Promise<Condition[]> {
    const client = await getEpicAuthService().getAuthenticatedClient();
    const response = await client.get<FHIRBundle>(
      `/Condition?patient=${patientId}&_count=${limit}&_sort=-recorded-date`
    );
    
    return (response.data.entry || [])
      .map((entry) => entry.resource as Condition)
      .filter((condition) => condition.resourceType === 'Condition');
  }

  /**
   * Extract diagnosis information from FHIR Condition resource
   */
  extractDiagnosis(condition: Condition): Diagnosis {
    const diagnosis: Diagnosis = {};

    // Extract ICD-10 code
    const icd10Coding = condition.code?.coding?.find(
      (coding) => coding.system === 'http://hl7.org/fhir/sid/icd-10-cm' ||
                  coding.system === 'http://hl7.org/fhir/sid/icd-10' ||
                  coding.system?.includes('icd-10')
    );
    
    if (icd10Coding) {
      diagnosis.code = icd10Coding.code;
      diagnosis.display = icd10Coding.display;
      diagnosis.system = icd10Coding.system;
    } else if (condition.code?.coding?.[0]) {
      // Fallback to any coding if ICD-10 not found
      diagnosis.code = condition.code.coding[0].code;
      diagnosis.display = condition.code.coding[0].display;
      diagnosis.system = condition.code.coding[0].system;
    }

    // Extract status
    diagnosis.status = condition.clinicalStatus?.coding?.[0]?.code || 
                      condition.clinicalStatus?.coding?.[0]?.display;

    // Extract onset date
    diagnosis.onsetDate = condition.onsetDateTime || condition.recordedDate;

    return diagnosis;
  }
}

export const diagnosisService = new DiagnosisService();

