import { NextRequest, NextResponse } from 'next/server'
import { sendOTP } from '@/lib/email'
import { db } from '@/lib/db'

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json()

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { error: 'Valid email is required' },
        { status: 400 }
      )
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()

    // Save OTP to database
    db.saveOTP(email, otp)

    // Send OTP via email
    const sent = await sendOTP(email, otp)

    if (!sent) {
      return NextResponse.json(
        { error: 'Failed to send OTP. Please check email configuration.' },
        { status: 500 }
      )
    }

    return NextResponse.json({ 
      success: true,
      message: 'OTP sent successfully' 
    })
  } catch (error) {
    console.error('Send OTP error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

