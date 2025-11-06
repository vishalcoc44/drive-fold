import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/jwt'
import { downloadFile, getFileMetadata } from '@/lib/google-drive'

export async function GET(
  request: NextRequest,
  { params }: { params: { fileId: string } }
) {
  try {
    const token = request.cookies.get('auth-token')?.value

    if (!token || !verifyToken(token)) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      )
    }

    const fileId = params.fileId

    // Get file metadata
    const metadata = await getFileMetadata(fileId)

    // Download file
    const buffer = await downloadFile(fileId)

    // Return file as response
    return new NextResponse(buffer as unknown as BodyInit, {
      headers: {
        'Content-Type': metadata.mimeType,
        'Content-Disposition': `attachment; filename="${metadata.name}"`,
      },
    })
  } catch (error) {
    console.error('Download file error:', error)
    return NextResponse.json(
      { error: 'Failed to download file' },
      { status: 500 }
    )
  }
}

