import React from 'react'
import { FaApple, FaExclamationTriangle, FaCheckCircle } from 'react-icons/fa'

const ResultCard = ({ result, detailed = false }) => {
  // Handle the new response structure
  const isApple = result.isApple === true
  const displayMessage = result.displayMessage || result.result || 'Unknown'
  const confidence = result.displayConfidence || result.confidence || 0
  const confidencePercent = Math.round(confidence * 100)
  
  // Determine if it's an apple or not
  const isNotApple = result.result === "Not an apple" || displayMessage === "Not an apple"
  
  // Get appropriate colors and icons
  const getCardStyles = () => {
    if (isNotApple) {
      return {
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        icon: <FaExclamationTriangle className="h-8 w-8 text-orange-600" />,
        title: 'Not an Apple',
        titleColor: 'text-orange-800'
      }
    }
    
    if (isApple && result.disease) {
      // Check if disease indicates healthy
      const isHealthy = result.disease === 'Healthy' || 
                       result.disease?.toLowerCase().includes('healthy')
      
      if (isHealthy) {
        return {
          bg: 'bg-green-50',
          border: 'border-green-200',
          icon: <FaCheckCircle className="h-8 w-8 text-green-600" />,
          title: 'Healthy Apple',
          titleColor: 'text-green-800'
        }
      } else {
        return {
          bg: 'bg-red-50',
          border: 'border-red-200',
          icon: <FaApple className="h-8 w-8 text-red-600" />,
          title: 'Disease Detected',
          titleColor: 'text-red-800'
        }
      }
    }
    
    // Default/fallback
    return {
      bg: 'bg-gray-50',
      border: 'border-gray-200',
      icon: <FaApple className="h-8 w-8 text-gray-600" />,
      title: 'Analysis Result',
      titleColor: 'text-gray-800'
    }
  }
  
  const styles = getCardStyles()
  
  // Get confidence color
  const getConfidenceColor = () => {
    if (confidencePercent >= 90) return 'text-green-600'
    if (confidencePercent >= 70) return 'text-yellow-600'
    return 'text-red-600'
  }
  
  if (detailed) {
    return (
      <div className={`${styles.bg} border-2 ${styles.border} rounded-2xl p-6 shadow-xl`}>
        <div className="flex items-start space-x-4 mb-6">
          <div className="p-3 bg-white rounded-xl shadow-md">
            {styles.icon}
          </div>
          <div>
            <h3 className={`text-2xl font-bold ${styles.titleColor}`}>
              {styles.title}
            </h3>
            <p className="text-gray-600 mt-1">
              {isNotApple ? 'The uploaded image does not contain an apple' : 'Analysis complete'}
            </p>
          </div>
        </div>
        
        <div className="space-y-4">
          {/* Result message */}
          <div className="bg-white rounded-xl p-4">
            <p className="text-sm text-gray-500 mb-1">Detection Result</p>
            <p className="text-xl font-semibold text-gray-800">
              {displayMessage}
            </p>
          </div>
          
          {/* Confidence score */}
          <div className="bg-white rounded-xl p-4">
            <div className="flex justify-between items-center mb-2">
              <p className="text-sm text-gray-500">Confidence Score</p>
              <p className={`text-lg font-bold ${getConfidenceColor()}`}>
                {confidencePercent}%
              </p>
            </div>
            <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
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
          </div>
          
          {/* Additional info for diseased apples */}
          {isApple && result.disease && result.disease !== 'Healthy' && (
            <div className="bg-blue-50 rounded-xl p-4">
              <p className="text-sm text-blue-800 font-medium mb-2">Disease Information</p>
              <p className="text-sm text-blue-700">
                {result.disease === 'Apple_scab' && 'Apple scab is a fungal disease causing olive-green to black lesions on leaves and fruit.'}
                {result.disease === 'Cedar_apple_rust' && 'Cedar apple rust causes bright orange-yellow spots on leaves and can affect fruit quality.'}
                {result.disease === 'Black_rot' && 'Black rot causes brown lesions on fruit and leaves, leading to fruit rot and premature leaf drop.'}
                {!['Apple_scab', 'Cedar_apple_rust', 'Black_rot'].includes(result.disease) && 
                  'This disease may affect fruit quality and tree health. Consult with a local agricultural expert for treatment options.'}
              </p>
            </div>
          )}
        </div>
      </div>
    )
  }
  
  // Simple version (for cards in multiple detection view)
  return (
    <div className={`${styles.bg} border ${styles.border} rounded-xl p-4`}>
      <div className="flex items-center justify-between mb-2">
        <span className={`text-sm font-medium ${styles.titleColor}`}>
          {styles.title}
        </span>
        {styles.icon}
      </div>
      <p className="text-lg font-semibold text-gray-800 mb-2">
        {displayMessage}
      </p>
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-500">Confidence:</span>
        <span className={`text-sm font-bold ${getConfidenceColor()}`}>
          {confidencePercent}%
        </span>
      </div>
    </div>
  )
}

export default ResultCard