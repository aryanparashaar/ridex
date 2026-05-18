// src/app.js

const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const morgan = require('morgan')
const cookieParser = require('cookie-parser')

const app = express()

// --- Security & Utility Middleware ---
app.use(helmet())        // adds security headers automatically
app.use(morgan('dev'))   // logs: GET /api/health 200 3ms
app.use(cors({
  origin: [
    'http://localhost:3000',  // user app
    'http://localhost:3001',  // driver app
    'http://localhost:3002',  // admin app
  ],
  credentials: true   // allows cookies to be sent (needed for refresh tokens)
}))
app.use(express.json())           // parses incoming JSON body
app.use(express.urlencoded({ extended: true })) // parses form data
app.use(cookieParser())           // parses cookies from request headers

// --- Health Check Route ---
// This is the first route every production backend has
// It tells you "yes, the server is alive"
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'RideX API is running',
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString()
  })
})

// --- 404 Handler ---
// If no route matched, send this
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`
  })
})

module.exports = app