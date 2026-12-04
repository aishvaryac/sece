const mongoose = require('mongoose');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { readStore, writeStore, generateId } = require('../utils/localStore');

const isDbConnected = () => mongoose.connection.readyState === 1;

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body || {};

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
        const hashedPassword = await bcrypt.hash(password, 10);

        if (isDbConnected()) {
            const existingUser = await User.findOne({ email: normalizedEmail });
            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    msg: 'User already exists'
                });
            }

            const newUser = new User({
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword
            });
            await newUser.save();
        } else {
            const store = readStore();
            const existingUser = store.users.find((u) => u.email === normalizedEmail);
            if (existingUser) {
                return res.status(409).json({
                    success: false,
                    msg: 'User already exists'
                });
            }
            store.users.push({
                _id: generateId(),
                name: name.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                role: 'user',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
            writeStore(store);
        }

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

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body || {};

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

        if (!process.env.JWT_SECRET) {
            throw new Error('JWT_SECRET is missing in .env');
        }

        const normalizedEmail = email.trim().toLowerCase();
        let user;

        if (isDbConnected()) {
            user = await User.findOne({ email: normalizedEmail });
        } else {
            const store = readStore();
            user = store.users.find((u) => u.email === normalizedEmail) || null;
        }

        if (!user) {
            return res.status(401).json({
                success: false,
                msg: 'Invalid email or password'
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                msg: 'Invalid email or password'
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                email: user.email,
                role: user.role || 'user'
            },
            process.env.JWT_SECRET,
            {
                expiresIn: '1d'
            }
        );

        return res.status(200).json({
            success: true,
            msg: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role || 'user'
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

const logoutUser = async (req, res) => {
    return res.status(200).json({
        success: true,
        msg: 'Logout successful. Remove the token from the client.'
    });
};

const getCurrentUser = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                success: false,
                msg: 'Unauthorized. Please login.'
            });
        }

        let user;
        if (isDbConnected()) {
            user = await User.findById(req.user.id).select('-password');
        } else {
            const store = readStore();
            const found = store.users.find((u) => u._id === String(req.user.id));
            if (found) {
                const { password, ...safeUser } = found;
                user = safeUser;
            }
        }

        if (!user) {
            return res.status(404).json({
                success: false,
                msg: 'User not found'
            });
        }

        return res.status(200).json({
            success: true,
            user
        });
    } catch (error) {
        console.error('Current User Error:', error);

        return res.status(500).json({
            success: false,
            msg: 'Failed to get current user'
        });
    }
};

module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
};
