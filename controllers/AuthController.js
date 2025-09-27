const { StatusCodes } = require('http-status-codes');
const User = require("./../models/UserModel");
const bcrypt = require("bcryptjs");
const jwt = require('jsonwebtoken');

const login = async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
        return res.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid email or password' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
        return res.status(StatusCodes.BAD_REQUEST).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign(
        {
            id: user._id,
            email: user.email
        },
        process.env.JWT_SECRET,
        { expiresIn: '6h' }
    );


    res.cookie('authToken', token, { httpOnly: true, secure: false, maxAge: 3600000 });
    res.json({ message: 'Logged in successfully' });

};

const currentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password'); // Don't return password
        if (!user) return res.status(404).json({ error: 'User not found' });

        res.json(user);
    } catch (err) {
        res.status(500).json({ error: 'Server error' });
    }
}

const logout = (req, res) => {
    res.cookie('authToken', '', {
        httpOnly: true,
        secure: false,
        maxAge: 0,
    });
    res.status(StatusCodes.ACCEPTED).json({ message: 'Logged out successfully' });
}

const registerUser = async (req, res) => {
    
    const { email, username } = req.body;

    try {
        const existingUser = await User.findOne({
            $or: [
                { email: email },
                { username: username }
            ]
        });

        if (existingUser) {
            return res.status(StatusCodes.CONFLICT).json({ error: 'Username or email already in use' });
        }

        const userData = {...req.body, role: "USER"};

        const newUser = new User(userData);
        await newUser.save();

    
        const userResponse = {
            _id: newUser._id,
            username: newUser.username,
            email: newUser.email
        };

        return res.status(StatusCodes.CREATED).json({ message: 'User registered successfully.', user: userResponse });
    } catch (error) {
        console.error(error);
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ message: 'Server error during registration' });
    }
};


module.exports = {
    login,
    logout,
    currentUser,
    registerUser,
}