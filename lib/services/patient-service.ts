import { getEpicAuthService } from './epic-auth';
import { Patient, PatientDemographics, FHIRBundle } from '../types/fhir';

export class PatientService {
  /**
   * Get patient by ID
   */
  async getPatientById(patientId: string): Promise<Patient> {
    const client = await getEpicAuthService().getAuthenticatedClient();
    const response = await client.get<Patient>(`/Patient/${patientId}`);
    return response.data;
  }

  /**
   * Search for patient by MRN
   */
  async getPatientByMRN(mrn: string): Promise<Patient | null> {
    const client = await getEpicAuthService().getAuthenticatedClient();
    const response = await client.get<FHIRBundle>(`/Patient?identifier=${mrn}`);
    
    if (response.data.entry && response.data.entry.length > 0) {
      return response.data.entry[0].resource as Patient;
    }
    return null;
  }

  /**
   * Extract patient demographics from FHIR Patient resource
   */
  extractDemographics(patient: Patient): PatientDemographics {
    const demographics: PatientDemographics = {};

    // Extract MRN
    const mrnIdentifier = patient.identifier?.find(
      (id) => id.type?.coding?.some((coding) => 
        coding.system === 'http://terminology.hl7.org/CodeSystem/v2-0203' && 
        coding.code === 'MR'
      ) || id.system?.includes('MRN')
    );
    demographics.mrn = mrnIdentifier?.value;

    // Extract DOB
    demographics.dob = patient.birthDate;

    // Extract sex/gender
    demographics.sex = patient.gender;

    // Extract name
    const officialName = patient.name?.find((name) => name.use === 'official') || patient.name?.[0];
    if (officialName) {
      demographics.name = {
        family: officialName.family,
        given: officialName.given,
      };
    }

    // Extract ZIP code
    const address = patient.address?.[0];
    demographics.zipCode = address?.postalCode;

    // Extract race and ethnicity from extensions
    if (patient.extension) {
      const raceExtension = patient.extension.find(
        (ext) => ext.url === 'http://hl7.org/fhir/us/core/StructureDefinition/us-core-race'
      );
      if (raceExtension?.valueCodeableConcept?.coding?.[0]) {
        demographics.race = raceExtension.valueCodeableConcept.coding[0].display || 
                           raceExtension.valueCodeableConcept.coding[0].code;
      }

      const ethnicityExtension = patient.extension.find(
        (ext) => ext.url === 'http://hl7.org/fhir/us/core/StructureDefinition/us-core-ethnicity'
      );
      if (ethnicityExtension?.valueCodeableConcept?.coding?.[0]) {
        demographics.ethnicity = ethnicityExtension.valueCodeableConcept.coding[0].display || 
                                ethnicityExtension.valueCodeableConcept.coding[0].code;
      }
    }

    return demographics;
  }
}

export const patientService = new PatientService();

