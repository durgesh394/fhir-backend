import { NextRequest, NextResponse } from 'next/server';
import { getEpicAuthService } from '@/lib/services/epic-auth';

/**
 * GET /api/auth/epic
 * Test Epic FHIR authentication and get access token
 */
export async function GET(request: NextRequest) {
  try {
    const authService = getEpicAuthService();
    const token = await authService.getAccessToken();

    return NextResponse.json(
      { 
        success: true,
        message: 'Successfully authenticated with Epic FHIR',
        tokenLength: token.length,
        // WARNING: token is returned only for debugging/manual testing.
        // Do NOT expose this in production UIs.
        tokenPreview: token.substring(0, 20) + '...',
        token,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error authenticating with Epic FHIR:', error);
    
    // Extract detailed error information
    let errorDetails: any = {
      error: 'Failed to authenticate with Epic FHIR',
      message: error.message || 'Unknown error occurred',
    };

    // If it's an axios error, include response details
    if (error.response) {
      errorDetails.status = error.response.status;
      errorDetails.statusText = error.response.statusText;
      if (error.response.data) {
        errorDetails.epicError = error.response.data;
      }
    }

    // Include stack trace in development
    if (process.env.NODE_ENV === 'development') {
      errorDetails.stack = error.stack;
    }
    
    return NextResponse.json(
      errorDetails,
      { status: error.response?.status || 500 }
    );
  }
}

