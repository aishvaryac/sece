const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// =====================================
// REGISTER USER
// =====================================

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

        // Validate fields
        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                msg: 'Name, email and password are required'
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Check existing user
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                msg: 'User already exists'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create new user
        const newUser = new User({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword
        });

        await newUser.save();

        return res.status(201).json({
            success: true,
            msg: 'User registered successfully'
        });

    } catch (error) {
        console.error('Registration Error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                msg: 'Email already registered'
            });
        }

        return res.status(500).json({
            success: false,
            msg: 'Registration failed'
        });
    }
};


// =====================================
// LOGIN USER AND GENERATE JWT TOKEN
// =====================================

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        // Validate fields
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                msg: 'Email and password are required'
            });
        }

        // Check JWT secret
        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is missing in .env');
        }

        // Find user
        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                success: false,
                msg: 'Invalid email or password'
            });
        }

        // Compare password
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                msg: 'Invalid email or password'
            });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                id: user._id,
                email: user.email,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );

        // Send token and user details
        return res.status(200).json({
            success: true,
            msg: 'Login successful',
            token: token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role
            }
        });

    } catch (error) {
        console.error('Login Error:', error);

        return res.status(500).json({
            success: false,
            msg: 'Login failed'
        });
    }
};


// =====================================
// LOGOUT USER
// =====================================

const logoutUser = async (req, res) => {
    return res.status(200).json({
        success: true,
        msg: 'Logout successful. Remove the token from the client.'
    });
};


// =====================================
// GET CURRENT USER
// =====================================

const getCurrentUser = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                success: false,
                msg: 'Unauthorized. Please login.'
            });
        }

        const user = await User.findById(req.user.id)
            .select('-password');

        if (!user) {
            return res.status(404).json({
                success: false,
                msg: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            user: user
        });

    } catch (error) {
        console.error('Current User Error:', error);

        return res.status(500).json({
            success: false,
            msg: 'Failed to get current user'
        });
    }
};


// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
};