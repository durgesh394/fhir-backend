import { NextRequest, NextResponse } from 'next/server';
import { patientDataService } from '@/lib/services/patient-data-service';

/**
 * GET /api/patient/mrn/[mrn]
 * Get comprehensive patient data from Epic FHIR by MRN
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ mrn: string }> }
) {
  try {
    const { mrn } = await params;

    if (!mrn) {
      return NextResponse.json(
        { error: 'MRN is required' },
        { status: 400 }
      );
    }

    const patientData = await patientDataService.getPatientDataByMRN(mrn);

    return NextResponse.json(patientData, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching patient data by MRN:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch patient data',
        message: error.message || 'Unknown error occurred'
      },
      { status: 500 }
    );
  }
}

