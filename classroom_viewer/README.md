# Teachers Classroom Viewer

Windows EXE application for displaying educational content in classrooms. Fullscreen, no login required, read-only access.

## Features

- **Fullscreen Kiosk Mode**: Automatically starts in fullscreen
- **No Login Required**: Read-only access, no authentication
- **Bilingual Support**: Arabic (RTL) and English (LTR) with toggle
- **Offline Caching**: Works with cached data when backend is offline
- **File Types Supported**:
  - PDF: Embedded PDF viewer with zoom and page navigation
  - Video: HTML5 video player
  - Images: Zoomable image viewer
  - Office Docs: Download option

## Setup

### Prerequisites

- Node.js 18+ and npm
- Windows 10/11

### Installation

1. Navigate to the classroom_viewer directory:

```bash
cd classroom_viewer
```

2. Install dependencies:

```bash
npm install
```

### Configuration

Edit `config.json` to set your server IP address and viewer token:

```json
{
  "apiBaseUrl": "http://YOUR_SERVER_IP:8000/api/viewer",
  "viewer_token": "YOUR_VIEWER_TOKEN_HERE",
  "classroom_code": "CLASS_A",
  "reconnectInterval": 5000,
  "cacheEnabled": true
}
```

- Replace `YOUR_SERVER_IP` with your actual server's LAN IP address (e.g., `192.168.1.100`)
- Replace `YOUR_VIEWER_TOKEN_HERE` with the token generated from Admin Dashboard → Classrooms
- Replace `CLASS_A` with your classroom code (e.g., `CLASS_A`, `LAB_1`)

## Development

### Run in Development Mode

```bash
npm run dev
```

This will:

- Start Vite dev server on http://localhost:5173
- Launch Electron window

### Build for Production

```bash
npm run build
```

This creates optimized production build in `dist/` folder.

### Build Windows EXE

```bash
npm run dist
```

This creates:

- `dist/TeachersClassroomViewer-Setup.exe` - Installer
- `dist/win-unpacked/` - Portable version

## Usage

### Running the EXE

1. Double-click `TeachersClassroomViewer-Setup.exe` to install
2. Or run the portable version from `win-unpacked/TeachersClassroomViewer.exe`
3. The app will start in fullscreen mode

### Navigation Flow

1. **Subjects Screen**: Select a subject
2. **Teachers Screen**: Select a teacher for that subject
3. **Grades Screen**: Select a grade
4. **Files Screen**: Browse and open files

### Controls

- **Language Toggle**: Click AR/EN button in top bar
- **Exit Viewer**: Press `Ctrl+Shift+Q` (admin hotkey)
- **Back Navigation**: Use back buttons on each screen

## Backend Requirements

The viewer requires the backend API endpoints:

- `GET /api/viewer/subjects` - List subjects with files
- `GET /api/viewer/subjects/{id}/teachers` - Teachers for a subject
- `GET /api/viewer/subjects/{subjectId}/teachers/{teacherId}/grades` - Grades
- `GET /api/viewer/files` - List files with filters
- `GET /api/viewer/files/{id}/stream` - Stream file content

All endpoints are protected by LAN-only middleware (private IP ranges only).

## Troubleshooting

### App won't start

- Check that `config.json` has correct server IP
- Ensure backend is running and accessible on LAN
- Check Windows firewall settings

### Files not loading

- Verify backend API is accessible from classroom PC
- Check network connectivity
- Review browser console for errors (F12 in dev mode)

### Offline mode

- App will show cached data if backend is unavailable
- File streaming requires online connection
- Click "Retry" to reconnect

## Security

- Viewer endpoints are restricted to LAN IPs only
- No authentication tokens required
- Read-only access (no upload/delete)
- Files are streamed securely from backend

## Build Output

After running `npm run dist`, you'll find:

- **Installer**: `dist/TeachersClassroomViewer-Setup.exe`
- **Portable**: `dist/win-unpacked/TeachersClassroomViewer.exe`

The installer includes `config.json` in the installation directory for easy editing.

## Support

For issues or questions, contact the system administrator.
