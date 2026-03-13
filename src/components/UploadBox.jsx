import React, { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { FaCloudUploadAlt, FaImage, FaCheckCircle } from 'react-icons/fa'

const UploadBox = ({ onFilesSelected, multiple = false, maxFiles = 100 }) => {
  const onDrop = useCallback((acceptedFiles) => {
    console.log('Files dropped:', acceptedFiles) // Debug log
    onFilesSelected(acceptedFiles)
  }, [onFilesSelected])

  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp', '.heic']
    },
    multiple: multiple, // Make sure this is properly passed
    maxFiles: maxFiles,
    maxSize: 10485760 // 10MB
  })

  return (
    <div
      {...getRootProps()}
      className={`
        relative border-2 border-dashed rounded-2xl p-8
        transition-all duration-300 cursor-pointer
        ${isDragActive 
          ? 'border-green-500 bg-green-50 scale-[1.02]' 
          : 'border-gray-300 bg-gray-50 hover:border-green-400 hover:bg-green-50/50'
        }
      `}
    >
      <input {...getInputProps()} />
      
      <div className="flex flex-col items-center justify-center space-y-4">
        {/* Animated icon */}
        <div className="relative">
          <div className={`absolute inset-0 bg-green-500 rounded-full blur-2xl transition-opacity ${
            isDragActive ? 'opacity-50 animate-pulse' : 'opacity-0'
          }`} />
          
          {isDragActive ? (
            <FaCloudUploadAlt className="h-20 w-20 text-green-600 animate-bounce" />
          ) : (
            <div className="relative">
              <FaImage className="h-20 w-20 text-gray-400" />
              <FaCloudUploadAlt className="h-8 w-8 text-green-500 absolute -bottom-2 -right-2" />
            </div>
          )}
        </div>

        {/* Text content */}
        <div className="text-center">
          {isDragActive ? (
            <p className="text-xl text-green-600 font-semibold">
              {multiple ? 'Drop your images here...' : 'Drop your image here...'}
            </p>
          ) : (
            <>
              <p className="text-xl text-gray-700 font-medium">
                {multiple ? 'Drag & drop images here' : 'Drag & drop an image here'}
              </p>
              <p className="text-sm text-gray-500 mt-2">
                or <span className="text-green-600 font-medium">click to browse</span>
              </p>
            </>
          )}
          
          <div className="flex items-center justify-center space-x-2 mt-4">
            <span className="text-xs bg-gray-200 text-gray-600 px-3 py-1 rounded-full">
              {multiple ? `Max ${maxFiles} files` : 'Single file'}
            </span>
            <span className="text-xs bg-gray-200 text-gray-600 px-3 py-1 rounded-full">
              Up to 10MB each
            </span>
          </div>

          {/* Supported formats */}
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            {['JPEG', 'PNG', 'WebP', 'HEIC'].map((format) => (
              <span key={format} className="text-xs text-gray-500 bg-white px-2 py-1 rounded border border-gray-200">
                {format}
              </span>
            ))}
          </div>
        </div>

        {/* File count indicator */}
        {acceptedFiles.length > 0 && (
          <div className="flex items-center space-x-2 text-green-600 bg-green-100 px-4 py-2 rounded-full">
            <FaCheckCircle className="h-4 w-4" />
            <span className="text-sm font-medium">
              {acceptedFiles.length} file{acceptedFiles.length > 1 ? 's' : ''} selected
            </span>
          </div>
        )}
      </div>
    </div>
  )
}

export default UploadBox