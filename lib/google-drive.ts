import { google } from 'googleapis'
import { Readable } from 'stream'

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
)

oauth2Client.setCredentials({
  refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
})

const drive = google.drive({ version: 'v3', auth: oauth2Client })

export interface DriveFile {
  id: string
  name: string
  mimeType: string
  size?: string
  createdTime: string
  thumbnailLink?: string
  webViewLink?: string
  webContentLink?: string
  parents?: string[]
}

export interface DriveFolder {
  id: string
  name: string
  createdTime: string
}

// Create a folder in Google Drive
export async function createFolder(folderName: string, parentFolderId?: string): Promise<string> {
  try {
    const fileMetadata: any = {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
    }

    if (parentFolderId) {
      fileMetadata.parents = [parentFolderId]
    } else if (process.env.GOOGLE_DRIVE_FOLDER_ID) {
      fileMetadata.parents = [process.env.GOOGLE_DRIVE_FOLDER_ID]
    }

    const response = await drive.files.create({
      requestBody: fileMetadata,
      fields: 'id',
    })

    return response.data.id || ''
  } catch (error) {
    console.error('Error creating folder:', error)
    throw new Error('Failed to create folder')
  }
}

// Upload file to Google Drive
export async function uploadFile(
  fileName: string,
  mimeType: string,
  buffer: Buffer,
  folderId?: string
): Promise<DriveFile> {
  try {
    const fileMetadata: any = {
      name: fileName,
    }

    if (folderId) {
      fileMetadata.parents = [folderId]
    } else if (process.env.GOOGLE_DRIVE_FOLDER_ID) {
      fileMetadata.parents = [process.env.GOOGLE_DRIVE_FOLDER_ID]
    }

    const media = {
      mimeType: mimeType,
      body: Readable.from(buffer),
    }

    const response = await drive.files.create({
      requestBody: fileMetadata,
      media: media,
      fields: 'id, name, mimeType, size, createdTime, thumbnailLink, webViewLink, webContentLink',
    })

    return response.data as DriveFile
  } catch (error) {
    console.error('Error uploading file:', error)
    throw new Error('Failed to upload file')
  }
}

// List files in a folder
export async function listFiles(folderId?: string): Promise<DriveFile[]> {
  try {
    const parentId = folderId || process.env.GOOGLE_DRIVE_FOLDER_ID
    
    const response = await drive.files.list({
      q: `'${parentId}' in parents and trashed=false`,
      fields: 'files(id, name, mimeType, size, createdTime, thumbnailLink, webViewLink, webContentLink, parents)',
      orderBy: 'createdTime desc',
      pageSize: 100,
    })

    return (response.data.files || []) as DriveFile[]
  } catch (error) {
    console.error('Error listing files:', error)
    throw new Error('Failed to list files')
  }
}

// List folders
export async function listFolders(parentFolderId?: string): Promise<DriveFolder[]> {
  try {
    const parentId = parentFolderId || process.env.GOOGLE_DRIVE_FOLDER_ID
    
    const response = await drive.files.list({
      q: `'${parentId}' in parents and mimeType='application/vnd.google-apps.folder' and trashed=false`,
      fields: 'files(id, name, createdTime)',
      orderBy: 'createdTime desc',
      pageSize: 100,
    })

    return (response.data.files || []) as DriveFolder[]
  } catch (error) {
    console.error('Error listing folders:', error)
    throw new Error('Failed to list folders')
  }
}

// Download file from Google Drive
export async function downloadFile(fileId: string): Promise<Buffer> {
  try {
    const response = await drive.files.get(
      { fileId: fileId, alt: 'media' },
      { responseType: 'arraybuffer' }
    )

    return Buffer.from(response.data as ArrayBuffer)
  } catch (error) {
    console.error('Error downloading file:', error)
    throw new Error('Failed to download file')
  }
}

// Delete file from Google Drive
export async function deleteFile(fileId: string): Promise<void> {
  try {
    await drive.files.delete({ fileId })
  } catch (error) {
    console.error('Error deleting file:', error)
    throw new Error('Failed to delete file')
  }
}

// Get file metadata
export async function getFileMetadata(fileId: string): Promise<DriveFile> {
  try {
    const response = await drive.files.get({
      fileId,
      fields: 'id, name, mimeType, size, createdTime, thumbnailLink, webViewLink, webContentLink, parents',
    })

    return response.data as DriveFile
  } catch (error) {
    console.error('Error getting file metadata:', error)
    throw new Error('Failed to get file metadata')
  }
}

