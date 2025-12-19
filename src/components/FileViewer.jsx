import { useState } from 'react'
import { FiX, FiDownload, FiFile, FiFileText, FiImage } from 'react-icons/fi'
import Modal from './Modal'
import api from '../utils/api'
import './FileViewer.css'

function FileViewer({ isOpen, onClose, file }) {
  const [error, setError] = useState(null)

  // Get backend base URL (without /api)
  const getBackendBaseUrl = () => {
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
    // Remove /api from the end if present
    return apiUrl.replace(/\/api\/?$/, '')
  }

  // Build static file URL
  const getStaticFileUrl = () => {
    if (!file) return null

    // If file.staticUrl or file.viewUrl is provided, use it
    if (file.staticUrl || file.viewUrl) {
      return file.staticUrl || file.viewUrl
    }

    // If file.url is a static URL already, use it
    if (file.url && (file.url.startsWith('/uploads/') || file.url.includes('/uploads/'))) {
      const baseUrl = getBackendBaseUrl()
      return file.url.startsWith('http') ? file.url : `${baseUrl}${file.url}`
    }

    // Build URL from fileName (backend's 'name' field)
    if (file.fileName) {
      const baseUrl = getBackendBaseUrl()
      return `${baseUrl}/uploads/${encodeURIComponent(file.fileName)}`
    }

    return null
  }

  const staticFileUrl = getStaticFileUrl()

  // Check if file can be previewed
  const isPDF = file?.name?.toLowerCase().endsWith('.pdf')
  const isImage = ['jpg', 'jpeg', 'png', 'gif'].includes(
    file?.name?.split('.').pop()?.toLowerCase()
  )

  if (!file || !isOpen) return null

  const getFileIcon = (fileName) => {
    const ext = fileName?.split('.').pop()?.toLowerCase()
    switch(ext) {
      case 'pdf':
        return <FiFileText className="file-icon pdf" />
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return <FiImage className="file-icon image" />
      default:
        return <FiFile className="file-icon" />
    }
  }

  const handleDownload = async () => {
    try {
      // Extract file ID
      let fileId = file.id
      
      if (!fileId && file.url) {
        const match = file.url.match(/\/documents\/(\d+)\/download/)
        if (match) {
          fileId = parseInt(match[1])
        }
      }

      // Use API download method if we have file ID
      if (fileId) {
        const blob = await api.downloadDocument(fileId)
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = file.name || 'download'
        document.body.appendChild(link)
        link.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(link)
      } else if (staticFileUrl) {
        // Use static URL for download
        const link = document.createElement('a')
        link.href = staticFileUrl
        link.download = file.name || 'download'
        link.target = '_blank'
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
      } else {
        throw new Error('Geçersiz dosya bilgisi')
      }
    } catch (error) {
      console.error('Error downloading file:', error)
      alert('Dosya indirilirken bir hata oluştu. Lütfen tekrar deneyin.')
    }
  }

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={file.name || 'Dosya Önizleme'}
      size="large"
    >
      <div className="file-viewer">
        <div className="file-viewer-header">
          <div className="file-info">
            {getFileIcon(file.name)}
            <div>
              <h3>{file.name}</h3>
              <p>{file.size || 'Bilinmiyor'}</p>
            </div>
          </div>
          <button className="download-button" onClick={handleDownload}>
            <FiDownload className="button-icon" />
            İndir
          </button>
        </div>

        <div className="file-viewer-content">
          {error && (
            <div className="file-preview-fallback">
              <FiFile className="fallback-icon" />
              <p style={{ color: '#ef4444' }}>{error}</p>
              <button className="download-button-large" onClick={handleDownload}>
                <FiDownload className="button-icon" />
                Dosyayı İndir
              </button>
            </div>
          )}

          {!error && staticFileUrl && isPDF && (
            <iframe
              src={staticFileUrl}
              className="pdf-viewer"
              title="PDF Viewer"
              onError={(e) => {
                console.error('PDF load error:', e)
                setError('PDF dosyası açılamadı. Dosya bulunamadı veya erişim reddedildi.')
              }}
            />
          )}

          {!error && staticFileUrl && isImage && (
            <div className="image-viewer">
              <img
                src={staticFileUrl}
                alt={file.name}
                onError={(e) => {
                  console.error('Image load error:', e)
                  setError('Resim dosyası açılamadı. Dosya bulunamadı veya erişim reddedildi.')
                }}
              />
            </div>
          )}

          {!error && !staticFileUrl && (
            <div className="file-preview-fallback">
              <FiFile className="fallback-icon" />
              <p>Dosya URL'i bulunamadı</p>
              <button className="download-button-large" onClick={handleDownload}>
                <FiDownload className="button-icon" />
                Dosyayı İndir
              </button>
            </div>
          )}

          {!error && staticFileUrl && !isPDF && !isImage && (
            <div className="file-preview-fallback">
              <FiFile className="fallback-icon" />
              <p>Bu dosya türü önizlenemiyor</p>
              <button className="download-button-large" onClick={handleDownload}>
                <FiDownload className="button-icon" />
                Dosyayı İndir
              </button>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}

export default FileViewer


