# Epic FHIR Integration Setup

This document describes how to set up and use the Epic FHIR backend services for fetching patient information.

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

### Minimum Required (Client ID Only)

If you only have a Client ID (no Client Secret):

```env
# Epic FHIR Base URL
EPIC_FHIR_BASE_URL=https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4

# OAuth2 Client ID (Required)
EPIC_CLIENT_ID=your_client_id_here

# OAuth2 Scope (Optional - defaults to patient/*.read user/*.read)
EPIC_SCOPE=patient/*.read user/*.read
```

### With Client Secret (If Available)

If you have both Client ID and Client Secret:

```env
# Epic FHIR Base URL
EPIC_FHIR_BASE_URL=https://fhir.epic.com/interconnect-fhir-oauth/api/FHIR/R4

# OAuth2 Client ID (Required)
EPIC_CLIENT_ID=your_client_id_here

# OAuth2 Client Secret (Optional - only needed for confidential clients)
EPIC_CLIENT_SECRET=your_client_secret_here

# Optional: OAuth2 Redirect URI
EPIC_REDIRECT_URI=http://localhost:3000/callback

# Optional: OAuth2 Scope
EPIC_SCOPE=patient/*.read user/*.read
```

**Note**: The Client Secret is optional. If you only have a Client ID, you can use a public client configuration (no secret required).

## Getting Epic FHIR Credentials

1. **Epic FHIR Sandbox**: For testing, you can use Epic's FHIR Sandbox
   - Visit: https://fhir.epic.com/
   - Register for a sandbox account
   - Create an OAuth2 application
   - Get your Client ID and Client Secret

2. **Production**: For production access, you'll need to:
   - Contact your Epic representative
   - Complete the Epic FHIR onboarding process
   - Obtain production credentials

## API Endpoints

### 1. Test Authentication
```bash
GET /api/auth/epic
```
Tests the Epic FHIR authentication and returns a success message if credentials are valid.

### 2. Get Patient Data by Patient ID
```bash
GET /api/patient/[patientId]
```
Returns comprehensive patient data including:
- Demographics (MRN, DOB, sex, race/ethnicity, ZIP code)
- Encounters (visit date, provider type, encounter type)
- Diagnoses (ICD-10 codes)
- Procedures (CPT codes)
- Vitals (blood pressure, BMI, HbA1c, cholesterol, glucose)
- Lab results (LOINC codes)
- Medications and allergies
- Problem list / active conditions
- Clinical notes

**Example:**
```bash
curl http://localhost:3000/api/patient/12345
```

### 3. Get Patient Data by MRN
```bash
GET /api/patient/mrn/[mrn]
```
Same as above but searches by Medical Record Number (MRN).

**Example:**
```bash
curl http://localhost:3000/api/patient/mrn/MRN123456
```

## Response Format

The API returns a JSON object with the following structure:

```json
{
  "demographics": {
    "mrn": "MRN123456",
    "dob": "1980-01-15",
    "sex": "male",
    "race": "White",
    "ethnicity": "Not Hispanic or Latino",
    "zipCode": "12345",
    "name": {
      "family": "Doe",
      "given": ["John"]
    }
  },
  "encounters": [
    {
      "visitDate": "2024-01-15T10:00:00Z",
      "providerType": "Physician",
      "encounterType": "Outpatient",
      "status": "finished"
    }
  ],
  "diagnoses": [
    {
      "code": "E11.9",
      "display": "Type 2 diabetes mellitus without complications",
      "system": "http://hl7.org/fhir/sid/icd-10-cm",
      "onsetDate": "2020-01-01",
      "status": "active"
    }
  ],
  "procedures": [
    {
      "code": "99213",
      "display": "Office or other outpatient visit",
      "system": "http://www.ama-assn.org/go/cpt",
      "performedDate": "2024-01-15",
      "status": "completed"
    }
  ],
  "vitals": [
    {
      "type": "Blood Pressure",
      "code": "85354-9",
      "display": "Blood pressure panel",
      "value": "120/80",
      "unit": "mmHg",
      "date": "2024-01-15T10:00:00Z"
    },
    {
      "type": "BMI",
      "code": "39156-5",
      "display": "Body mass index (BMI)",
      "value": 25.5,
      "unit": "kg/m2",
      "date": "2024-01-15T10:00:00Z"
    }
  ],
  "labResults": [
    {
      "code": "4548-4",
      "display": "Hemoglobin A1c",
      "system": "http://loinc.org",
      "value": 7.2,
      "unit": "%",
      "date": "2024-01-15T10:00:00Z"
    }
  ],
  "medications": [
    {
      "code": "123456",
      "display": "Metformin 500mg",
      "status": "active",
      "startDate": "2020-01-01",
      "dosage": "500mg twice daily"
    }
  ],
  "allergies": [
    {
      "code": "123456",
      "display": "Penicillin",
      "type": "allergy",
      "status": "active",
      "onsetDate": "2010-01-01",
      "reaction": ["Rash", "Hives"]
    }
  ],
  "problems": [
    {
      "code": "E11.9",
      "display": "Type 2 diabetes mellitus without complications",
      "status": "active",
      "onsetDate": "2020-01-01",
      "recordedDate": "2020-01-01"
    }
  ],
  "clinicalNotes": [
    {
      "type": "Progress Note",
      "date": "2024-01-15",
      "description": "Follow-up visit for diabetes management",
      "url": "https://fhir.epic.com/..."
    }
  ]
}
```

## Architecture

The implementation consists of:

1. **Authentication Service** (`lib/services/epic-auth.ts`)
   - Handles OAuth2 client credentials flow
   - Manages token caching and refresh
   - Creates authenticated HTTP clients

2. **Data Services** (in `lib/services/`)
   - `patient-service.ts`: Patient demographics
   - `encounter-service.ts`: Encounter details
   - `diagnosis-service.ts`: Diagnoses (ICD-10)
   - `procedure-service.ts`: Procedures (CPT)
   - `vitals-lab-service.ts`: Vitals and lab results
   - `medication-allergy-service.ts`: Medications and allergies
   - `problem-note-service.ts`: Problems and clinical notes
   - `patient-data-service.ts`: Aggregates all patient data

3. **API Routes** (in `app/api/`)
   - `/api/auth/epic`: Authentication test
   - `/api/patient/[patientId]`: Get patient data by ID
   - `/api/patient/mrn/[mrn]`: Get patient data by MRN

4. **Types** (`lib/types/fhir.ts`)
   - TypeScript interfaces for FHIR resources
   - Response types for aggregated data

## Error Handling

The API handles errors gracefully:
- Missing environment variables
- Authentication failures
- Patient not found
- FHIR API errors
- Network errors

All errors return appropriate HTTP status codes and error messages.

## Testing

1. Start the development server:
```bash
npm run dev
```

2. Test authentication:
```bash
curl http://localhost:3000/api/auth/epic
```

3. Test patient data retrieval (replace with actual patient ID):
```bash
curl http://localhost:3000/api/patient/YOUR_PATIENT_ID
```

## Notes

- The authentication uses OAuth2 client credentials flow (backend-to-backend)
- Tokens are cached and automatically refreshed
- All FHIR resources are fetched in parallel for better performance
- The implementation follows FHIR R4 specification
- Epic-specific extensions are handled where applicable

