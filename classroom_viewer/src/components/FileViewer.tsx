import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ExternalLink, X, Loader2, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from 'lucide-react';
import { getFileIcon } from '../utils/iconHelpers';
import logger from '../utils/logger';
import { getViewerTokenSync } from '../utils/config';
import InteractiveBoard from './InteractiveBoard';
import { Document, Page } from 'react-pdf';
import { pdfjs } from 'react-pdf';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import './FileViewer.css';

pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;

interface File {
  id: number;
  file_name: string;
  file_type: string;
  file_size: number;
  local_path?: string;
}

interface FileViewerProps {
  file: File;
  streamUrl: string;
  onClose: () => void;
}

const FileViewer: React.FC<FileViewerProps> = ({ file, streamUrl, onClose }) => {
  const { t, i18n } = useTranslation();
  const [isDownloading, setIsDownloading] = useState(false);
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const isArabic = i18n.language === 'ar';

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setPageNumber(1);
    setPdfError(null);
  };

  const changePage = (offset: number) => {
    setPageNumber(prevPageNumber => prevPageNumber + offset);
  };

  const previousPage = () => changePage(-1);
  const nextPage = () => changePage(1);

  const getAuthenticatedStreamUrl = () => {
    const token = getViewerTokenSync();
    if (!token) return streamUrl;
    return `${streamUrl}${streamUrl.includes('?') ? '&' : '?'}token=${token}`;
  };

  const renderFileContent = () => {
    const type = file.file_type.toLowerCase();
    const extension = file.file_name.split('.').pop()?.toLowerCase() || '';
    const authUrl = getAuthenticatedStreamUrl();

    // Image
    if (type.includes('image') || ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'bmp'].includes(extension)) {
      return (
        <div className="w-full h-full flex items-center justify-center overflow-hidden bg-gray-50 rounded-2xl">
          <img
            src={authUrl}
            alt={file.file_name}
            className="max-w-full max-h-full object-contain"
          />
        </div>
      );
    }

    // Video
    if (type.includes('video') || ['mp4', 'webm', 'ogg', 'mov', 'avi', 'mkv'].includes(extension)) {
      return (
        <div className="w-full h-full flex items-center justify-center bg-black rounded-2xl overflow-hidden">
          <video
            controls
            src={authUrl}
            className="max-w-full max-h-full"
          />
        </div>
      );
    }

    // Audio
    if (type.includes('audio') || ['mp3', 'wav', 'ogg'].includes(extension)) {
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gray-50 rounded-2xl p-8">
          <div className="mb-8 p-8 bg-white rounded-full shadow-lg">
            {getFileIcon(file.file_type, 64, '#FF8A00')}
          </div>
          <audio controls src={authUrl} className="w-full max-w-md" />
        </div>
      );
    }

    // PDF
    if (type.includes('pdf') || extension === 'pdf') {
      return (
        <div className="w-full h-full flex flex-col bg-gray-50 rounded-2xl overflow-hidden relative">
          <div className="flex-1 overflow-auto flex justify-center p-4">
            <Document
              file={authUrl}
              onLoadSuccess={onDocumentLoadSuccess}
              onLoadError={(error) => {
                logger.error('PDF load error', error);
                setPdfError(error instanceof Error ? error.message : String(error));
              }}
              onSourceError={(error) => {
                logger.error('PDF source error', error);
                setPdfError(error instanceof Error ? error.message : String(error));
              }}
              options={{ withCredentials: false }}
              loading={
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              }
              error={
                <div className="flex flex-col items-center justify-center h-full text-red-500 gap-2">
                  <p>{t('common.error_loading_file') || 'Error loading PDF'}</p>
                  {pdfError ? <p className="text-xs text-gray-500">{pdfError}</p> : null}
                </div>
              }
              className="max-w-full"
            >
              <Page
                pageNumber={pageNumber}
                scale={scale}
                renderTextLayer={false}
                renderAnnotationLayer={false}
                className="shadow-lg"
              />
            </Document>
          </div>

          {/* PDF Controls */}
          {numPages && (
            <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 bg-white/90 backdrop-blur shadow-lg rounded-full px-6 py-3 flex items-center gap-4 z-10">
              <button
                type="button"
                disabled={pageNumber <= 1}
                onClick={previousPage}
                className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-30 transition-colors"
              >
                <ChevronLeft className={`w-5 h-5 ${isArabic ? 'rotate-180' : ''}`} />
              </button>

              <span className="font-medium text-gray-700 min-w-[80px] text-center">
                {pageNumber} / {numPages}
              </span>

              <button
                type="button"
                disabled={pageNumber >= numPages}
                onClick={nextPage}
                className="p-2 hover:bg-gray-100 rounded-full disabled:opacity-30 transition-colors"
              >
                <ChevronRight className={`w-5 h-5 ${isArabic ? 'rotate-180' : ''}`} />
              </button>

              <div className="w-px h-6 bg-gray-300 mx-2" />

              <button
                type="button"
                onClick={() => setScale(s => Math.max(0.5, s - 0.1))}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ZoomOut className="w-5 h-5" />
              </button>

              <span className="text-sm font-medium text-gray-600 w-[40px] text-center">
                {Math.round(scale * 100)}%
              </span>

              <button
                type="button"
                onClick={() => setScale(s => Math.min(2.0, s + 0.1))}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <ZoomIn className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      );
    }

    // Default / Unsupported -> Show Download UI
    return (
      <div className="flex flex-col items-center justify-center h-full w-full">
        <div className="file-icon-large z-10">
          {getFileIcon(file.file_type, 120, '#FF8A00')}
        </div>

        <div className="flex flex-row items-center justify-center gap-4 w-full z-10 mt-8">
          <button
            onClick={handleDownloadAndOpen}
            className="download-button !w-auto !mb-0"
            disabled={isDownloading}
          >
            {isDownloading ? (
              <>
                <Loader2 className="spinner" size={24} />
                {t('files.opening')}
              </>
            ) : (
              <>
                <ExternalLink size={24} />
                {t('files.openInDefault')}
              </>
            )}
          </button>

          <button onClick={onClose} className="close-button !mt-0">
            {t('common.close')}
          </button>
        </div>

        {/* Decorative Shapes */}
        <div className="decorative-circle circle-1"></div>
        <div className="decorative-circle circle-2"></div>
      </div>
    );
  };

  const handleDownloadAndOpen = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.electronAPI?.downloadAndOpen) {
      setIsDownloading(true);
      try {
        const token = getViewerTokenSync();
        const result = await window.electronAPI.downloadAndOpen(streamUrl, file.file_name, file.local_path, token || undefined);
        if (!result.success) {
          logger.error('Failed to open file:', result.error);
          // Fallback disabled to prevent downloading to device
          console.warn('Download disabled: Open failed');
          alert(t('files.openFileFailed') + (result.error ? `\n(${result.error})` : ''));
        }
      } catch (error: any) {
        logger.error('Error in downloadAndOpen:', error);
        alert(t('files.openFileFailed'));
      } finally {
        setIsDownloading(false);
      }
    } else {
      // Fallback for non-electron environment or missing API
      console.warn('Download disabled: Electron API not available');
    }
  };

  return (
    <div className="file-viewer-overlay" onClick={onClose}>
      <div
        className="file-viewer-content !max-w-[95vw] !w-[95vw] !h-[90vh] !p-0 !flex-row !gap-0 overflow-hidden bg-white rounded-3xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >

        {/* File Content Section */}
        <div className="flex-1 flex flex-col items-center justify-center relative p-8 h-full w-full">
          <button className="close-icon-button" onClick={onClose}>
            <X size={24} />
          </button>

          <div className="file-viewer-header z-10">
            <h3>{file.file_name}</h3>
          </div>

          <div className="flex-1 w-full h-full flex items-center justify-center relative z-10 overflow-hidden my-4">
            {renderFileContent()}
          </div>

          <div className="flex gap-4 z-10">
            <button
              onClick={handleDownloadAndOpen}
              className="action-button"
              disabled={isDownloading}
            >
              {isDownloading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <ExternalLink size={20} />
              )}
              {t('files.openInDefault')}
            </button>
            <button onClick={onClose} className="close-button">
              {t('common.close')}
            </button>
          </div>
        </div>

        {/* Interactive Board Section */}
        <InteractiveBoard
          width="33%"
          className={`h-full ${isArabic ? 'border-r' : 'border-l'} border-gray-200 shadow-none z-20`}
        />
      </div>
    </div>
  );
};

export default FileViewer;
