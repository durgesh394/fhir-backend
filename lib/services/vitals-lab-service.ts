import { getEpicAuthService } from './epic-auth';
import { Observation, FHIRBundle, VitalSign, LabResult } from '../types/fhir';

export class VitalsLabService {
  /**
   * Get vital signs for a patient
   */
  async getPatientVitals(patientId: string, limit: number = 100): Promise<Observation[]> {
    const client = await getEpicAuthService().getAuthenticatedClient();
    const response = await client.get<FHIRBundle>(
      `/Observation?patient=${patientId}&category=vital-signs&_count=${limit}&_sort=-date`
    );
    
    return (response.data.entry || [])
      .map((entry) => entry.resource as Observation)
      .filter((obs) => obs.resourceType === 'Observation');
  }

  /**
   * Get lab results for a patient
   */
  async getPatientLabs(patientId: string, limit: number = 100): Promise<Observation[]> {
    const client = await getEpicAuthService().getAuthenticatedClient();
    const response = await client.get<FHIRBundle>(
      `/Observation?patient=${patientId}&category=laboratory&_count=${limit}&_sort=-date`
    );
    
    return (response.data.entry || [])
      .map((entry) => entry.resource as Observation)
      .filter((obs) => obs.resourceType === 'Observation');
  }

  /**
   * Get specific vital signs (blood pressure, BMI, HbA1c, cholesterol, glucose)
   */
  async getSpecificVitals(patientId: string): Promise<Observation[]> {
    const client = await getEpicAuthService().getAuthenticatedClient();
    
    // LOINC codes for common vitals
    const vitalCodes = [
      '85354-9', // Blood pressure panel
      '85354-9', // Systolic BP
      '8462-4',  // Diastolic BP
      '39156-5', // BMI
      '4548-4',  // HbA1c
      '2093-3',  // Total cholesterol
      '2339-0',  // Glucose
    ];

    const allObservations: Observation[] = [];
    
    for (const code of vitalCodes) {
      try {
        const response = await client.get<FHIRBundle>(
          `/Observation?patient=${patientId}&code=${code}&_count=10&_sort=-date`
        );
        const observations = (response.data.entry || [])
          .map((entry) => entry.resource as Observation)
          .filter((obs) => obs.resourceType === 'Observation');
        allObservations.push(...observations);
      } catch (error) {
        // Continue if specific code fails
        console.warn(`Failed to fetch observation with code ${code}:`, error);
      }
    }

    return allObservations;
  }

  /**
   * Extract vital sign information from FHIR Observation
   */
  extractVitalSign(observation: Observation): VitalSign {
    const vital: VitalSign = {};

    // Extract code and display
    if (observation.code?.coding?.[0]) {
      vital.code = observation.code.coding[0].code;
      vital.display = observation.code.coding[0].display;
    }

    // Determine type from code
    const code = observation.code?.coding?.[0]?.code?.toLowerCase() || '';
    if (code.includes('blood') && code.includes('pressure')) {
      vital.type = 'Blood Pressure';
    } else if (code.includes('bmi') || code === '39156-5') {
      vital.type = 'BMI';
    } else if (code.includes('hba1c') || code === '4548-4') {
      vital.type = 'HbA1c';
    } else if (code.includes('cholesterol') || code === '2093-3') {
      vital.type = 'Cholesterol';
    } else if (code.includes('glucose') || code === '2339-0') {
      vital.type = 'Glucose';
    } else {
      vital.type = observation.code?.coding?.[0]?.display || 'Vital Sign';
    }

    // Extract value
    if (observation.valueQuantity) {
      vital.value = observation.valueQuantity.value;
      vital.unit = observation.valueQuantity.unit || observation.valueQuantity.code;
    } else if (observation.valueString) {
      vital.value = observation.valueString;
    } else if (observation.valueCodeableConcept) {
      vital.value = observation.valueCodeableConcept.coding?.[0]?.display || 
                   observation.valueCodeableConcept.coding?.[0]?.code;
    }

    // Handle blood pressure components
    if (observation.component && observation.component.length > 0) {
      const systolic = observation.component.find((comp) => 
        comp.code?.coding?.some((coding) => coding.code === '8480-6' || coding.display?.toLowerCase().includes('systolic'))
      );
      const diastolic = observation.component.find((comp) => 
        comp.code?.coding?.some((coding) => coding.code === '8462-4' || coding.display?.toLowerCase().includes('diastolic'))
      );
      
      if (systolic?.valueQuantity && diastolic?.valueQuantity) {
        vital.value = `${systolic.valueQuantity.value}/${diastolic.valueQuantity.value}`;
        vital.unit = systolic.valueQuantity.unit || 'mmHg';
      }
    }

    // Extract date
    vital.date = observation.effectiveDateTime;

    return vital;
  }

  /**
   * Extract lab result information from FHIR Observation
   */
  extractLabResult(observation: Observation): LabResult {
    const lab: LabResult = {};

    // Extract LOINC code
    const loincCoding = observation.code?.coding?.find(
      (coding) => coding.system === 'http://loinc.org' ||
                  coding.system?.includes('loinc')
    );
    
    if (loincCoding) {
      lab.code = loincCoding.code;
      lab.display = loincCoding.display;
      lab.system = loincCoding.system;
    } else if (observation.code?.coding?.[0]) {
      lab.code = observation.code.coding[0].code;
      lab.display = observation.code.coding[0].display;
      lab.system = observation.code.coding[0].system;
    }

    // Extract value
    if (observation.valueQuantity) {
      lab.value = observation.valueQuantity.value;
      lab.unit = observation.valueQuantity.unit || observation.valueQuantity.code;
    } else if (observation.valueString) {
      lab.value = observation.valueString;
    } else if (observation.valueCodeableConcept) {
      lab.value = observation.valueCodeableConcept.coding?.[0]?.display || 
                 observation.valueCodeableConcept.coding?.[0]?.code;
    }

    // Extract date
    lab.date = observation.effectiveDateTime;

    return lab;
  }
}

export const vitalsLabService = new VitalsLabService();

