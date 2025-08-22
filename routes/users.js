const express = require('express')
const router = express.Router()
const mongoose = require('mongoose')

// Define User Schema
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    age: {
        type: Number,
        required: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
})

const User = mongoose.model('User', userSchema, 'users') // Explicitly set collection name

// Getting users with optional filters
router.get('/', async (req, res) => {
    try {
        console.log('GET /users request received with query:', req.query)
        
        // Validate age parameters
        const errors = []
        const query = {}
        
        if (req.query.minAge) {
            const minAge = parseInt(req.query.minAge)
            if (isNaN(minAge)) {
                errors.push('minAge must be a number')
            } else if (minAge < 0) {
                errors.push('minAge cannot be negative')
            } else {
                query.age = { ...query.age, $gte: minAge }
            }
        }

        if (req.query.maxAge) {
            const maxAge = parseInt(req.query.maxAge)
            if (isNaN(maxAge)) {
                errors.push('maxAge must be a number')
            } else if (maxAge < 0) {
                errors.push('maxAge cannot be negative')
            } else if (req.query.minAge && maxAge < parseInt(req.query.minAge)) {
                errors.push('maxAge must be greater than minAge')
            } else {
                query.age = { ...query.age, $lte: maxAge }
            }
        }

        // Validate sort parameters
        const sortOptions = {}
        if (req.query.sortBy) {
            // Check if the field exists in our schema
            const validFields = ['name', 'email', 'age', 'createdAt']
            if (!validFields.includes(req.query.sortBy)) {
                errors.push(`sortBy must be one of: ${validFields.join(', ')}`)
            } else {
                const order = req.query.order || 'asc'
                if (order !== 'asc' && order !== 'desc') {
                    errors.push('order must be either "asc" or "desc"')
                } else {
                    sortOptions[req.query.sortBy] = order === 'desc' ? -1 : 1
                }
            }
        }

        // Validate limit
        let limit = 0
        if (req.query.limit) {
            limit = parseInt(req.query.limit)
            if (isNaN(limit)) {
                errors.push('limit must be a number')
            } else if (limit < 0) {
                errors.push('limit cannot be negative')
            }
        }

        // If there are validation errors, return them
        if (errors.length > 0) {
            return res.status(400).json({
                message: 'Invalid query parameters',
                errors: errors
            })
        }

        // Execute query
        const users = await User.find(query)
                              .sort(sortOptions)
                              .limit(limit)

        // Return results with count
        res.json({
            count: users.length,
            users: users,
            filters: {
                query: query,
                sort: sortOptions,
                limit: limit || 'no limit'
            }
        })
    } catch (err) {
        console.error('Error getting users:', err)
        res.status(500).json({ message: err.message })
    }
})

// Getting one user
router.get('/:id', async (req, res) => {
    try {
        // Check if the id is a valid ObjectId format
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).json({ message: 'User not found' })
        }

        const user = await User.findById(req.params.id)
        if (user) {
            res.json(user)
        } else {
            res.status(404).json({ message: 'User not found' })
        }
    } catch (err) {
        console.error('Error getting user:', err)
        res.status(500).json({ message: err.message })
    }
})

// Creating one or multiple users
router.post('/', async (req, res) => {
    try {
        // Check if the request body is an array
        if (Array.isArray(req.body)) {
            // Handle multiple users
            if (req.body.length === 0) {
                return res.status(400).json({ message: 'No users provided' })
            }

            // Validate each user object
            const users = req.body.map(userData => new User({
                name: userData.name,
                email: userData.email,
                age: userData.age
            }))

            // Insert all users
            const savedUsers = await User.insertMany(users)
            res.status(201).json(savedUsers)
        } else {
            // Handle single user
            const user = new User({
                name: req.body.name,
                email: req.body.email,
                age: req.body.age
            })
            const newUser = await user.save()
            res.status(201).json(newUser)
        }
    } catch (err) {
        console.error('Error creating user(s):', err)
        res.status(400).json({ message: err.message })
    }
})

// Updating one user
router.patch('/:id', async (req, res) => {
    try {
        // Check if the id is a valid ObjectId format
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).json({ message: 'User not found' })
        }

        const user = await User.findById(req.params.id)
        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }
        
        if (req.body.name) user.name = req.body.name
        if (req.body.email) user.email = req.body.email
        if (req.body.age) user.age = req.body.age
        
        const updatedUser = await user.save()
        res.json(updatedUser)
    } catch (err) {
        console.error('Error updating user:', err)
        res.status(400).json({ message: err.message })
    }
})

// Deleting one user
router.delete('/:id', async (req, res) => {
    try {
        // Check if the id is a valid ObjectId format
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).json({ message: 'User not found' })
        }

        const user = await User.findById(req.params.id)
        if (!user) {
            return res.status(404).json({ message: 'User not found' })
        }
        await user.deleteOne()
        res.json({ message: 'User deleted' })
    } catch (err) {
        console.error('Error deleting user:', err)
        res.status(500).json({ message: err.message })
    }
})

module.exports = router