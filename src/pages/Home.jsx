import React from 'react'
import { Link } from 'react-router-dom'
import { 
  FaArrowRight, 
  FaApple, 
  FaImage, 
  FaImages, 
  FaChartLine, 
  FaShieldAlt, 
  FaRocket,
  FaCheckCircle,
  FaStar,
  FaLeaf,
  FaArrowDown
} from 'react-icons/fa'

const Home = () => {
  const features = [
    {
      icon: FaImage,
      title: 'Single Detection',
      description: 'Upload one image for detailed analysis with bounding boxes and confidence scores',
      path: '/single',
      color: 'from-green-400 to-emerald-600',
      gradient: 'from-green-500 to-emerald-700',
      lightGradient: 'from-green-50 to-emerald-50',
      stats: '98% accuracy',
      badgeColor: 'green'
    },
    {
      icon: FaImages,
      title: 'Batch Processing',
      description: 'Process multiple images simultaneously for efficient large-scale analysis',
      path: '/multiple',
      color: 'from-blue-400 to-indigo-600',
      gradient: 'from-blue-500 to-indigo-700',
      lightGradient: 'from-blue-50 to-indigo-50',
      stats: 'Up to 10 images',
      badgeColor: 'blue'
    }
  ]

  const benefits = [
    {
      icon: FaRocket,
      title: 'Lightning Fast',
      description: 'Get results in seconds with our optimized YOLOv8 model',
      color: 'purple'
    },
    {
      icon: FaChartLine,
      title: 'Industry Leading Accuracy',
      description: '98% accuracy rate in detecting common apple diseases',
      color: 'green'
    },
    {
      icon: FaShieldAlt,
      title: 'Enterprise Grade',
      description: 'Consistent and trustworthy disease identification',
      color: 'blue'
    }
  ]

  const stats = [
    { value: '98%', label: 'Accuracy Rate', icon: FaStar },
    { value: '10+', label: 'Diseases Detected', icon: FaCheckCircle },
    { value: 'Real-time', label: 'Processing Speed', icon: FaRocket }
  ]

  const getBadgeStyles = (color) => {
    const styles = {
      green: 'bg-green-100 text-green-700 border-green-200',
      blue: 'bg-blue-100 text-blue-700 border-blue-200',
      purple: 'bg-purple-100 text-purple-700 border-purple-200'
    }
    return styles[color] || styles.green
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section - Redesigned with better visual hierarchy */}
      <section className="relative overflow-hidden bg-gradient-to-br from-green-600 via-green-500 to-emerald-600 pt-24 pb-32">
        {/* Animated background elements */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-emerald-300/20 rounded-full blur-3xl animate-pulse delay-1000"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-white/5 rounded-full blur-3xl"></div>
        </div>
        
        {/* Floating apple icons decoration */}
        <div className="absolute inset-0 overflow-hidden opacity-10">
          {[...Array(20)].map((_, i) => (
            <FaApple 
              key={i}
              className="absolute text-white"
              style={{
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                transform: `rotate(${Math.random() * 360}deg)`,
                fontSize: `${Math.random() * 3 + 1}rem`,
                animation: `float ${Math.random() * 5 + 5}s linear infinite`
              }}
            />
          ))}
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            {/* Animated badge */}
            <div className="inline-flex items-center bg-white/20 backdrop-blur-sm rounded-full px-4 py-2 mb-8 border border-white/30">
              <FaLeaf className="text-white mr-2 animate-pulse" />
              <span className="text-white/90 font-medium">Apple Disease Detection</span>
            </div>

            {/* Main heading with enhanced typography */}
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
              Protect Your Apple
              <span className="block text-green-200">Harvest with AI</span>
            </h1>
            
            <p className="text-xl text-white/90 max-w-3xl mx-auto mb-12 leading-relaxed">
              Harness the power of YOLOv8 AI to instantly detect and diagnose diseases in apple fruits. 
              Get accurate results with confidence scores in seconds.
            </p>

            {/* Enhanced CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link
                to="/single"
                className="group relative bg-white text-green-600 px-8 py-4 rounded-2xl font-semibold text-lg hover:shadow-2xl hover:shadow-green-900/30 transition-all duration-300 flex items-center justify-center space-x-2 overflow-hidden"
              >
                <span className="relative z-10">Try Single Detection</span>
                <FaArrowRight className="relative z-10 group-hover:translate-x-2 transition-transform" />
                <div className="absolute inset-0 bg-gradient-to-r from-green-50 to-emerald-50 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              </Link>
              <Link
                to="/multiple"
                className="group backdrop-blur-sm bg-white/10 text-white px-8 py-4 rounded-2xl font-semibold text-lg border-2 border-white/30 hover:bg-white/20 transition-all duration-300 flex items-center justify-center space-x-2"
              >
                <span>Batch Processing</span>
                <FaImages className="group-hover:rotate-12 transition-transform" />
              </Link>
            </div>

            {/* Scroll indicator */}
            <div className="absolute bottom-8 left-50 transform -translate-x-1/2 animate-bounce hidden md:block">
              <FaArrowDown className="text-white/60 h-6 w-6" />
            </div>
          </div>
        </div>

        {/* Curved bottom edge */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" className="fill-current text-white">
            <path d="M0,32L48,37.3C96,43,192,53,288,58.7C384,64,480,64,576,58.7C672,53,768,43,864,42.7C960,43,1056,53,1152,58.7C1248,64,1344,64,1392,64L1440,64L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"></path>
          </svg>
        </div>
      </section>

      {/* Stats Section - New addition */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon
              return (
                <div key={index} className="text-center group">
                  <div className="inline-flex p-4 bg-green-50 rounded-2xl text-green-600 mb-4 group-hover:scale-110 group-hover:bg-green-100 transition-all duration-300">
                    <Icon className="h-8 w-8" />
                  </div>
                  <div className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                    {stat.value}
                  </div>
                  <div className="text-gray-600">
                    {stat.label}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Features Section - Enhanced with better cards */}
      <section className="py-20 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">Choose Your Method</span>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mt-2 mb-4">
              Flexible Detection Options
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Select the option that best fits your workflow and get started in seconds
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 lg:gap-12 max-w-5xl mx-auto">
            {features.map((feature, index) => {
              const Icon = feature.icon
              
              return (
                <Link
                  key={index}
                  to={feature.path}
                  className="group relative bg-white rounded-3xl shadow-2xl hover:shadow-3xl transition-all duration-500 overflow-hidden transform hover:-translate-y-2"
                >
                  {/* Gradient overlay on hover */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-500`} />
                  
                  {/* Top accent bar */}
                  <div className={`h-2 bg-gradient-to-r ${feature.color}`}></div>
                  
                  <div className="p-8 lg:p-10">
                    <div className="flex items-start justify-between mb-8">
                      <div className={`p-5 rounded-2xl bg-gradient-to-br ${feature.color} text-white shadow-xl transform group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                        <Icon className="h-8 w-8" />
                      </div>
                      
                      <span className={`px-4 py-2 rounded-full text-sm font-semibold border ${getBadgeStyles(feature.badgeColor)}`}>
                        {feature.stats}
                      </span>
                    </div>
                    
                    <h3 className="text-3xl font-bold text-gray-800 mb-4 group-hover:text-green-600 transition-colors">
                      {feature.title}
                    </h3>
                    
                    <p className="text-gray-600 mb-8 text-lg leading-relaxed">
                      {feature.description}
                    </p>
                    
                    <div className="flex items-center text-green-600 font-semibold text-lg group-hover:text-green-700">
                      <span>Start detection</span>
                      <div className="ml-3 w-10 h-10 bg-green-100 rounded-full flex items-center justify-center group-hover:bg-green-600 group-hover:text-white transition-all duration-300">
                        <FaArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>

                    {/* Decorative elements */}
                    <div className="absolute bottom-0 right-0 w-32 h-32 bg-gradient-to-br from-transparent to-green-50 opacity-0 group-hover:opacity-100 rounded-tl-full transition-opacity duration-500"></div>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section - Enhanced with glassmorphism */}
      <section className="py-24 bg-gradient-to-br from-green-600 to-emerald-800 relative overflow-hidden">
        {/* Background pattern */}
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml,...')] opacity-10"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <span className="text-green-200 font-semibold text-sm uppercase tracking-wider">Why Choose Us</span>
            <h2 className="text-4xl md:text-5xl font-bold text-white mt-2 mb-4">
              Built for Accuracy & Speed
            </h2>
            <p className="text-xl text-green-100 max-w-2xl mx-auto">
              Advanced AI technology trusted by farmers and agricultural experts worldwide
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon
              return (
                <div 
                  key={index} 
                  className="group backdrop-blur-lg bg-white/10 rounded-3xl p-8 hover:bg-white/20 transition-all duration-300 transform hover:-translate-y-2 border border-white/20"
                >
                  <div className={`inline-flex p-5 bg-white/20 rounded-2xl text-white mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                    <Icon className="h-8 w-8" />
                  </div>
                  <h3 className="text-2xl font-semibold text-white mb-3">
                    {benefit.title}
                  </h3>
                  <p className="text-green-100 text-lg leading-relaxed">
                    {benefit.description}
                  </p>
                  
                  {/* Hover effect line */}
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-white/30 scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>
                </div>
              )
            })}
          </div>

          {/* Trust indicators */}
          <div className="mt-16 text-center">
            <div className="inline-flex items-center space-x-8 backdrop-blur-sm bg-white/5 rounded-full px-8 py-4 border border-white/20">
              <span className="text-white/80">Trusted by 1000+ farmers</span>
              <div className="w-px h-6 bg-white/20"></div>
              <span className="text-white/80">⭐ 4.9/5 Rating</span>
              <div className="w-px h-6 bg-white/20"></div>
              <span className="text-white/80">24/7 Support</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section - New */}
      <section className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Ready to Protect Your Harvest?
          </h2>
          <p className="text-xl text-gray-600 mb-8">
            Join thousands of farmers using AI to detect diseases early
          </p>
          <Link
            to="/single"
            className="inline-flex items-center space-x-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-10 py-5 rounded-2xl font-semibold text-lg hover:shadow-2xl hover:shadow-green-600/30 hover:scale-105 transition-all duration-300 group"
          >
            <span>Get Started Now</span>
            <FaArrowRight className="group-hover:translate-x-2 transition-transform" />
          </Link>
        </div>
      </section>

      {/* Add custom animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(10deg); }
        }
      `}</style>
    </div>
  )
}

export default Home