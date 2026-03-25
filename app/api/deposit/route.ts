import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/client';
import { toSmallestUnit } from '@/lib/types';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const userId = formData.get('userId') as string;
    const amount = parseFloat(formData.get('amount') as string);
    const currency = formData.get('currency') as string;
    const paymentMethodCode = formData.get('paymentMethodCode') as string;
    const referenceId = formData.get('referenceId') as string | null;
    const proofFile = formData.get('proofFile') as File | null;

    // Validation
    if (!userId || !amount || !currency || !paymentMethodCode) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    if (amount <= 0) {
      return NextResponse.json(
        { success: false, error: 'Amount must be greater than 0' },
        { status: 400 }
      );
    }

    // Get payment method details
    const { data: paymentMethod, error: pmError } = await supabaseAdmin
      .from('payment_methods')
      .select('*')
      .eq('code', paymentMethodCode)
      .eq('is_active', true)
      .single();

    if (pmError || !paymentMethod) {
      return NextResponse.json(
        { success: false, error: 'Invalid payment method' },
        { status: 400 }
      );
    }

    // Check min/max amounts
    const amountInSmallestUnit = toSmallestUnit(amount, currency as any);
    if (paymentMethod.min_amount && amountInSmallestUnit < paymentMethod.min_amount) {
      return NextResponse.json(
        { success: false, error: `Minimum deposit amount is ${paymentMethod.min_amount / 100}` },
        { status: 400 }
      );
    }
    if (paymentMethod.max_amount && amountInSmallestUnit > paymentMethod.max_amount) {
      return NextResponse.json(
        { success: false, error: `Maximum deposit amount is ${paymentMethod.max_amount / 100}` },
        { status: 400 }
      );
    }

    // Upload proof file to Supabase Storage
    let proofUrl: string | null = null;
    if (proofFile) {
      const fileExt = proofFile.name.split('.').pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;
      
      const { data: uploadData, error: uploadError } = await supabaseAdmin.storage
        .from('payment-proofs')
        .upload(fileName, proofFile, {
          contentType: proofFile.type,
          upsert: false,
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        return NextResponse.json(
          { success: false, error: 'Failed to upload payment proof' },
          { status: 500 }
        );
      }

      // Get public URL
      const { data: urlData } = supabaseAdmin.storage
        .from('payment-proofs')
        .getPublicUrl(fileName);
      
      proofUrl = urlData.publicUrl;
    }

    // Get user's wallet
    const { data: wallet, error: walletError } = await supabaseAdmin
      .from('wallets')
      .select('*')
      .eq('user_id', userId)
      .eq('currency', currency)
      .single();

    if (walletError || !wallet) {
      return NextResponse.json(
        { success: false, error: 'Wallet not found' },
        { status: 404 }
      );
    }

    // Create transaction record
    const { data: transaction, error: txError } = await supabaseAdmin
      .from('transactions')
      .insert({
        user_id: userId,
        wallet_id: wallet.id,
        type: 'deposit',
        amount: amountInSmallestUnit,
        currency: currency,
        status: 'pending',
        payment_method: paymentMethodCode,
        payment_proof_url: proofUrl,
        qr_code_url: paymentMethod.qr_code_static_url,
        reference_id: referenceId,
        description: `Deposit via ${paymentMethod.name}`,
        metadata: {
          payment_method_name: paymentMethod.name,
          processing_time: paymentMethod.processing_time,
        },
      })
      .select()
      .single();

    if (txError) {
      console.error('Transaction error:', txError);
      return NextResponse.json(
        { success: false, error: 'Failed to create transaction' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        transaction,
        message: 'Deposit request submitted successfully. Your payment will be reviewed shortly.',
      },
    });
  } catch (error: any) {
    console.error('Deposit API error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET endpoint to fetch deposit history
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID required' },
        { status: 400 }
      );
    }

    const { data: transactions, error } = await supabaseAdmin
      .from('transactions')
      .select('*')
      .eq('user_id', userId)
      .eq('type', 'deposit')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      data: transactions,
    });
  } catch (error: any) {
    console.error('Get deposits error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
