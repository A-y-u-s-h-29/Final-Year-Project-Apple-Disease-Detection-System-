import React from 'react'
import { FaTimes, FaExpand, FaDownload } from 'react-icons/fa'

const ImagePreview = ({ images, onRemove, onExpand }) => {
  const imageArray = Array.isArray(images) ? images : [images]

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / 1048576).toFixed(1) + ' MB'
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {imageArray.map((image, index) => {
        const imageUrl = typeof image === 'string' ? image : URL.createObjectURL(image)
        const fileName = typeof image === 'object' ? image.name : `Image ${index + 1}`
        const fileSize = typeof image === 'object' ? image.size : null

        return (
          <div
            key={index}
            className="group relative bg-white rounded-xl shadow-md overflow-hidden card-hover"
          >
            {/* Image */}
            <div className="relative h-40 overflow-hidden">
              <img
                src={imageUrl}
                alt={`Preview ${index + 1}`}
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
              />
              
              {/* Overlay */}
              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center space-x-2">
                {onExpand && (
                  <button
                    onClick={() => onExpand(imageUrl)}
                    className="p-2 bg-white rounded-full hover:bg-green-600 hover:text-white transition-colors"
                  >
                    <FaExpand className="h-4 w-4" />
                  </button>
                )}
                <button
                  onClick={() => {
                    const link = document.createElement('a')
                    link.href = imageUrl
                    link.download = fileName
                    link.click()
                  }}
                  className="p-2 bg-white rounded-full hover:bg-green-600 hover:text-white transition-colors"
                >
                  <FaDownload className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Image info */}
            <div className="p-3">
              <p className="text-sm font-medium text-gray-800 truncate" title={fileName}>
                {fileName}
              </p>
              {fileSize && (
                <p className="text-xs text-gray-500 mt-1">
                  {formatFileSize(fileSize)}
                </p>
              )}
            </div>

            {/* Remove button */}
            {onRemove && (
              <button
                onClick={() => onRemove(index)}
                className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:bg-red-600"
              >
                <FaTimes className="h-3 w-3" />
              </button>
            )}

            {/* Index badge */}
            <div className="absolute top-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full">
              #{index + 1}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default ImagePreview