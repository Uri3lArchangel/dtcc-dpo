import { NextRequest, NextResponse } from 'next/server';
import web3, { CONTRACT_ABI, CONTRACT_ADDRESS } from '@/lib/web3';
import { mapToAirbrushFormat } from '@/utils/mapToAirbrushFormat';
import dbConnect from '@/lib/mongodb';
import Issuance from '@/models/Issuance';
import { IssuanceFormData } from '@/types';

// Use dynamic import for IPFS to avoid server-side issues
const getIpfsClient = async () => {
  const { ipfsClient } = await import('@/lib/ipfs');
  return ipfsClient;
};

export async function POST(request: NextRequest) {
  try {
    await dbConnect();
    
    const formData = await request.formData();
    const investor = formData.get('investor') as string;
    const amount = Number(formData.get('amount'));
    const assetType = formData.get('assetType') as string;
    const lockupPeriod = Number(formData.get('lockupPeriod'));
    const document = formData.get('document') as File;

    if (!investor || !amount || !assetType || !document) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate Ethereum addresses
    if (!/^0x[a-fA-F0-9]{40}$/.test(investor)) {
      return NextResponse.json(
        { error: 'Invalid investor address format' },
        { status: 400 }
      );
    }

    // Get issuer wallet from environment variables
    const issuerPrivateKey = process.env.WALLET_PRIVATE_KEY;
    if (!issuerPrivateKey) {
      return NextResponse.json(
        { error: 'Server configuration error: No issuer private key' },
        { status: 500 }
      );
    }

    const issuerAccount = web3.eth.accounts.privateKeyToAccount(issuerPrivateKey);
    const issuerAddress = issuerAccount.address;

    // Convert form data to Airbrush format
    const formDataObj: IssuanceFormData = {
      investor,
      amount,
      assetType,
      lockupPeriod,
      document,
    };

    const airbrushData = mapToAirbrushFormat(formDataObj, issuerAddress);

    try {
      // Get IPFS client
      const ipfsClient = await getIpfsClient();

      // Upload document to IPFS
      const documentBuffer = Buffer.from(await document.arrayBuffer());
      const documentResult = await ipfsClient.add(documentBuffer);
      const documentCid = documentResult.cid.toString();

      // Upload metadata to IPFS
      const metadata = {
        ...airbrushData,
        documentCid,
      };
      
      const metadataResult = await ipfsClient.add(JSON.stringify(metadata));
      const metadataCid = metadataResult.cid.toString();

      // Send transaction to blockchain using issuer's private key
      const contract = new web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
      
      const txData = contract.methods.issueTokens(
        investor,
        web3.utils.toWei(amount.toString(), 'ether'), // Convert to wei
        metadataCid,
        lockupPeriod * 86400 // Convert days to seconds
      ).encodeABI();

      // Estimate gas first
      const gasEstimate = await contract.methods.issueTokens(
        investor,
        web3.utils.toWei(amount.toString(), 'ether'),
        metadataCid,
        lockupPeriod * 86400
      ).estimateGas({ from: issuerAddress });

      const gasPrice = await web3.eth.getGasPrice();

      // Create and sign transaction
      const tx = {
        from: issuerAddress,
        to: CONTRACT_ADDRESS,
        data: txData,
        gas: Math.round(Number(gasEstimate) * 1.2), // Add 20% buffer
        gasPrice,
      };

      // Sign transaction with issuer's private key
      const signedTx = await web3.eth.accounts.signTransaction(tx, issuerPrivateKey);
      
      if (!signedTx.rawTransaction) {
        throw new Error('Failed to sign transaction');
      }

      // Send signed transaction
      const receipt = await web3.eth.sendSignedTransaction(signedTx.rawTransaction);
      const txHash = receipt.transactionHash;

      // Save to database
      const issuance = new Issuance({
        issuer: issuerAddress,
        investor,
        amount,
        assetType,
        listingStatus: 'issued',
        timestamp: new Date(),
        cid: metadataCid,
        txHash,
        lockupPeriod,
      });

      await issuance.save();

      return NextResponse.json({
        success: true,
        issuanceId: issuance._id,
        cid: metadataCid,
        txHash,
      });
    } catch (ipfsError: any) {
      console.error('IPFS Error:', ipfsError);
      return NextResponse.json(
        { error: `Failed to upload to IPFS: ${ipfsError.message}` },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error('Error creating issuance:', error);
    return NextResponse.json(
      { error: `Internal server error: ${error.message}` },
      { status: 500 }
    );
  }
}

// GET handler
export async function GET(request: NextRequest) {
  try {
    await dbConnect();
    
    const { searchParams } = new URL(request.url);
    const cid = searchParams.get('cid');
    const issuer = searchParams.get('issuer');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    
    const filter: any = {};
    
    if (cid) {
      filter.cid = { $regex: cid, $options: 'i' };
    }
    
    if (issuer) {
      filter.issuer = { $regex: issuer, $options: 'i' };
    }
    
    if (startDate && endDate) {
      filter.timestamp = {
        $gte: new Date(startDate),
        $lte: new Date(endDate),
      };
    }
    
    const issuances = await Issuance.find(filter).sort({ timestamp: -1 });
    
    return NextResponse.json(issuances);
  } catch (error: any) {
    console.error('Error fetching issuances:', error);
    return NextResponse.json(
      { error: `Internal server error: ${error.message}` },
      { status: 500 }
    );
  }
}