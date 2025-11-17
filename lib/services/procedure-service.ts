import { getEpicAuthService } from './epic-auth';
import { Procedure, FHIRBundle, ProcedureDetail } from '../types/fhir';

export class ProcedureService {
  /**
   * Get procedures for a patient
   */
  async getPatientProcedures(patientId: string, limit: number = 100): Promise<Procedure[]> {
    const client = await getEpicAuthService().getAuthenticatedClient();
    const response = await client.get<FHIRBundle>(
      `/Procedure?patient=${patientId}&_count=${limit}&_sort=-date`
    );
    
    return (response.data.entry || [])
      .map((entry) => entry.resource as Procedure)
      .filter((procedure) => procedure.resourceType === 'Procedure');
  }

  /**
   * Extract procedure information from FHIR Procedure resource
   */
  extractProcedure(procedure: Procedure): ProcedureDetail {
    const detail: ProcedureDetail = {};

    // Extract CPT code
    const cptCoding = procedure.code?.coding?.find(
      (coding) => coding.system === 'http://www.ama-assn.org/go/cpt' ||
                  coding.system === 'http://www.ama-assn.org/go/cpt' ||
                  coding.system?.includes('cpt')
    );
    
    if (cptCoding) {
      detail.code = cptCoding.code;
      detail.display = cptCoding.display;
      detail.system = cptCoding.system;
    } else if (procedure.code?.coding?.[0]) {
      // Fallback to any coding if CPT not found
      detail.code = procedure.code.coding[0].code;
      detail.display = procedure.code.coding[0].display;
      detail.system = procedure.code.coding[0].system;
    }

    // Extract status
    detail.status = procedure.status;

    // Extract performed date
    detail.performedDate = procedure.performedDateTime || 
                          procedure.performedPeriod?.start ||
                          procedure.performedPeriod?.end;

    return detail;
  }
}

export const procedureService = new ProcedureService();

