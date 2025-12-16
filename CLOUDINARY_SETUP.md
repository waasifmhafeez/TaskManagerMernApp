# Cloudinary Setup Guide

This application uses Cloudinary for file uploads instead of local storage. Follow these steps to set up Cloudinary.

## Step 1: Create a Cloudinary Account

1. Go to [https://cloudinary.com](https://cloudinary.com)
2. Sign up for a free account (free tier includes 25GB storage and 25GB bandwidth)
3. Verify your email address

## Step 2: Get Your Cloudinary Credentials

1. After logging in, go to your **Dashboard**
2. You'll find your credentials:
   - **Cloud Name** (e.g., `dxyz123abc`)
   - **API Key** (e.g., `123456789012345`)
   - **API Secret** (e.g., `abcdefghijklmnopqrstuvwxyz123456`)

## Step 3: Update Backend .env File

Open `backend/.env` and update the Cloudinary configuration:

```env
CLOUDINARY_CLOUD_NAME=your_cloud_name_here
CLOUDINARY_API_KEY=your_api_key_here
CLOUDINARY_API_SECRET=your_api_secret_here
```

Replace the placeholder values with your actual Cloudinary credentials.

## Step 4: Verify Setup

1. Start your backend server:
   ```bash
   cd backend
   npm run dev
   ```

2. Try uploading a file when creating a task
3. Check your Cloudinary dashboard to see if files are being uploaded

## Features

- **Automatic file type detection**: Cloudinary automatically detects images, PDFs, and documents
- **Image optimization**: Images are automatically optimized and resized
- **Secure URLs**: All files are served via HTTPS
- **Direct access**: Files are accessible via direct URLs (no need for download endpoints)
- **Automatic cleanup**: Files are deleted from Cloudinary when attachments are removed

## File Limits

- Maximum file size: 10MB per file
- Maximum files per task: 5 files
- Supported formats:
  - **Images**: JPEG, JPG, PNG, GIF, WebP, SVG, BMP
  - **Documents**: PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, CSV, RTF
  - **Archives**: ZIP, RAR
  - **OpenDocument**: ODT, ODS, ODP

## Storage Location

All files are stored in the `taskmanager/attachments` folder in your Cloudinary account.

## Troubleshooting

### Error: "Invalid cloud_name"
- Verify your `CLOUDINARY_CLOUD_NAME` in `.env` matches your Cloudinary dashboard

### Error: "Invalid API key or secret"
- Double-check your `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in `.env`
- Make sure there are no extra spaces or quotes

### Files not uploading
- Check your internet connection
- Verify Cloudinary credentials are correct
- Check backend console for error messages
- Ensure file size is under 10MB

### Files uploaded but not showing
- Check browser console for errors
- Verify the task was saved successfully
- Check Cloudinary dashboard to confirm files are there

## Security Notes

- Never commit your `.env` file to version control
- Keep your API Secret secure
- Consider using environment-specific credentials for production
- Cloudinary free tier is suitable for development and small projects

