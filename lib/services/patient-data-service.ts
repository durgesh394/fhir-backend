import { patientService } from './patient-service';
import { encounterService } from './encounter-service';
import { diagnosisService } from './diagnosis-service';
import { procedureService } from './procedure-service';
import { vitalsLabService } from './vitals-lab-service';
import { medicationAllergyService } from './medication-allergy-service';
import { problemNoteService } from './problem-note-service';
import { PatientDataResponse } from '../types/fhir';

export class PatientDataService {
  /**
   * Get comprehensive patient data by patient ID
   */
  async getPatientData(patientId: string): Promise<PatientDataResponse> {
    try {
      // Fetch all data in parallel for better performance
      const [
        patient,
        encounters,
        diagnoses,
        procedures,
        vitals,
        labs,
        medications,
        allergies,
        problems,
        notes,
      ] = await Promise.all([
        patientService.getPatientById(patientId).catch(() => null),
        encounterService.getPatientEncounters(patientId).catch(() => []),
        diagnosisService.getPatientDiagnoses(patientId).catch(() => []),
        procedureService.getPatientProcedures(patientId).catch(() => []),
        vitalsLabService.getSpecificVitals(patientId).catch(() => []),
        vitalsLabService.getPatientLabs(patientId).catch(() => []),
        medicationAllergyService.getPatientMedications(patientId).catch(() => []),
        medicationAllergyService.getPatientAllergies(patientId).catch(() => []),
        problemNoteService.getPatientProblems(patientId).catch(() => []),
        problemNoteService.getPatientNotes(patientId).catch(() => []),
      ]);

      // Extract and transform data
      const response: PatientDataResponse = {
        demographics: patient ? patientService.extractDemographics(patient) : {},
        encounters: encounters.map((enc) => encounterService.extractEncounterDetails(enc)),
        diagnoses: diagnoses.map((diag) => diagnosisService.extractDiagnosis(diag)),
        procedures: procedures.map((proc) => procedureService.extractProcedure(proc)),
        vitals: vitals.map((vital) => vitalsLabService.extractVitalSign(vital)),
        labResults: labs.map((lab) => vitalsLabService.extractLabResult(lab)),
        medications: medications.map((med) => medicationAllergyService.extractMedication(med)),
        allergies: allergies.map((allergy) => medicationAllergyService.extractAllergy(allergy)),
        problems: problems.map((prob) => problemNoteService.extractProblem(prob)),
        clinicalNotes: notes.map((note) => problemNoteService.extractClinicalNote(note)),
      };

      return response;
    } catch (error: any) {
      throw new Error(`Failed to fetch patient data: ${error.message}`);
    }
  }

  /**
   * Get comprehensive patient data by MRN
   */
  async getPatientDataByMRN(mrn: string): Promise<PatientDataResponse> {
    const patient = await patientService.getPatientByMRN(mrn);
    
    if (!patient || !patient.id) {
      throw new Error(`Patient not found with MRN: ${mrn}`);
    }

    return this.getPatientData(patient.id);
  }
}

export const patientDataService = new PatientDataService();

