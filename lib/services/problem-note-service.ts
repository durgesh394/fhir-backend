import { getEpicAuthService } from './epic-auth';
import { Condition, DocumentReference, FHIRBundle, Problem, ClinicalNote } from '../types/fhir';

export class ProblemNoteService {
  /**
   * Get problem list (active conditions) for a patient
   */
  async getPatientProblems(patientId: string, limit: number = 100): Promise<Condition[]> {
    const client = await getEpicAuthService().getAuthenticatedClient();
    // Filter for active conditions
    const response = await client.get<FHIRBundle>(
      `/Condition?patient=${patientId}&clinical-status=active&_count=${limit}&_sort=-recorded-date`
    );
    
    return (response.data.entry || [])
      .map((entry) => entry.resource as Condition)
      .filter((condition) => condition.resourceType === 'Condition');
  }

  /**
   * Get clinical notes/document references for a patient
   */
  async getPatientNotes(patientId: string, limit: number = 50): Promise<DocumentReference[]> {
    const client = await getEpicAuthService().getAuthenticatedClient();
    const response = await client.get<FHIRBundle>(
      `/DocumentReference?patient=${patientId}&_count=${limit}&_sort=-date`
    );
    
    return (response.data.entry || [])
      .map((entry) => entry.resource as DocumentReference)
      .filter((doc) => doc.resourceType === 'DocumentReference');
  }

  /**
   * Extract problem information from FHIR Condition
   */
  extractProblem(condition: Condition): Problem {
    const problem: Problem = {};

    // Extract code
    if (condition.code?.coding?.[0]) {
      problem.code = condition.code.coding[0].code;
      problem.display = condition.code.coding[0].display;
    }

    // Extract status
    problem.status = condition.clinicalStatus?.coding?.[0]?.code || 
                    condition.clinicalStatus?.coding?.[0]?.display;

    // Extract dates
    problem.onsetDate = condition.onsetDateTime;
    problem.recordedDate = condition.recordedDate;

    return problem;
  }

  /**
   * Extract clinical note information from FHIR DocumentReference
   */
  extractClinicalNote(document: DocumentReference): ClinicalNote {
    const note: ClinicalNote = {};

    // Extract type
    if (document.type?.coding?.[0]) {
      note.type = document.type.coding[0].display || document.type.coding[0].code;
    }

    // Extract date
    note.date = document.date;

    // Extract description
    note.description = document.description;

    // Extract URL if available
    if (document.content?.[0]?.attachment?.url) {
      note.url = document.content[0].attachment.url;
    }

    return note;
  }
}

export const problemNoteService = new ProblemNoteService();

