import React, { useState, useCallback, useEffect } from 'react'
import { Link } from 'react-router-dom'
import UploadBox from '../components/UploadBox'
import ImagePreview from '../components/ImagePreview'
import ResultCard from '../components/ResultCard'
import Loader from '../components/Loader'
import { predictMultipleImages } from '../services/api'
import { 
  FaArrowLeft, 
  FaExclamationTriangle, 
  FaInfoCircle, 
  FaCheckCircle, 
  FaTimes,
  FaImages,
  FaCloudUploadAlt,
  FaChartBar,
  FaClock,
  FaCheckDouble,
  FaTrashAlt,
  FaDownload,
  FaShare,
  FaEye,
  FaExclamationCircle,
  FaMemory,
  FaTachometerAlt,
  FaLayerGroup,
  FaSlidersH,
  FaApple,
  FaSearch,
  FaFilter,
  FaSortAmountDown,
  FaThLarge,
  FaList,
  FaExpand,
  FaCompress,
  FaHeartbeat,
  FaLeaf,
  FaBug,
  FaThermometerHalf
} from 'react-icons/fa'

const MultipleDetection = () => {
  const [selectedImages, setSelectedImages] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [dragActive, setDragActive] = useState(false)
  const [batchSize, setBatchSize] = useState(100)
  const [showPerformanceWarning, setShowPerformanceWarning] = useState(false)
  const [processingMode, setProcessingMode] = useState('sequential')
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'list'
  const [selectedImageIndex, setSelectedImageIndex] = useState(null)
  const [showImageViewer, setShowImageViewer] = useState(false)
  const [filterDisease, setFilterDisease] = useState('all')
  const [sortBy, setSortBy] = useState('index') // 'index', 'confidence', 'disease'
  const [expandedStats, setExpandedStats] = useState(false)
  const [batchStats, setBatchStats] = useState({
    totalSize: 0,
    totalImages: 0,
    estimatedTime: 0,
    averageSize: 0,
    healthyCount: 0,
    diseasedCount: 0,
    notAppleCount: 0,
    highConfidenceCount: 0,
    diseasesDetected: []
  })

  // Show warning for large batches
  useEffect(() => {
    setShowPerformanceWarning(batchSize > 200)
  }, [batchSize])

  const handleFilesSelected = useCallback((files) => {
    console.log('Files received in MultipleDetection:', files)
    
    if (files && files.length > 0) {
      if (files.length > batchSize) {
        setError(`You can only upload up to ${batchSize} images at once. Please select fewer images.`)
        return
      }
      
      const totalSize = Array.from(files).reduce((acc, file) => acc + file.size, 0)
      const averageSize = totalSize / files.length
      const estimatedTime = calculateEstimatedTime(files.length, averageSize)
      
      setBatchStats({
        totalSize,
        totalImages: files.length,
        estimatedTime,
        averageSize,
        healthyCount: 0,
        diseasedCount: 0,
        notAppleCount: 0,
        highConfidenceCount: 0,
        diseasesDetected: []
      })
      
      // Create preview URLs (only for first 50 images to avoid memory issues)
      const previews = files.map((file, index) => {
        if (index < 50) {
          return URL.createObjectURL(file)
        }
        return null
      })
      
      setSelectedImages(files)
      setImagePreviews(previews)
      setResults([])
      setError(null)
      setUploadProgress(0)
    }
  }, [batchSize])

  const calculateEstimatedTime = (imageCount, avgSize) => {
    const baseTime = imageCount * 1.5
    const sizeFactor = avgSize > 5000000 ? 2 : 1
    return Math.ceil(baseTime * sizeFactor)
  }

  const handleRemoveImage = (index) => {
    const newImages = [...selectedImages]
    const newPreviews = [...imagePreviews]
    
    if (imagePreviews[index]) {
      URL.revokeObjectURL(imagePreviews[index])
    }
    
    newImages.splice(index, 1)
    newPreviews.splice(index, 1)
    
    setSelectedImages(newImages)
    setImagePreviews(newPreviews)
    
    if (newImages.length > 0) {
      const newTotalSize = newImages.reduce((acc, file) => acc + file.size, 0)
      const newAverageSize = newTotalSize / newImages.length
      setBatchStats(prev => ({
        ...prev,
        totalSize: newTotalSize,
        totalImages: newImages.length,
        estimatedTime: calculateEstimatedTime(newImages.length, newAverageSize),
        averageSize: newAverageSize
      }))
    } else {
      setBatchStats({
        totalSize: 0,
        totalImages: 0,
        estimatedTime: 0,
        averageSize: 0,
        healthyCount: 0,
        diseasedCount: 0,
        notAppleCount: 0,
        highConfidenceCount: 0,
        diseasesDetected: []
      })
    }
  }

  const handleRemoveAll = () => {
    imagePreviews.forEach(preview => {
      if (preview) URL.revokeObjectURL(preview)
    })
    
    setSelectedImages([])
    setImagePreviews([])
    setResults([])
    setSelectedImageIndex(null)
    setShowImageViewer(false)
    setBatchStats({
      totalSize: 0,
      totalImages: 0,
      estimatedTime: 0,
      averageSize: 0,
      healthyCount: 0,
      diseasedCount: 0,
      notAppleCount: 0,
      highConfidenceCount: 0,
      diseasesDetected: []
    })
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true)
    } else if (e.type === "dragleave") {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      if (e.dataTransfer.files.length > batchSize) {
        setError(`You can only upload up to ${batchSize} images at once. Please select fewer images.`)
        return
      }
      handleFilesSelected(e.dataTransfer.files)
    }
  }

  // UPDATED: handleDetect function to work with new API response
  const handleDetect = async () => {
    if (selectedImages.length === 0) {
      setError('Please select at least one image')
      return
    }
    
    setLoading(true)
    setError(null)
    setUploadProgress(0)
    
    const progressInterval = 500 / Math.ceil(selectedImages.length / 10)
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          return 90
        }
        return prev + Math.floor(Math.random() * 5) + 1
      })
    }, progressInterval)
    
    try {
      console.log('Sending images for detection:', selectedImages.length)
      
      if (selectedImages.length > 500 && processingMode === 'sequential') {
        setProcessingMode('sequential')
        console.log('Processing large batch sequentially...')
      }
      
      const response = await predictMultipleImages(selectedImages)
      console.log('Detection response:', response)
      
      const resultsArray = response.results || []
      
      // Calculate stats from results with the new structure
      const healthyCount = resultsArray.filter(r => 
        r.result === "apple detected" && 
        (r.disease === 'Healthy' || r.disease?.toLowerCase().includes('healthy'))
      ).length
      
      const diseasedCount = resultsArray.filter(r => 
        r.result === "apple detected" && 
        r.disease !== 'Healthy' && 
        !r.disease?.toLowerCase().includes('healthy')
      ).length
      
      const notAppleCount = resultsArray.filter(r => r.result === "Not an apple").length
      
      const highConfidenceCount = resultsArray.filter(r => (r.confidence || 0) > 0.8).length
      
      // Get unique diseases (excluding undefined and non-disease results)
      const diseases = [...new Set(
        resultsArray
          .map(r => r.disease)
          .filter(d => d && d !== 'Healthy' && !d?.toLowerCase().includes('healthy'))
      )]
      
      setBatchStats(prev => ({
        ...prev,
        healthyCount,
        diseasedCount,
        notAppleCount,
        highConfidenceCount,
        diseasesDetected: diseases,
        totalImages: resultsArray.length
      }))
      
      setResults(resultsArray)
      setUploadProgress(100)
      clearInterval(interval)
    } catch (err) {
      console.error('Detection error:', err)
      setError(err.message)
      clearInterval(interval)
    } finally {
      setTimeout(() => {
        setLoading(false)
      }, 500)
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const formatTime = (seconds) => {
    if (seconds < 60) return `${seconds} seconds`
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes} min ${remainingSeconds} sec`
  }

  const handleDownloadResults = () => {
    const headers = ['Image #', 'Filename', 'Result', 'Disease', 'Confidence', 'Status', 'Image Size']
    const csvContent = results.map((result, index) => {
      const status = result.result === "Not an apple" ? "Not an Apple" :
                     result.disease === 'Healthy' ? 'Healthy' : 'Diseased'
      return `${index + 1},${result.filename || `image_${index + 1}`},${result.result},${result.disease || 'N/A'},${Math.round((result.confidence || 0) * 100)}%,${status},${formatFileSize(selectedImages[index]?.size || 0)}`
    }).join('\n')
    
    const blob = new Blob([`${headers.join(',')}\n${csvContent}`], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `detection-results-${new Date().toISOString().slice(0,10)}.csv`
    a.click()
  }

  const handleImageClick = (index) => {
    setSelectedImageIndex(index)
    setShowImageViewer(true)
  }

  const handleCloseViewer = () => {
    setShowImageViewer(false)
    setSelectedImageIndex(null)
  }

  const handleNextImage = () => {
    if (selectedImageIndex !== null && selectedImageIndex < results.length - 1) {
      setSelectedImageIndex(selectedImageIndex + 1)
    }
  }

  const handlePrevImage = () => {
    if (selectedImageIndex !== null && selectedImageIndex > 0) {
      setSelectedImageIndex(selectedImageIndex - 1)
    }
  }

  // UPDATED: Filter and sort results with new structure
  const getFilteredAndSortedResults = () => {
    let filtered = [...results]
    
    // Apply filter
    if (filterDisease === 'healthy') {
      filtered = filtered.filter(r => 
        r.result === "apple detected" && 
        (r.disease === 'Healthy' || r.disease?.toLowerCase().includes('healthy'))
      )
    } else if (filterDisease === 'diseased') {
      filtered = filtered.filter(r => 
        r.result === "apple detected" && 
        r.disease !== 'Healthy' && 
        !r.disease?.toLowerCase().includes('healthy')
      )
    } else if (filterDisease === 'notApple') {
      filtered = filtered.filter(r => r.result === "Not an apple")
    } else if (filterDisease !== 'all') {
      filtered = filtered.filter(r => r.disease === filterDisease)
    }
    
    // Apply sort
    if (sortBy === 'confidence') {
      filtered.sort((a, b) => (b.confidence || 0) - (a.confidence || 0))
    } else if (sortBy === 'disease') {
      filtered.sort((a, b) => (a.disease || '').localeCompare(b.disease || ''))
    } else {
      // Keep original order
      filtered = filtered
    }
    
    return filtered
  }

  const filteredResults = getFilteredAndSortedResults()

  // UPDATED: Get disease color based on result type
  const getDiseaseColor = (result) => {
    if (result.result === "Not an apple") {
      return 'text-orange-600 bg-orange-100'
    }
    if (!result.disease || result.disease === 'Healthy' || result.disease?.toLowerCase().includes('healthy')) {
      return 'text-green-600 bg-green-100'
    }
    const colors = [
      'text-red-600 bg-red-100',
      'text-orange-600 bg-orange-100',
      'text-yellow-600 bg-yellow-100',
      'text-purple-600 bg-purple-100',
      'text-pink-600 bg-pink-100',
      'text-indigo-600 bg-indigo-100'
    ]
    return colors[Math.abs(result.disease.length) % colors.length]
  }

  // Get confidence color
  const getConfidenceColor = (confidence) => {
    const confidencePercent = confidence * 100
    if (confidencePercent >= 90) return 'text-green-600'
    if (confidencePercent >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }

  // Cleanup previews on unmount
  useEffect(() => {
    return () => {
      imagePreviews.forEach(preview => {
        if (preview) URL.revokeObjectURL(preview)
      })
    }
  }, [imagePreviews])

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {loading && <Loader />}
      
      {/* Image Viewer Modal */}
      {showImageViewer && selectedImageIndex !== null && results[selectedImageIndex] && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4">
          <div className="relative max-w-6xl w-full bg-white rounded-3xl overflow-hidden shadow-2xl">
            {/* Viewer header */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <FaApple className="h-6 w-6 text-white" />
                <div>
                  <h3 className="text-white font-semibold">
                    Image {selectedImageIndex + 1} of {results.length}
                  </h3>
                  <p className="text-blue-100 text-sm">
                    {results[selectedImageIndex].filename || `Apple Image ${selectedImageIndex + 1}`}
                  </p>
                </div>
              </div>
              <button
                onClick={handleCloseViewer}
                className="text-white/80 hover:text-white transition-colors"
              >
                <FaTimes className="h-6 w-6" />
              </button>
            </div>
            
            {/* Viewer content */}
            <div className="p-6">
              <div className="grid lg:grid-cols-2 gap-8">
                {/* Image display */}
                <div className="space-y-4">
                  <div className="relative rounded-2xl overflow-hidden bg-gray-100 shadow-xl">
                    <img
                      src={imagePreviews[selectedImageIndex] || results[selectedImageIndex].imageUrl}
                      alt={`Apple ${selectedImageIndex + 1}`}
                      className="w-full h-auto object-contain max-h-[500px]"
                    />
                    
                    {/* Navigation arrows */}
                    <button
                      onClick={handlePrevImage}
                      disabled={selectedImageIndex === 0}
                      className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-3 rounded-full hover:bg-black/70 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <FaArrowLeft className="h-5 w-5" />
                    </button>
                    <button
                      onClick={handleNextImage}
                      disabled={selectedImageIndex === results.length - 1}
                      className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/50 text-white p-3 rounded-full hover:bg-black/70 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
                    >
                      <FaArrowLeft className="h-5 w-5 rotate-180" />
                    </button>
                  </div>
                  
                  {/* Image info */}
                  <div className="bg-gray-50 rounded-xl p-4 grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs text-gray-500">File Size</p>
                      <p className="font-medium">{formatFileSize(selectedImages[selectedImageIndex]?.size || 0)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">File Type</p>
                      <p className="font-medium">{selectedImages[selectedImageIndex]?.type || 'image/jpeg'}</p>
                    </div>
                  </div>
                </div>
                
                {/* Detection results */}
                <div className="space-y-6">
                  <div className={`p-6 rounded-2xl ${
                    results[selectedImageIndex].result === "Not an apple" ? 'bg-orange-50' :
                    results[selectedImageIndex].disease === 'Healthy' ? 'bg-green-50' : 'bg-red-50'
                  }`}>
                    <h4 className="text-sm font-medium text-gray-600 mb-2">Detection Result</h4>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-3xl font-bold text-gray-800">
                        {results[selectedImageIndex].result === "Not an apple" 
                          ? "Not an Apple" 
                          : results[selectedImageIndex].disease || 'Unknown'}
                      </span>
                      <span className={`px-4 py-2 rounded-full font-semibold ${
                        results[selectedImageIndex].result === "Not an apple" 
                          ? 'bg-orange-200 text-orange-800'
                          : results[selectedImageIndex].disease === 'Healthy' 
                          ? 'bg-green-200 text-green-800' 
                          : 'bg-red-200 text-red-800'
                      }`}>
                        {results[selectedImageIndex].result === "Not an apple" 
                          ? 'Not an Apple'
                          : results[selectedImageIndex].disease === 'Healthy' 
                          ? 'Healthy' 
                          : 'Diseased'}
                      </span>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Confidence Score</span>
                          <span className={getConfidenceColor(results[selectedImageIndex].confidence)}>
                            {Math.round((results[selectedImageIndex].confidence || 0) * 100)}%
                          </span>
                        </div>
                        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${
                              (results[selectedImageIndex].confidence * 100) >= 90 
                                ? 'bg-green-500' 
                                : (results[selectedImageIndex].confidence * 100) >= 70 
                                ? 'bg-yellow-500' 
                                : 'bg-red-500'
                            }`}
                            style={{ width: `${(results[selectedImageIndex].confidence || 0) * 100}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Disease details */}
                  {results[selectedImageIndex].result === "apple detected" && results[selectedImageIndex].disease && (
                    <div className="bg-blue-50 rounded-2xl p-6">
                      <h4 className="font-semibold text-blue-800 mb-3 flex items-center">
                        <FaInfoCircle className="mr-2" />
                        {results[selectedImageIndex].disease === 'Healthy' ? 'Health Information' : 'Disease Details'}
                      </h4>
                      <p className="text-blue-700 text-sm">
                        {results[selectedImageIndex].disease === 'Apple_scab' && 'Apple scab is a fungal disease causing olive-green to black lesions on leaves and fruit.'}
                        {results[selectedImageIndex].disease === 'Cedar_apple_rust' && 'Cedar apple rust causes bright orange-yellow spots on leaves and can affect fruit quality.'}
                        {results[selectedImageIndex].disease === 'Black_rot' && 'Black rot causes brown lesions on fruit and leaves, leading to fruit rot and premature leaf drop.'}
                        {results[selectedImageIndex].disease === 'Healthy' && 'This apple appears healthy with no signs of disease.'}
                        {!['Apple_scab', 'Cedar_apple_rust', 'Black_rot', 'Healthy'].includes(results[selectedImageIndex].disease) && 
                          'This condition may affect fruit quality and tree health. Consult with a local agricultural expert for more information.'}
                      </p>
                    </div>
                  )}
                  
                  {/* Not an apple message */}
                  {results[selectedImageIndex].result === "Not an apple" && (
                    <div className="bg-orange-50 rounded-2xl p-6">
                      <h4 className="font-semibold text-orange-800 mb-3 flex items-center">
                        <FaExclamationTriangle className="mr-2" />
                        Not an Apple
                      </h4>
                      <p className="text-orange-700 text-sm">
                        The uploaded image does not contain an apple. Please upload an image of an apple for disease detection.
                      </p>
                    </div>
                  )}
                  
                  {/* Recommendations */}
                  {results[selectedImageIndex].result === "apple detected" && results[selectedImageIndex].disease && results[selectedImageIndex].disease !== 'Healthy' && (
                    <div className="bg-purple-50 rounded-2xl p-6">
                      <h4 className="font-semibold text-purple-800 mb-3 flex items-center">
                        <FaLeaf className="mr-2" />
                        Recommendations
                      </h4>
                      <p className="text-purple-700 text-sm">
                        Remove affected leaves and fruit to prevent spread. Consider applying appropriate fungicides and ensure good air circulation around the tree.
                      </p>
                    </div>
                  )}
                  
                  {/* Action buttons */}
                  <div className="flex space-x-3">
                    <button className="flex-1 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition-colors font-medium">
                      Download Report
                    </button>
                    <button className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-xl hover:bg-gray-200 transition-colors font-medium">
                      Share Result
                    </button>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Thumbnail strip */}
            <div className="border-t border-gray-200 p-4 bg-gray-50">
              <div className="flex space-x-2 overflow-x-auto pb-2">
                {results.map((result, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${
                      idx === selectedImageIndex 
                        ? 'border-blue-600 scale-110 shadow-lg' 
                        : 'border-transparent hover:border-gray-400'
                    }`}
                  >
                    <img
                      src={imagePreviews[idx] || result.imageUrl}
                      alt={`Thumb ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-blue-500 rounded-full blur-3xl opacity-10"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-indigo-500 rounded-full blur-3xl opacity-10"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-400 rounded-full blur-3xl opacity-5"></div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Back button */}
        <Link 
          to="/" 
          className="inline-flex items-center text-gray-600 hover:text-blue-600 transition-all duration-300 mb-8 group bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm hover:shadow-md"
        >
          <FaArrowLeft className="mr-2 h-4 w-4 group-hover:-translate-x-1 transition-transform" />
          Back to Home
        </Link>
        
        {/* Header */}
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-3xl shadow-xl mb-6">
            <FaLayerGroup className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-4">
            Large-Scale Batch
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent block mt-2">
              Detection System
            </span>
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Process up to 1000 images in a single batch with our high-performance AI model
          </p>
        </div>
        
        {/* Batch Settings Panel */}
        <div className="bg-white rounded-3xl shadow-2xl p-8 mb-8 border border-gray-100">
          <h3 className="text-xl font-semibold mb-6 flex items-center">
            <FaSlidersH className="mr-3 text-blue-600" />
            Batch Processing Configuration
          </h3>
          
          <div className="grid md:grid-cols-2 gap-8">
            {/* Batch Size Control */}
            <div className="space-y-4">
              <label className="block">
                <span className="text-sm font-medium text-gray-700">Maximum images per batch:</span>
                <div className="flex items-center space-x-4 mt-2">
                  <input
                    type="range"
                    min="1"
                    max="1000"
                    value={batchSize}
                    onChange={(e) => setBatchSize(Number(e.target.value))}
                    className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <span className="bg-blue-100 text-blue-700 px-4 py-2 rounded-lg font-bold min-w-[80px] text-center">
                    {batchSize}
                  </span>
                </div>
              </label>
              
              <div className="flex justify-between text-xs text-gray-500 px-1">
                <span>1</span>
                <span>250</span>
                <span>500</span>
                <span>750</span>
                <span>1000</span>
              </div>

              {/* Performance Warning */}
              {showPerformanceWarning && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start space-x-3">
                  <FaExclamationCircle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800">Large Batch Detected</p>
                    <p className="text-xs text-yellow-700 mt-1">
                      Processing {batchSize} images may take several minutes. Consider using smaller batches for faster results.
                    </p>
                  </div>
                </div>
              )}
            </div>

            
          </div>
        </div>
        
        {/* Main content */}
        <div className="max-w-6xl mx-auto">
          {/* Stats cards */}
          {selectedImages.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-transform duration-300">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-blue-100 rounded-xl">
                    <FaImages className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Images</p>
                    <p className="text-2xl font-bold text-gray-800">{batchStats.totalImages}</p>
                    <p className="text-xs text-gray-500">/ {batchSize} max</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-transform duration-300">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-green-100 rounded-xl">
                    <FaChartBar className="h-6 w-6 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Size</p>
                    <p className="text-2xl font-bold text-gray-800">{formatFileSize(batchStats.totalSize)}</p>
                    <p className="text-xs text-gray-500">Avg: {formatFileSize(batchStats.averageSize)}</p>
                  </div>
                </div>
              </div>
              
              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-transform duration-300">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-purple-100 rounded-xl">
                    <FaClock className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Est. Time</p>
                    <p className="text-2xl font-bold text-gray-800">{formatTime(batchStats.estimatedTime)}</p>
                    <p className="text-xs text-gray-500">{processingMode} mode</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 transform hover:scale-105 transition-transform duration-300">
                <div className="flex items-center space-x-4">
                  <div className="p-3 bg-orange-100 rounded-xl">
                    <FaTachometerAlt className="h-6 w-6 text-orange-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Preview Status</p>
                    <p className="text-2xl font-bold text-gray-800">
                      {Math.min(imagePreviews.filter(p => p).length, 50)} / {batchStats.totalImages}
                    </p>
                    <p className="text-xs text-gray-500">First 50 shown</p>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Upload area */}
          <div 
            className={`bg-white rounded-3xl shadow-2xl p-8 border-2 transition-all duration-300 ${
              dragActive 
                ? 'border-blue-500 bg-blue-50 scale-[1.02]' 
                : 'border-gray-100 hover:border-blue-300'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <div className="text-center mb-6">
              <div className="inline-flex p-4 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl text-white shadow-lg mb-4">
                <FaCloudUploadAlt className="h-8 w-8" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Upload Images for Large-Scale Processing</h2>
              <p className="text-gray-600">Drag and drop or click to select up to {batchSize} images</p>
            </div>
            
            <UploadBox 
              onFilesSelected={handleFilesSelected} 
              multiple={true} 
              maxFiles={batchSize}
            />
            
            {/* Selected images */}
            {selectedImages.length > 0 && (
              <div className="mt-8">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-3">
                    <div className="p-2 bg-green-100 rounded-lg">
                      <FaCheckDouble className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold text-gray-800">
                        Selected Images
                      </h3>
                      <p className="text-sm text-gray-600">
                        {selectedImages.length} file{selectedImages.length > 1 ? 's' : ''} ready for analysis
                      </p>
                    </div>
                  </div>
                  
                  <button
                    onClick={handleRemoveAll}
                    className="group flex items-center space-x-2 px-4 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all duration-300"
                  >
                    <FaTrashAlt className="h-4 w-4 group-hover:scale-110 transition-transform" />
                    <span>Remove All</span>
                  </button>
                </div>
                
                <ImagePreview 
                  images={imagePreviews.filter(p => p)} // Only show previews that exist
                  onRemove={handleRemoveImage}
                  className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
                />
                
                {selectedImages.length > 50 && (
                  <p className="text-sm text-gray-500 mt-2 text-center">
                    Showing first 50 previews. All {selectedImages.length} images will be processed.
                  </p>
                )}
                
                {/* Upload progress */}
                {uploadProgress > 0 && uploadProgress < 100 && (
                  <div className="mt-6 bg-gray-50 rounded-xl p-4">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium text-gray-700">
                        Processing large batch...
                      </span>
                      <span className="text-sm font-bold text-blue-600">
                        {uploadProgress}%
                      </span>
                    </div>
                    <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-300 relative"
                        style={{ width: `${uploadProgress}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-2">
                      Processing {selectedImages.length} images - Estimated time: {formatTime(batchStats.estimatedTime)}
                    </p>
                  </div>
                )}
                
                {/* Detect button */}
                <button
                  onClick={handleDetect}
                  disabled={loading || selectedImages.length === 0}
                  className="mt-8 w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-6 px-6 rounded-2xl font-semibold text-lg hover:shadow-xl hover:shadow-blue-600/30 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 group"
                >
                  {loading ? (
                    <>
                      <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Processing {selectedImages.length} Images...</span>
                    </>
                  ) : (
                    <>
                      <FaEye className="h-5 w-5 group-hover:scale-110 transition-transform" />
                      <span>Analyze {selectedImages.length} Image{selectedImages.length > 1 ? 's' : ''}</span>
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
          
          {/* Error message */}
          {error && (
            <div className="mt-8 bg-gradient-to-r from-red-50 to-orange-50 border-l-4 border-red-500 rounded-2xl p-6 shadow-lg animate-shake">
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-red-100 rounded-xl">
                  <FaExclamationTriangle className="h-6 w-6 text-red-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-red-800 text-lg mb-1">Batch Processing Failed</h3>
                  <p className="text-red-600 mb-4">{error}</p>
                  <div className="flex space-x-3">
                    <button 
                      onClick={handleDetect}
                      className="px-6 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors font-medium"
                    >
                      Try Again
                    </button>
                    <button 
                      onClick={handleRemoveAll}
                      className="px-6 py-2 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-colors font-medium"
                    >
                      Clear All
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Results */}
          {results.length > 0 && (
            <div className="mt-12">
              {/* Results header with stats and controls */}
              <div className="bg-white rounded-2xl shadow-xl p-6 mb-8">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-green-100 rounded-xl">
                      <FaCheckCircle className="h-8 w-8 text-green-600" />
                    </div>
                    <div>
                      <h2 className="text-3xl font-bold text-gray-800">
                        Detection Results
                      </h2>
                      <p className="text-gray-600">
                        Successfully analyzed {results.length} image{results.length > 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-3">
                    {/* View mode toggle */}
                    <button
                      onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                      className="flex items-center space-x-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-colors"
                    >
                      {viewMode === 'grid' ? <FaList className="h-4 w-4" /> : <FaThLarge className="h-4 w-4" />}
                      <span>{viewMode === 'grid' ? 'List View' : 'Grid View'}</span>
                    </button>
                    
                    <button
                      onClick={handleDownloadResults}
                      className="flex items-center space-x-2 px-4 py-2 bg-green-100 text-green-600 rounded-xl hover:bg-green-200 transition-colors"
                    >
                      <FaDownload className="h-4 w-4" />
                      <span>Download CSV</span>
                    </button>
                    <button
                      onClick={handleRemoveAll}
                      className="flex items-center space-x-2 px-4 py-2 bg-blue-100 text-blue-600 rounded-xl hover:bg-blue-200 transition-colors"
                    >
                      <FaShare className="h-4 w-4" />
                      <span>New Batch</span>
                    </button>
                  </div>
                </div>
                
                {/* UPDATED: Stats summary with Not Apple count */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 pt-4 border-t border-gray-200">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">{batchStats.healthyCount}</p>
                    <p className="text-xs text-gray-600">Healthy Apples</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-red-600">{batchStats.diseasedCount}</p>
                    <p className="text-xs text-gray-600">Diseased Apples</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-orange-600">{batchStats.notAppleCount || 0}</p>
                    <p className="text-xs text-gray-600">Not Apples</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">{batchStats.highConfidenceCount}</p>
                    <p className="text-xs text-gray-600">High Confidence</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">{batchStats.diseasesDetected.length}</p>
                    <p className="text-xs text-gray-600">Disease Types</p>
                  </div>
                </div>
                
                {/* UPDATED: Filters and sorting */}
                <div className="flex flex-wrap gap-4 mt-6 pt-4 border-t border-gray-200">
                  <div className="flex items-center space-x-2">
                    <FaFilter className="text-gray-400" />
                    <select
                      value={filterDisease}
                      onChange={(e) => setFilterDisease(e.target.value)}
                      className="p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="all">All Images</option>
                      <option value="healthy">Healthy Apples</option>
                      <option value="diseased">Diseased Apples</option>
                      <option value="notApple">Not Apples</option>
                      {batchStats.diseasesDetected.map(disease => (
                        <option key={disease} value={disease}>{disease}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <FaSortAmountDown className="text-gray-400" />
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="p-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="index">Original Order</option>
                      <option value="confidence">Confidence (High to Low)</option>
                      <option value="disease">Disease Type</option>
                    </select>
                  </div>
                  
                  <div className="flex-1 text-right text-sm text-gray-500">
                    Showing {filteredResults.length} of {results.length} images
                  </div>
                </div>
              </div>
              
              {/* Image grid/list */}
              {viewMode === 'grid' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {filteredResults.map((result, idx) => {
                    const originalIndex = results.findIndex(r => r === result)
                    const confidencePercent = Math.round((result.confidence || 0) * 100)
                    return (
                      <div 
                        key={originalIndex} 
                        className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 cursor-pointer"
                        onClick={() => handleImageClick(originalIndex)}
                      >
                        <div className="relative h-48 bg-gray-100">
                          <img
                            src={imagePreviews[originalIndex] || result.imageUrl}
                            alt={`Apple ${originalIndex + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-2 right-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getDiseaseColor(result)}`}>
                              #{originalIndex + 1}
                            </span>
                          </div>
                        </div>
                        
                        <div className="p-4">
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="font-semibold text-gray-800 truncate">
                              {result.filename || `Image ${originalIndex + 1}`}
                            </h3>
                            <FaApple className="text-gray-400" />
                          </div>
                          
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <span className={`text-sm font-medium px-2 py-1 rounded-full ${getDiseaseColor(result)}`}>
                                {result.result === "Not an apple" ? "Not an Apple" : (result.disease || 'Unknown')}
                              </span>
                              <span className={`text-sm font-bold ${getConfidenceColor(result.confidence)}`}>
                                {confidencePercent}%
                              </span>
                            </div>
                            
                            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className={`h-full ${
                                  confidencePercent >= 90 
                                    ? 'bg-green-500' 
                                    : confidencePercent >= 70 
                                    ? 'bg-yellow-500' 
                                    : 'bg-red-500'
                                }`}
                                style={{ width: `${confidencePercent}%` }}
                              />
                            </div>
                            
                            <div className="flex items-center justify-between text-xs text-gray-500 pt-2">
                              <span className="flex items-center">
                                <FaHeartbeat className="mr-1" />
                                {result.result === "Not an apple" ? 'Not an Apple' :
                                 result.disease === 'Healthy' ? 'Healthy' : 'Diseased'}
                              </span>
                              <span>{formatFileSize(selectedImages[originalIndex]?.size || 0)}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              ) : (
                /* List View */
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">#</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Image</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Filename</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Result</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Disease</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Confidence</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Size</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredResults.map((result, idx) => {
                        const originalIndex = results.findIndex(r => r === result)
                        const confidencePercent = Math.round((result.confidence || 0) * 100)
                        return (
                          <tr 
                            key={originalIndex} 
                            className="hover:bg-gray-50 cursor-pointer transition-colors"
                            onClick={() => handleImageClick(originalIndex)}
                          >
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {originalIndex + 1}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="h-10 w-10 rounded-lg overflow-hidden bg-gray-100">
                                <img
                                  src={imagePreviews[originalIndex] || result.imageUrl}
                                  alt=""
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                              {result.filename || `Image_${originalIndex + 1}.jpg`}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                result.result === "Not an apple" 
                                  ? 'bg-orange-100 text-orange-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}>
                                {result.result}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getDiseaseColor(result)}`}>
                                {result.disease || 'N/A'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center space-x-2">
                                <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full ${
                                      confidencePercent >= 90 
                                        ? 'bg-green-500' 
                                        : confidencePercent >= 70 
                                        ? 'bg-yellow-500' 
                                        : 'bg-red-500'
                                    }`}
                                    style={{ width: `${confidencePercent}%` }}
                                  />
                                </div>
                                <span className={`text-sm font-medium ${getConfidenceColor(result.confidence)}`}>
                                  {confidencePercent}%
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                result.result === "Not an apple" 
                                  ? 'bg-orange-100 text-orange-700'
                                  : result.disease === 'Healthy' 
                                  ? 'bg-green-100 text-green-700' 
                                  : 'bg-red-100 text-red-700'
                              }`}>
                                {result.result === "Not an apple" ? 'Not an Apple' :
                                 result.disease === 'Healthy' ? 'Healthy' : 'Diseased'}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                              {formatFileSize(selectedImages[originalIndex]?.size || 0)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                              <button className="text-blue-600 hover:text-blue-800 font-medium">
                                View
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
              
              {/* UPDATED: Summary card */}
              <div className="mt-8 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-3xl p-8 text-white shadow-2xl">
                <div className="flex flex-col lg:flex-row lg:items-center gap-8">
                  {/* Left section - Main stats */}
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold mb-4 flex items-center">
                      <FaChartBar className="mr-3 h-6 w-6" />
                      Batch Processing Summary
                    </h3>
                    <p className="text-blue-100 mb-6">
                      Successfully processed {results.length} images in {formatTime(batchStats.estimatedTime)}
                    </p>
                    
                    <div className="grid grid-cols-2 gap-6">
                      <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
                        <p className="text-blue-200 text-sm mb-1">Total Images</p>
                        <p className="text-3xl font-bold">{results.length}</p>
                      </div>
                      <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm">
                        <p className="text-blue-200 text-sm mb-1">High Confidence</p>
                        <p className="text-3xl font-bold">{batchStats.highConfidenceCount}</p>
                        <p className="text-xs text-blue-200">{Math.round((batchStats.highConfidenceCount / results.length) * 100)}% of total</p>
                      </div>
                    </div>
                  </div>
                  
                  {/* Center section - Circular Progress */}
                  <div className="flex-shrink-0">
                    <div className="relative w-48 h-48">
                      {/* Background circle */}
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        {/* Background */}
                        <circle
                          cx="50"
                          cy="50"
                          r="40"
                          fill="none"
                          stroke="rgba(255,255,255,0.2)"
                          strokeWidth="12"
                        />
                        
                        {/* Not Apple segment */}
                        {batchStats.notAppleCount > 0 && (
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="#FBBF24"
                            strokeWidth="12"
                            strokeDasharray={`${2 * Math.PI * 40}`}
                            strokeDashoffset={`${2 * Math.PI * 40 * (1 - (batchStats.notAppleCount + batchStats.diseasedCount) / results.length)}`}
                            strokeLinecap="round"
                            className="transition-all duration-1000 ease-out"
                          />
                        )}
                        
                        {/* Diseased segment */}
                        {batchStats.diseasedCount > 0 && (
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="#FCA5A5"
                            strokeWidth="12"
                            strokeDasharray={`${2 * Math.PI * 40}`}
                            strokeDashoffset={`${2 * Math.PI * 40 * (1 - batchStats.diseasedCount / results.length)}`}
                            strokeLinecap="round"
                            className="transition-all duration-1000 ease-out"
                          />
                        )}
                        
                        {/* Healthy segment */}
                        {batchStats.healthyCount > 0 && (
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="#86EFAC"
                            strokeWidth="12"
                            strokeDasharray={`${2 * Math.PI * 40}`}
                            strokeDashoffset={`${2 * Math.PI * 40 * (1 - batchStats.healthyCount / results.length)}`}
                            strokeLinecap="round"
                            className="transition-all duration-1000 ease-out"
                          />
                        )}
                      </svg>
                      
                      {/* Center content */}
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                        <span className="text-4xl font-bold">
                          {Math.round((batchStats.healthyCount / results.length) * 100)}%
                        </span>
                        <span className="text-xs text-blue-100">Healthy</span>
                      </div>
                    </div>
                  </div>
                  
                  {/* Right section - Legend and disease breakdown */}
                  <div className="flex-1">
                    {/* Legend */}
                    <div className="flex gap-6 mb-6 flex-wrap">
                      <div className="flex items-center">
                        <div className="w-4 h-4 bg-green-300 rounded-full mr-2"></div>
                        <span className="text-sm">Healthy ({batchStats.healthyCount})</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-4 h-4 bg-red-300 rounded-full mr-2"></div>
                        <span className="text-sm">Diseased ({batchStats.diseasedCount})</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-4 h-4 bg-yellow-300 rounded-full mr-2"></div>
                        <span className="text-sm">Not Apple ({batchStats.notAppleCount})</span>
                      </div>
                    </div>
                    
                    {/* Disease distribution */}
                    {batchStats.diseasesDetected.length > 0 && (
                      <div>
                        <p className="text-sm font-medium text-blue-100 mb-3">Disease Breakdown:</p>
                        <div className="space-y-3">
                          {batchStats.diseasesDetected.map((disease, idx) => {
                            // Calculate count for each disease
                            const diseaseCount = results.filter(r => r.disease === disease).length;
                            const percentage = Math.round((diseaseCount / results.length) * 100);
                            
                            // Get color based on disease type
                            const getDiseaseColor = (disease) => {
                              if (disease.toLowerCase().includes('scab')) return 'bg-yellow-400';
                              if (disease.toLowerCase().includes('rot')) return 'bg-orange-400';
                              if (disease.toLowerCase().includes('mildew')) return 'bg-purple-400';
                              return 'bg-red-400';
                            };
                            
                            return (
                              <div key={disease} className="space-y-1">
                                <div className="flex justify-between text-sm">
                                  <span className="flex items-center">
                                    <div className={`w-3 h-3 rounded-full ${getDiseaseColor(disease)} mr-2`}></div>
                                    {disease}
                                  </span>
                                  <span className="font-medium">{diseaseCount} ({percentage}%)</span>
                                </div>
                                <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                                  <div 
                                    className={`h-full ${getDiseaseColor(disease)} transition-all duration-1000 ease-out`}
                                    style={{ width: `${percentage}%` }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Additional metrics */}
                <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-white/20">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-300">{batchStats.healthyCount}</div>
                    <div className="text-xs text-blue-100 mt-1">Healthy</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-red-300">{batchStats.diseasedCount}</div>
                    <div className="text-xs text-blue-100 mt-1">Diseased</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-yellow-300">{batchStats.diseasesDetected.length}</div>
                    <div className="text-xs text-blue-100 mt-1">Disease Types</div>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          {/* Info tip */}
          {selectedImages.length === 0 && !results.length && (
            <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-6">
              <div className="flex items-start space-x-4">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FaInfoCircle className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-blue-800 font-medium mb-2">Large-Scale Batch Processing Guidelines:</p>
                  <ul className="text-sm text-blue-700 space-y-1">
                    <li>• Supported formats: JPEG, PNG, WebP (max 10MB per image)</li>
                    <li>• First 50 images will show previews to optimize performance</li>
                    <li>• Choose sequential mode for very large batches to prevent memory issues</li>
                    <li>• Results can be downloaded as CSV for further analysis</li>
                    <li>• Click on any image to view detailed analysis in full-screen mode</li>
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

export default MultipleDetection