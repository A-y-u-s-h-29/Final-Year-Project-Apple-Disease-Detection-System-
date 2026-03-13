import React from 'react'
import { FaApple, FaLeaf, FaSpinner } from 'react-icons/fa'

const Loader = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-gradient-to-br from-green-900/30 to-emerald-900/30 backdrop-blur-md"></div>
      
      {/* Loader Card */}
      <div className="relative bg-white/95 backdrop-blur rounded-2xl p-10 shadow-2xl max-w-sm w-full mx-4">
        <div className="flex flex-col items-center">
          {/* Animated apple with leaves */}
          <div className="relative mb-8">
            <div className="absolute -inset-4 bg-green-500 rounded-full blur-3xl opacity-30 animate-pulse"></div>
            
            {/* Apple */}
            <div className="relative animate-bounce-slow">
              <FaApple className="h-24 w-24 text-green-600" />
              
              {/* Leaves */}
              <FaLeaf className="absolute -top-4 -right-2 h-8 w-8 text-green-500 rotate-45 animate-pulse" />
              <FaLeaf className="absolute -top-2 -left-2 h-6 w-6 text-emerald-500 -rotate-45 animate-pulse" />
            </div>
          </div>

          {/* Progress bar */}
          <div className="w-full mb-6">
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-green-500 to-emerald-600 rounded-full animate-progress"></div>
            </div>
          </div>

          {/* Text */}
          <h3 className="text-2xl font-bold text-gray-800 mb-2">
            Analyzing Image
          </h3>
          <p className="text-gray-600 text-center mb-6">
            Our AI is processing your image...
          </p>

          {/* Dots animation */}
          <div className="flex space-x-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-3 h-3 bg-green-500 rounded-full animate-bounce"
                style={{ animationDelay: `${i * 0.15}s` }}
              />
            ))}
          </div>

          {/* Processing step */}
          <div className="mt-8 w-full space-y-3">
            {['Loading model', 'Processing image', 'Analyzing disease'].map((step, index) => (
              <div key={step} className="flex items-center space-x-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                  index < 2 ? 'bg-green-100' : 'bg-green-500'
                }`}>
                  {index < 2 ? (
                    <FaSpinner className={`h-3 w-3 text-green-600 ${
                      index === 1 ? 'animate-spin' : ''
                    }`} />
                  ) : (
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  )}
                </div>
                <span className={`text-sm ${
                  index < 2 ? 'text-green-600' : 'text-gray-600'
                }`}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Loader