import { NextRequest, NextResponse } from 'next/server';
import { patientDataService } from '@/lib/services/patient-data-service';

/**
 * GET /api/patient/[patientId]
 * Get comprehensive patient data from Epic FHIR
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ patientId: string }> }
) {
  try {
    const { patientId } = await params;

    if (!patientId) {
      return NextResponse.json(
        { error: 'Patient ID is required' },
        { status: 400 }
      );
    }

    const patientData = await patientDataService.getPatientData(patientId);

    return NextResponse.json(patientData, { status: 200 });
  } catch (error: any) {
    console.error('Error fetching patient data:', error);
    
    return NextResponse.json(
      { 
        error: 'Failed to fetch patient data',
        message: error.message || 'Unknown error occurred'
      },
      { status: 500 }
    );
  }
}

