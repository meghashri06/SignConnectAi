# Google OAuth Setup for SignConnect AI

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project, then go to **APIs & Services → Credentials**.
3. Click **Create Credentials → OAuth client ID** and choose **Web application**.
4. Under **Authorized JavaScript origins**, add:
   - `http://localhost:5173`
5. Under **Authorized redirect URIs**, add:
   - `http://localhost:5173`
6. Copy the generated **Client ID** and set:
   - `GOOGLE_CLIENT_ID=<your-client-id>` in `backend/.env`
   - `VITE_GOOGLE_CLIENT_ID=<your-client-id>` in `frontend/.env`
