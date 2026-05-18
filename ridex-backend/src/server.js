// src/server.js

const dotenv = require('dotenv')
dotenv.config() // load .env variables FIRST before anything else

const app = require('./app')
const connectDB = require('./config/db')

const PORT = process.env.PORT || 5000

const startServer = async () => {
  await connectDB() // connect to DB first, then start server
  
  app.listen(PORT, () => {
    console.log(`🚀 RideX server running on port ${PORT}`)
    console.log(`📍 Environment: ${process.env.NODE_ENV}`)
    console.log(`🔗 Health check: http://localhost:${PORT}/api/health`)
  })
}

startServer()