import axios from 'axios'

const BASE_URL = 'https://undelivered-pilgrimatical-kalel.ngrok-free.dev'

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'multipart/form-data',
    'ngrok-skip-browser-warning': 'true',
    'Accept': 'application/json',
  },
  timeout: 30000,
  withCredentials: false,
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method.toUpperCase()} request to: ${config.url}`)
    console.log('Request data:', config.data)
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log('Response received:', response.status, response.data)
    return response
  },
  (error) => {
    console.error('API Error Details:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
      headers: error.response?.headers
    })
    
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. Please try again.')
    }
    
    if (!error.response) {
      throw new Error('Network error. Please check your connection.')
    }
    
    // Handle specific HTTP status codes
    if (error.response.status === 422) {
      throw new Error('Validation error: Please check your input.')
    }
    
    if (error.response.status === 500) {
      throw new Error('Server error. Please try again later.')
    }
    
    throw new Error(error.response?.data?.detail || error.message || 'An error occurred')
  }
)

export const predictSingleImage = async (imageFile) => {
  try {
    const formData = new FormData()
    formData.append('file', imageFile)
    
    // Log FormData contents (for debugging)
    for (let pair of formData.entries()) {
      console.log('FormData:', pair[0], pair[1])
    }
    
    const response = await api.post('/predict', formData, {
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          console.log(`Upload progress: ${percentCompleted}%`)
        }
      }
    })
    
    // Handle the new response structure
    const data = response.data
    
    // If result is "Not an apple", format it consistently
    if (data.result === "Not an apple") {
      return {
        isApple: false,
        result: data.result,
        confidence: data.confidence,
        displayMessage: "Not an apple",
        displayConfidence: data.confidence
      }
    }
    
    // If result is "apple detected" with disease info
    if (data.result === "apple detected") {
      return {
        isApple: true,
        result: data.result,
        disease: data.disease,
        confidence: data.confidence,
        displayMessage: data.disease,
        displayConfidence: data.confidence
      }
    }
    
    // Fallback for unexpected format
    return data
    
  } catch (error) {
    console.error('Single Image API Error:', error)
    throw error
  }
}

export const predictMultipleImages = async (imageFiles) => {
  try {
    const formData = new FormData()
    
    // Use 'files' to match backend parameter name
    imageFiles.forEach((file, index) => {
      console.log(`Appending file ${index}:`, file.name, file.type, file.size)
      formData.append('files', file)
    })
    
    // Log FormData contents
    console.log('FormData entries:')
    for (let pair of formData.entries()) {
      console.log('  -', pair[0], pair[1] instanceof File ? pair[1].name : pair[1])
    }
    
    const response = await api.post('/predict-multiple', formData, {
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total) {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          console.log(`Batch upload progress: ${percentCompleted}%`)
        }
      }
    })
    
    console.log('Multiple images response:', response.data)
    
    // Handle the new response structure for multiple images
    if (response.data && response.data.results) {
      // Transform each result in the array to a consistent format
      const transformedResults = response.data.results.map(item => ({
        filename: item.filename,
        result: item.result,
        confidence: item.confidence,
        disease: item.disease,
        // Add derived fields for easier display
        displayMessage: item.result === "Not an apple" ? "Not an apple" : item.disease,
        displayConfidence: item.confidence,
        isApple: item.result === "apple detected"
      }))
      
      return { results: transformedResults }
    }
    
    // If response format is different, return as is
    console.warn('Unexpected response format:', response.data)
    return { results: response.data || [] }
    
  } catch (error) {
    console.error('Multiple Images API Error:', error)
    throw error
  }
}

// Health check function
export const checkApiHealth = async () => {
  try {
    const response = await api.get('/health')
    return response.data
  } catch (error) {
    console.error('Health check failed:', error)
    throw new Error('API is not available')
  }
}

// Test function to verify API connection
export const testApiConnection = async () => {
  try {
    const response = await api.get('/')
    console.log('Root endpoint response:', response.data)
    return true
  } catch (error) {
    console.error('API connection test failed:', error)
    return false
  }
}

export default api