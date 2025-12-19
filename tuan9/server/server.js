import express from 'express';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import cors from 'cors';

dotenv.config();

const PORT = process.env.PORT || 3000;
const app = express();

// Enable CORS for frontend running in the browser
app.use(cors());
app.use(express.json());

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB connected successfully');
    } catch (error) {
        console.error('MongoDB connection failed:', error.message);
        process.exit(1);
    }
};

await connectDB();

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Name is required'],
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
    },
    age: {
        type: Number,
        min: [0, 'Age cannot be negative'],
    },
    phone: {
        type: String,
    },
    address: {
        type: String,
    }
}, {
    timestamps: true 
});

const User = mongoose.model('User', userSchema);


app.get('/', (req, res) => {
    res.json({ 
        message: 'User Management API CRUD',
        endpoints: {
            'GET /api/users': 'Get all users',
            'GET /api/users/:id': 'Get user by ID',
            'POST /api/users': 'Create new user',
            'PUT /api/users/:id': 'Update user by ID',
            'DELETE /api/users/:id': 'Delete user by ID'
        }
    });
});

app.get('/api/users', async (req, res) => {
    try {
        let page = Number.parseInt(req.query.page, 10);
        let limit = Number.parseInt(req.query.limit, 10);
        const searchRaw = typeof req.query.search === 'string' ? req.query.search : '';
        const search = searchRaw.trim();

        if (Number.isNaN(page) || page < 1) page = 1;
        const MAX_LIMIT = 50;
        if (Number.isNaN(limit) || limit <= 0) limit = 5;
        limit = Math.min(limit, MAX_LIMIT);

        const filter = search ? {
            $or: [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { address: { $regex: search, $options: 'i' } }
            ]
        } : {};

        const skip = (page - 1) * limit;
        const [users, total] = await Promise.all([
            User.find(filter).skip(skip).limit(limit).sort({ createdAt: -1 }),
            User.countDocuments(filter)
        ]);
        const totalPages = Math.ceil(total / limit);

        res.status(200).json({
            success: true,
            page,
            totalPages,
            total,
            users
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
        
});


app.post('/api/users', async (req, res) => {
    try {
        const { name, email, age, phone, address } = req.body;

        const sanitized = {
            name: typeof name === 'string' ? name.trim() : undefined,
            email: typeof email === 'string' ? email.trim().toLowerCase() : undefined,
            age: Number.isFinite(Number(age)) ? Math.trunc(Number(age)) : undefined,
            phone: typeof phone === 'string' ? phone.trim() : undefined,
            address: typeof address === 'string' ? address.trim() : undefined,
        };

        const newUser = new User(sanitized);

        const savedUser = await newUser.save();

        res.status(201).json({
            success: true,
            message: 'User created successfully',
            data: savedUser
        });

    } catch (error) {
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: errors
            });
        }

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Email already exists'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});


app.get('/api/users/:id', async (req, res) => {
    try {
        const userId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID format'
            });
        }

        const user = await User.findById(userId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            data: user
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

app.put('/api/users/:id', async (req, res) => {
    try {
        const userId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID format'
            });
        }

        const { name, email, age, phone, address } = req.body;

        const updatePayload = {};
        if (typeof name === 'string') updatePayload.name = name.trim();
        if (typeof email === 'string') updatePayload.email = email.trim().toLowerCase();
        if (age !== undefined && age !== null && Number.isFinite(Number(age))) updatePayload.age = Math.trunc(Number(age));
        if (typeof phone === 'string') updatePayload.phone = phone.trim();
        if (typeof address === 'string') updatePayload.address = address.trim();

        if (Object.keys(updatePayload).length === 0) {
            return res.status(400).json({
                success: false,
                message: 'No valid fields provided for update'
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updatePayload },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'User updated successfully',
            data: updatedUser
        });

    } catch (error) {
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({
                success: false,
                message: 'Validation error',
                errors: errors
            });
        }

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Email already exists'
            });
        }

        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});


app.delete('/api/users/:id', async (req, res) => {
    try {
        const userId = req.params.id;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid user ID format'
            });
        }

        const deletedUser = await User.findByIdAndDelete(userId);

        if (!deletedUser) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        res.status(200).json({
            success: true,
            message: 'User deleted successfully',
            data: deletedUser
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Server error',
            error: error.message
        });
    }
});

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});


app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`API: http://localhost:${PORT}/api/users`);
});
