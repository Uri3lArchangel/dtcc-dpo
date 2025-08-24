import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Issuance from '@/models/Issuance';

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const { issuanceId, status } = await request.json();
    
    if (!issuanceId || !status) {
      return NextResponse.json(
        { error: 'Missing issuanceId or status' },
        { status: 400 }
      );
    }
    
    if (!['issued', 'listed'].includes(status)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be "issued" or "listed"' },
        { status: 400 }
      );
    }
    
    const issuance = await Issuance.findByIdAndUpdate(
      issuanceId,
      { listingStatus: status },
      { new: true }
    );
    
    if (!issuance) {
      return NextResponse.json(
        { error: 'Issuance not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(issuance);
  } catch (error) {
    console.error('Error updating listing status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}