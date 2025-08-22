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

// Getting all users
router.get('/', async (req, res) => {
    try {
        console.log('GET /users request received')
        const users = await User.find()
        res.json(users)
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