import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { File, filesApi } from '../services/api';
import InteractiveBoard from './InteractiveBoard';
import './FileViewerModal.css';

interface FileViewerModalProps {
  file: File | null;
  onClose: () => void;
}

const FileViewerModal: React.FC<FileViewerModalProps> = ({ file, onClose }) => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === 'ar';

  if (!file) return null;

  const viewUrl = filesApi.getFileViewUrl(file.id);
  const downloadUrl = filesApi.getFileDownloadUrl(file.id);

  const renderFileContent = () => {
    switch (file.file_type) {
      case 'image':
        return (
          <div className="flex justify-center items-center h-full bg-black/90 p-4 relative w-full">
            <img
              src={viewUrl}
              alt={file.file_name}
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
            />
          </div>
        );

      case 'video':
        return (
          <div className="flex justify-center items-center h-full bg-black/90 p-4 relative w-full">
            <video
              src={viewUrl}
              controls
              autoPlay
              className="max-w-full max-h-[85vh] rounded-lg"
            >
              {t('myFiles.videoNotSupported')}
            </video>
          </div>
        );

      case 'pdf':
      case 'exam':
      case 'worksheet':
        return (
          <div className="w-full h-full bg-white relative">
            <iframe
              src={`${viewUrl}#toolbar=0`}
              className="w-full h-full"
              title={file.file_name}
            />
          </div>
        );

      default:
        return (
          <div className="file-viewer-content w-full h-full bg-white flex flex-col items-center justify-center p-8">
            <div className="file-viewer-header mb-8">
              <h3 className={`text-2xl font-bold ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                {file.file_name}
              </h3>
            </div>

            <div className="mb-8">
              <svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="0 0 24 24" fill="none" stroke="#FF8A00" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-file" aria-hidden="true">
                <path d="M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"></path>
                <path d="M14 2v5a1 1 0 0 0 1 1h5"></path>
              </svg>
            </div>

            <div className="flex flex-col items-center gap-4">
              <a href={downloadUrl} className="download-button bg-school-green text-white px-6 py-3 rounded-lg flex items-center gap-2 hover:bg-school-dark-green transition-colors" download>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-external-link" aria-hidden="true">
                  <path d="M15 3h6v6"></path>
                  <path d="M10 14 21 3"></path>
                  <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                </svg>
                {t('myFiles.openInDefaultApp') || 'Open in Default App'}
              </a>
              <p className={`text-gray-500 text-sm ${isArabic ? 'font-cairo' : ''}`} style={{ fontFamily: isArabic ? 'Cairo, sans-serif' : undefined }}>
                {t('files.downloadOnlyMode') || 'files.downloadOnlyMode'}
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          className="bg-white rounded-xl overflow-hidden shadow-2xl w-full max-w-[95vw] h-[90vh] flex flex-col relative"
        >
          {/* Header / Close Button */}
          <button
            className="absolute top-4 right-4 z-[60] bg-white/90 hover:bg-white text-gray-800 hover:text-red-600 px-4 py-2 rounded-full transition-colors backdrop-blur-md shadow-md border border-gray-200 flex items-center gap-2 font-medium"
            onClick={onClose}
          >
            <span className={isArabic ? 'font-cairo' : ''}>{t('common.close')}</span>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6 6 18"></path>
              <path d="m6 6 12 12"></path>
            </svg>
          </button>

          {/* Main Content Area */}
          <div className={`flex-1 flex overflow-hidden ${isArabic ? 'flex-row' : 'flex-row-reverse'}`}>

            {/* Interactive Board (1/3) - Placed first to be on Right in RTL, or Right in Row-Reverse LTR */}
            <div className="w-1/3 h-full z-10 relative border-r border-gray-200 shadow-lg">
              <InteractiveBoard width="100%" className="h-full" />
            </div>

            {/* File Viewer (2/3) */}
            <div className="w-2/3 h-full bg-gray-100 relative">
              {renderFileContent()}
            </div>

          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default FileViewerModal;
