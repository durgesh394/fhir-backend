'use client';

import { PatientDataResponse } from '@/lib/types/api';

interface PatientDataDisplayProps {
  data: PatientDataResponse;
}

export default function PatientDataDisplay({ data }: PatientDataDisplayProps) {
  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const formatDateTime = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateString;
    }
  };

  return (
    <div className="mt-6 space-y-6">
      <div className="border-t border-zinc-200 dark:border-zinc-800 pt-6">
        <h3 className="text-xl font-semibold mb-4 text-zinc-900 dark:text-zinc-50">
          Patient Demographics
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <InfoCard label="Name" value={
            data.demographics.name 
              ? `${data.demographics.name.given?.join(' ') || ''} ${data.demographics.name.family || ''}`.trim()
              : 'N/A'
          } />
          <InfoCard label="MRN" value={data.demographics.mrn || 'N/A'} />
          <InfoCard label="Date of Birth" value={formatDate(data.demographics.dob)} />
          <InfoCard label="Sex" value={data.demographics.sex || 'N/A'} />
          <InfoCard label="Race" value={data.demographics.race || 'N/A'} />
          <InfoCard label="Ethnicity" value={data.demographics.ethnicity || 'N/A'} />
          <InfoCard label="ZIP Code" value={data.demographics.zipCode || 'N/A'} />
        </div>
      </div>

      {data.encounters.length > 0 && (
        <DataSection
          title="Encounters"
          data={data.encounters}
          renderItem={(encounter) => (
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
              <div className="grid grid-cols-2 gap-2 text-sm">
                <InfoRow label="Visit Date" value={formatDateTime(encounter.visitDate)} />
                <InfoRow label="Type" value={encounter.encounterType || 'N/A'} />
                <InfoRow label="Provider Type" value={encounter.providerType || 'N/A'} />
                <InfoRow label="Status" value={encounter.status || 'N/A'} />
              </div>
            </div>
          )}
        />
      )}

      {data.diagnoses.length > 0 && (
        <DataSection
          title="Diagnoses (ICD-10)"
          data={data.diagnoses}
          renderItem={(diagnosis) => (
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
              <div className="font-medium text-zinc-900 dark:text-zinc-50 mb-1">
                {diagnosis.display || diagnosis.code || 'Unknown'}
              </div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                {diagnosis.code && <div>Code: {diagnosis.code}</div>}
                {diagnosis.onsetDate && <div>Onset: {formatDate(diagnosis.onsetDate)}</div>}
                {diagnosis.status && <div>Status: {diagnosis.status}</div>}
              </div>
            </div>
          )}
        />
      )}

      {data.procedures.length > 0 && (
        <DataSection
          title="Procedures (CPT)"
          data={data.procedures}
          renderItem={(procedure) => (
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
              <div className="font-medium text-zinc-900 dark:text-zinc-50 mb-1">
                {procedure.display || procedure.code || 'Unknown'}
              </div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                {procedure.code && <div>CPT Code: {procedure.code}</div>}
                {procedure.performedDate && <div>Date: {formatDate(procedure.performedDate)}</div>}
                {procedure.status && <div>Status: {procedure.status}</div>}
              </div>
            </div>
          )}
        />
      )}

      {data.vitals.length > 0 && (
        <DataSection
          title="Vital Signs"
          data={data.vitals}
          renderItem={(vital) => (
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
              <div className="font-medium text-zinc-900 dark:text-zinc-50 mb-1">
                {vital.type || vital.display || 'Vital Sign'}
              </div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                {vital.value !== undefined && (
                  <div>
                    Value: {vital.value} {vital.unit ? vital.unit : ''}
                  </div>
                )}
                {vital.date && <div>Date: {formatDateTime(vital.date)}</div>}
                {vital.code && <div className="text-xs">LOINC: {vital.code}</div>}
              </div>
            </div>
          )}
        />
      )}

      {data.labResults.length > 0 && (
        <DataSection
          title="Lab Results (LOINC)"
          data={data.labResults}
          renderItem={(lab) => (
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
              <div className="font-medium text-zinc-900 dark:text-zinc-50 mb-1">
                {lab.display || lab.code || 'Lab Result'}
              </div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                {lab.value !== undefined && (
                  <div>
                    Value: {lab.value} {lab.unit ? lab.unit : ''}
                  </div>
                )}
                {lab.date && <div>Date: {formatDateTime(lab.date)}</div>}
                {lab.code && <div className="text-xs">LOINC: {lab.code}</div>}
              </div>
            </div>
          )}
        />
      )}

      {data.medications.length > 0 && (
        <DataSection
          title="Medications"
          data={data.medications}
          renderItem={(med) => (
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
              <div className="font-medium text-zinc-900 dark:text-zinc-50 mb-1">
                {med.display || med.code || 'Medication'}
              </div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                {med.dosage && <div>Dosage: {med.dosage}</div>}
                {med.startDate && <div>Start: {formatDate(med.startDate)}</div>}
                {med.endDate && <div>End: {formatDate(med.endDate)}</div>}
                {med.status && <div>Status: {med.status}</div>}
              </div>
            </div>
          )}
        />
      )}

      {data.allergies.length > 0 && (
        <DataSection
          title="Allergies"
          data={data.allergies}
          renderItem={(allergy) => (
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
              <div className="font-medium text-zinc-900 dark:text-zinc-50 mb-1">
                {allergy.display || allergy.code || 'Allergy'}
              </div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                {allergy.type && <div>Type: {allergy.type}</div>}
                {allergy.onsetDate && <div>Onset: {formatDate(allergy.onsetDate)}</div>}
                {allergy.status && <div>Status: {allergy.status}</div>}
                {allergy.reaction && allergy.reaction.length > 0 && (
                  <div>Reactions: {allergy.reaction.join(', ')}</div>
                )}
              </div>
            </div>
          )}
        />
      )}

      {data.problems.length > 0 && (
        <DataSection
          title="Problem List / Active Conditions"
          data={data.problems}
          renderItem={(problem) => (
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
              <div className="font-medium text-zinc-900 dark:text-zinc-50 mb-1">
                {problem.display || problem.code || 'Problem'}
              </div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                {problem.code && <div>Code: {problem.code}</div>}
                {problem.onsetDate && <div>Onset: {formatDate(problem.onsetDate)}</div>}
                {problem.recordedDate && <div>Recorded: {formatDate(problem.recordedDate)}</div>}
                {problem.status && <div>Status: {problem.status}</div>}
              </div>
            </div>
          )}
        />
      )}

      {data.clinicalNotes.length > 0 && (
        <DataSection
          title="Clinical Notes"
          data={data.clinicalNotes}
          renderItem={(note) => (
            <div className="p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
              <div className="font-medium text-zinc-900 dark:text-zinc-50 mb-1">
                {note.type || 'Clinical Note'}
              </div>
              <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
                {note.description && <div>{note.description}</div>}
                {note.date && <div>Date: {formatDate(note.date)}</div>}
                {note.url && (
                  <a
                    href={note.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 dark:text-blue-400 hover:underline"
                  >
                    View Document →
                  </a>
                )}
              </div>
            </div>
          )}
        />
      )}
    </div>
  );
}

function InfoCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
      <div className="text-xs text-zinc-500 dark:text-zinc-400 mb-1">{label}</div>
      <div className="text-sm font-medium text-zinc-900 dark:text-zinc-50">{value}</div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-zinc-500 dark:text-zinc-400">{label}: </span>
      <span className="text-zinc-900 dark:text-zinc-50">{value}</span>
    </div>
  );
}

function DataSection<T>({
  title,
  data,
  renderItem,
}: {
  title: string;
  data: T[];
  renderItem: (item: T, index: number) => React.ReactNode;
}) {
  return (
    <div className="border-t border-zinc-200 dark:border-zinc-800 pt-6">
      <h3 className="text-xl font-semibold mb-4 text-zinc-900 dark:text-zinc-50">
        {title} ({data.length})
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.map((item, index) => (
          <div key={index}>{renderItem(item, index)}</div>
        ))}
      </div>
    </div>
  );
}

