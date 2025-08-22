require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const app = express()

// Keep our test route for health checking
app.get('/ping', (req, res) => {
    console.log('Received request to /ping')
    res.send('pong')
})

const port = 8080

// Connect to MongoDB
async function connectDB() {
    try {
        console.log('Connecting to MongoDB...')
        await mongoose.connect(process.env.DATABASE_URL, {
            serverSelectionTimeoutMS: 5000 // Wait 5 seconds before timing out
        })
        console.log('Connected to MongoDB')
        return true
    } catch (err) {
        console.error('MongoDB connection error:', err)
        return false
    }
}

// Start server only after attempting DB connection
async function startServer() {
    const dbConnected = await connectDB()
    if (!dbConnected) {
        console.log('Warning: Starting server without MongoDB connection')
    }

    app.use(express.json())

    // Load routes
    const usersRouter = require('./routes/users')
    app.use('/users', usersRouter)

    // Start listening
    app.listen(port, () => {
        console.log(`Server is running at http://localhost:${port}`)
        console.log('Available routes:')
        console.log(`  - http://localhost:${port}/ping (health check)`)
        console.log(`  - http://localhost:${port}/users`)
    })
}

startServer().catch(err => {
    console.error('Failed to start server:', err)
    process.exit(1)
})