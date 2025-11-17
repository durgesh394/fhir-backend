import { getEpicAuthService } from './epic-auth';
import { MedicationStatement, AllergyIntolerance, FHIRBundle, Medication, Allergy } from '../types/fhir';

export class MedicationAllergyService {
  /**
   * Get medications for a patient
   */
  async getPatientMedications(patientId: string, limit: number = 100): Promise<MedicationStatement[]> {
    const client = await getEpicAuthService().getAuthenticatedClient();
    const response = await client.get<FHIRBundle>(
      `/MedicationStatement?patient=${patientId}&_count=${limit}&_sort=-date`
    );
    
    return (response.data.entry || [])
      .map((entry) => entry.resource as MedicationStatement)
      .filter((med) => med.resourceType === 'MedicationStatement');
  }

  /**
   * Get allergies for a patient
   */
  async getPatientAllergies(patientId: string, limit: number = 100): Promise<AllergyIntolerance[]> {
    const client = await getEpicAuthService().getAuthenticatedClient();
    const response = await client.get<FHIRBundle>(
      `/AllergyIntolerance?patient=${patientId}&_count=${limit}&_sort=-recorded-date`
    );
    
    return (response.data.entry || [])
      .map((entry) => entry.resource as AllergyIntolerance)
      .filter((allergy) => allergy.resourceType === 'AllergyIntolerance');
  }

  /**
   * Extract medication information from FHIR MedicationStatement
   */
  extractMedication(medication: MedicationStatement): Medication {
    const med: Medication = {};

    // Extract medication code
    if (medication.medicationCodeableConcept?.coding?.[0]) {
      med.code = medication.medicationCodeableConcept.coding[0].code;
      med.display = medication.medicationCodeableConcept.coding[0].display;
    } else if (medication.medicationReference) {
      med.display = medication.medicationReference.display;
    }

    // Extract status
    med.status = medication.status;

    // Extract dates
    med.startDate = medication.effectivePeriod?.start;
    med.endDate = medication.effectivePeriod?.end;

    // Extract dosage
    if (medication.dosage?.[0]?.text) {
      med.dosage = medication.dosage[0].text;
    } else if (medication.dosage?.[0]?.route?.coding?.[0]?.display) {
      med.dosage = medication.dosage[0].route.coding[0].display;
    }

    return med;
  }

  /**
   * Extract allergy information from FHIR AllergyIntolerance
   */
  extractAllergy(allergy: AllergyIntolerance): Allergy {
    const allergyData: Allergy = {};

    // Extract allergy code
    if (allergy.code?.coding?.[0]) {
      allergyData.code = allergy.code.coding[0].code;
      allergyData.display = allergy.code.coding[0].display;
    }

    // Extract type
    allergyData.type = allergy.type;

    // Extract status
    allergyData.status = allergy.clinicalStatus?.coding?.[0]?.code || 
                        allergy.clinicalStatus?.coding?.[0]?.display;

    // Extract onset date
    allergyData.onsetDate = allergy.onsetDateTime;

    // Extract reactions
    if (allergy.reaction && allergy.reaction.length > 0) {
      allergyData.reaction = allergy.reaction
        .flatMap((reaction) => 
          reaction.manifestation?.map((manifest) => 
            manifest.coding?.[0]?.display || manifest.coding?.[0]?.code
          ) || []
        )
        .filter((r): r is string => !!r);
    }

    return allergyData;
  }
}

export const medicationAllergyService = new MedicationAllergyService();

