import React, { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import Webcam from 'react-webcam'
import UploadBox from '../components/UploadBox'
import ResultCard from '../components/ResultCard'
import Loader from '../components/Loader'
import { predictSingleImage } from '../services/api'
import { 
  FaArrowLeft, 
  FaExclamationTriangle, 
  FaInfoCircle, 
  FaCheckCircle,
  FaCamera,
  FaUpload,
  FaRedo,
  FaCrosshairs,
  FaLeaf,
  FaApple,
  FaTimes,
  FaImage,
  FaRuler,
  FaWeight,
  FaChartBar
} from 'react-icons/fa'

const SingleDetection = () => {
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [showCamera, setShowCamera] = useState(false)
  const [cameraError, setCameraError] = useState(null)
  const [cameraPermission, setCameraPermission] = useState(null)
  const [facingMode, setFacingMode] = useState('environment')
  
  const webcamRef = useRef(null)
  const fileInputRef = useRef(null)

  const videoConstraints = {
    width: 1280,
    height: 720,
    facingMode: facingMode
  }

  const handleFilesSelected = (files) => {
    if (files && files[0]) {
      processSelectedFile(files[0])
    }
  }

  const processSelectedFile = (file) => {
    setSelectedImage(file)
    setImagePreview(URL.createObjectURL(file))
    setResult(null)
    setError(null)
    setUploadProgress(0)
    setShowCamera(false)
  }

  const handleCameraCapture = () => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot()
      if (imageSrc) {
        // Convert base64 to file
        fetch(imageSrc)
          .then(res => res.blob())
          .then(blob => {
            const file = new File([blob], "camera-capture.jpg", { type: "image/jpeg" })
            processSelectedFile(file)
          })
      }
    }
  }

  const handleCameraError = (error) => {
    setCameraError('Failed to access camera. Please ensure camera permissions are granted.')
    setCameraPermission('denied')
  }

  const requestCameraPermission = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      stream.getTracks().forEach(track => track.stop())
      setCameraPermission('granted')
      setShowCamera(true)
      setCameraError(null)
    } catch (err) {
      setCameraError('Camera access denied. Please enable camera permissions.')
      setCameraPermission('denied')
    }
  }

  // UPDATED: handleDetect function to work with new API response
  const handleDetect = async () => {
    if (!selectedImage) return
    
    setLoading(true)
    setError(null)
    setUploadProgress(0)
    
    // Simulate progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval)
          return 90
        }
        return prev + 10
      })
    }, 200)
    
    try {
      const response = await predictSingleImage(selectedImage)
      
      // Format the result for display (keeping UI exactly the same)
      const formattedResult = {
        ...response,
        // Add display-specific fields if needed by ResultCard
        displayTitle: response.result === "Not an apple" ? "Not an Apple" : 
                     response.disease === "Healthy" ? "Healthy Apple" : "Disease Detected",
        displayColor: response.result === "Not an apple" ? "orange" :
                     response.disease === "Healthy" ? "green" : "red"
      }
      
      setResult(formattedResult)
      setUploadProgress(100)
      clearInterval(interval)
    } catch (err) {
      setError(err.message)
      clearInterval(interval)
    } finally {
      setTimeout(() => {
        setLoading(false)
      }, 500)
    }
  }

  const resetDetection = () => {
    setSelectedImage(null)
    setImagePreview(null)
    setResult(null)
    setError(null)
    setUploadProgress(0)
    setShowCamera(false)
  }

  const toggleCamera = () => {
    if (showCamera) {
      setShowCamera(false)
    } else {
      requestCameraPermission()
    }
  }

  const switchCamera = () => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-green-50">
      {loading && <Loader />}
      
      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-green-500 rounded-full blur-3xl opacity-10"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-emerald-500 rounded-full blur-3xl opacity-10"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-green-400 rounded-full blur-3xl opacity-5"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        
        
        {/* Header with icon */}
        <div className="text-center mb-12">
          
          <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-4">
            Single Image
            <span className="bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent block mt-2">
              Disease Detection
            </span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Upload an image or capture one using your camera for instant AI-powered disease analysis
          </p>
        </div>
        
        {/* Main content */}
        <div className="max-w-4xl mx-auto">
          {/* Input method selection */}
          {!selectedImage && !showCamera && (
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <button
                onClick={() => fileInputRef.current?.click()}
                className="group relative bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 p-8 border-2 border-transparent hover:border-green-500 transform hover:-translate-y-2"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => handleFilesSelected(e.target.files)}
                  accept="image/*"
                  className="hidden"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-green-500 to-emerald-600 opacity-0 group-hover:opacity-5 rounded-3xl transition-opacity duration-300"></div>
                <div className="relative z-10 text-center">
                  <div className="inline-flex p-5 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl text-white mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <FaUpload className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-3">Upload Image</h3>
                  <p className="text-gray-600 mb-4">Choose an image from your device</p>
                  <span className="inline-block text-sm text-green-600 bg-green-50 px-4 py-2 rounded-full">
                    JPEG, PNG, WebP up to 10MB
                  </span>
                </div>
              </button>

              <button
                onClick={toggleCamera}
                className="group relative bg-white rounded-3xl shadow-xl hover:shadow-2xl transition-all duration-300 p-8 border-2 border-transparent hover:border-blue-500 transform hover:-translate-y-2"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500 to-indigo-600 opacity-0 group-hover:opacity-5 rounded-3xl transition-opacity duration-300"></div>
                <div className="relative z-10 text-center">
                  <div className="inline-flex p-5 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl text-white mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                    <FaCamera className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-800 mb-3">Use Camera</h3>
                  <p className="text-gray-600 mb-4">Capture a photo in real-time</p>
                  <span className="inline-block text-sm text-blue-600 bg-blue-50 px-4 py-2 rounded-full">
                    Instant capture
                  </span>
                </div>
              </button>
            </div>
          )}

          {/* Camera view */}
          {showCamera && !selectedImage && (
            <div className="bg-white rounded-3xl shadow-2xl overflow-hidden mb-8 border border-gray-100">
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-4 flex items-center justify-between">
                <h3 className="text-white font-semibold flex items-center">
                  <FaCamera className="mr-2" />
                  Camera Capture
                </h3>
                <button
                  onClick={toggleCamera}
                  className="text-white/80 hover:text-white transition-colors"
                >
                  <FaTimes className="h-5 w-5" />
                </button>
              </div>
              
              <div className="p-6">
                {cameraError ? (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-8 text-center">
                    <FaExclamationTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <p className="text-red-700 mb-4">{cameraError}</p>
                    <button
                      onClick={requestCameraPermission}
                      className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
                    >
                      Try Again
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="relative rounded-xl overflow-hidden bg-black">
                      <Webcam
                        audio={false}
                        ref={webcamRef}
                        screenshotFormat="image/jpeg"
                        videoConstraints={videoConstraints}
                        onUserMediaError={handleCameraError}
                        className="w-full h-auto"
                      />
                      
                      {/* Crosshair overlay */}
                      <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                          <FaCrosshairs className="text-white/50 h-12 w-12" />
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex justify-center space-x-4 mt-6">
                      <button
                        onClick={switchCamera}
                        className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors flex items-center"
                      >
                        <FaRedo className="mr-2" />
                        Switch Camera
                      </button>
                      <button
                        onClick={handleCameraCapture}
                        className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:shadow-lg transition-all duration-300 flex items-center"
                      >
                        <FaCamera className="mr-2" />
                        Capture Photo
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
          
          {/* Image preview section */}
          {imagePreview && (
            <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100 mb-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                    <FaImage className="mr-3 text-green-600" />
                    Selected Image
                  </h2>
                  <p className="text-gray-600 mt-1">
                    {selectedImage?.name} ({(selectedImage?.size / 1024).toFixed(1)} KB)
                  </p>
                </div>
                
                <button
                  onClick={resetDetection}
                  className="px-4 py-2 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 transition-colors flex items-center"
                >
                  <FaTimes className="mr-2" />
                  Change Image
                </button>
              </div>
              
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <div className="relative rounded-2xl overflow-hidden shadow-xl bg-gray-100">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-auto object-contain"
                    />
                    
                    {/* Image overlay with dimensions */}
                    <div className="absolute bottom-4 right-4 bg-black/60 text-white px-3 py-2 rounded-lg text-sm backdrop-blur-sm flex items-center">
                      <FaRuler className="mr-2" />
                      <span>{(selectedImage?.width || 0)} x {(selectedImage?.height || 0)}</span>
                    </div>
                  </div>
                  
                  {/* Image stats */}
                  <div className="flex items-center space-x-4 text-sm text-gray-600 bg-gray-50 p-4 rounded-xl">
                    <div className="flex items-center">
                      <FaWeight className="mr-2 text-green-600" />
                      <span>{(selectedImage?.size / 1024).toFixed(1)} KB</span>
                    </div>
                    <div className="w-px h-4 bg-gray-300"></div>
                    <div className="flex items-center">
                      <FaChartBar className="mr-2 text-blue-600" />
                      <span>{selectedImage?.type || 'image/jpeg'}</span>
                    </div>
                  </div>
                </div>
                
                {/* Upload progress and detect button */}
                <div className="space-y-6">
                  {uploadProgress > 0 && uploadProgress < 100 && (
                    <div className="bg-gray-50 rounded-xl p-6">
                      <div className="flex justify-between text-sm mb-3">
                        <span className="text-gray-600">Uploading image...</span>
                        <span className="text-green-600 font-semibold">{uploadProgress}%</span>
                      </div>
                      <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-green-500 to-emerald-600 rounded-full transition-all duration-300 relative"
                          style={{ width: `${uploadProgress}%` }}
                        >
                          <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                        </div>
                      </div>
                    </div>
                  )}
                  
                  <button
                    onClick={handleDetect}
                    disabled={loading}
                    className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-6 px-6 rounded-2xl font-semibold text-lg hover:shadow-xl hover:shadow-green-600/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 group"
                  >
                    {loading ? (
                      <>
                        <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                        <span>Processing...</span>
                      </>
                    ) : (
                      <>
                        <FaLeaf className="h-5 w-5 group-hover:rotate-12 transition-transform" />
                        <span>Analyze Image</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Error message */}
          {error && (
            <div className="bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-500 rounded-2xl p-6 mb-8 shadow-lg animate-shake">
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-red-100 rounded-xl">
                  <FaExclamationTriangle className="h-6 w-6 text-red-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-red-800 text-lg mb-1">Detection Failed</h3>
                  <p className="text-red-600 mb-4">{error}</p>
                  <button 
                    onClick={handleDetect}
                    className="px-6 py-3 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium"
                  >
                    Try Again
                  </button>
                </div>
              </div>
            </div>
          )}
          
          {/* Results section */}
          {result && (
            <div className="mt-12">
              <div className="flex items-center space-x-3 mb-8">
                <div className="p-3 bg-green-100 rounded-xl">
                  <FaCheckCircle className="h-8 w-8 text-green-600" />
                </div>
                <div>
                  <h2 className="text-3xl font-bold text-gray-800">
                    Analysis Complete
                  </h2>
                  <p className="text-gray-600">Here are your detailed detection results</p>
                </div>
              </div>
              
              <div className="grid lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-700 flex items-center">
                    <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                    Original Image
                  </h3>
                  <div className="rounded-2xl overflow-hidden shadow-2xl border border-gray-200 bg-white p-4">
                    <img
                      src={imagePreview}
                      alt="Original"
                      className="w-full h-auto rounded-xl"
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-gray-700 flex items-center">
                    <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                    Analyzed Result
                  </h3>
                  <ResultCard result={result} detailed={true} />
                </div>
              </div>
            </div>
          )}
          
          {/* Info tip */}
          {!selectedImage && !showCamera && (
            <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6">
              <div className="flex items-start space-x-4">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FaInfoCircle className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-blue-800 font-medium mb-2">Quick Tips:</p>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• Use clear, well-lit images for best results</li>
                    <li>• Supported formats: JPEG, PNG, WebP (max 10MB)</li>
                    <li>• Ensure the apple is clearly visible in the frame</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add animation styles */}
      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  )
}

export default SingleDetection