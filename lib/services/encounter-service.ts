import { getEpicAuthService } from './epic-auth';
import { Encounter, FHIRBundle, EncounterDetail } from '../types/fhir';

export class EncounterService {
  /**
   * Get encounters for a patient
   */
  async getPatientEncounters(patientId: string, limit: number = 100): Promise<Encounter[]> {
    const client = await getEpicAuthService().getAuthenticatedClient();
    const response = await client.get<FHIRBundle>(
      `/Encounter?patient=${patientId}&_count=${limit}&_sort=-date`
    );
    
    return (response.data.entry || [])
      .map((entry) => entry.resource as Encounter)
      .filter((encounter) => encounter.resourceType === 'Encounter');
  }

  /**
   * Extract encounter details from FHIR Encounter resource
   */
  extractEncounterDetails(encounter: Encounter): EncounterDetail {
    const detail: EncounterDetail = {};

    // Extract visit date
    detail.visitDate = encounter.period?.start || encounter.period?.end;

    // Extract encounter type
    detail.encounterType = encounter.class?.display || encounter.class?.code;
    
    // Alternative: check type field
    if (!detail.encounterType && encounter.type?.[0]?.coding?.[0]) {
      detail.encounterType = encounter.type[0].coding[0].display || encounter.type[0].coding[0].code;
    }

    // Map common encounter class codes to readable types
    if (encounter.class?.code) {
      const classCode = encounter.class.code.toLowerCase();
      if (classCode.includes('inpatient') || classCode === 'inpatient') {
        detail.encounterType = 'Inpatient';
      } else if (classCode.includes('outpatient') || classCode === 'outpatient' || classCode === 'ambulatory') {
        detail.encounterType = 'Outpatient';
      } else if (classCode.includes('emergency') || classCode === 'emergency' || classCode === 'emerg') {
        detail.encounterType = 'Emergency Department';
      }
    }

    // Extract provider type
    const participant = encounter.participant?.[0];
    if (participant?.type?.[0]?.coding?.[0]) {
      detail.providerType = participant.type[0].coding[0].display || participant.type[0].coding[0].code;
    }

    // Extract status
    detail.status = encounter.status;

    return detail;
  }
}

export const encounterService = new EncounterService();

