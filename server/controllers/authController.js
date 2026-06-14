const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

exports.register = async (req, res) => {
    const { name, email, password, phone, role, gender, dob } = req.body;
    try {
        const [existing] = await db.query('SELECT id FROM Users WHERE email = ?', [email]);
        if (existing.length > 0) return res.status(400).json({ message: 'Email already registered.' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const [result] = await db.query(
            'INSERT INTO Users (name, email, password_hash, phone, active_role, gender, dob) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [name, email, hashedPassword, phone, role || 'Worker', gender || 'Male', dob || null]
        );
        const userId = result.insertId;

        await db.query('INSERT INTO UserRoles (user_id, role) VALUES (?, ?)', [userId, role || 'Worker']);

        if (role === 'Worker') {
            await db.query('INSERT INTO Workers (user_id) VALUES (?)', [userId]);
        } else if (role === 'Work Giver') {
            await db.query('INSERT INTO WorkGivers (user_id) VALUES (?)', [userId]);
        }

        const token = jwt.sign({ id: userId, role: role || 'Worker' }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.status(201).json({ message: 'User registered successfully', token });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const [users] = await db.query('SELECT * FROM Users WHERE email = ?', [email]);
        if (users.length === 0) return res.status(400).json({ message: 'Invalid credentials' });

        const user = users[0];
        const validPassword = await bcrypt.compare(password, user.password_hash);
        if (!validPassword) return res.status(400).json({ message: 'Invalid credentials' });

        const token = jwt.sign({ id: user.id, role: user.active_role }, process.env.JWT_SECRET, { expiresIn: '1d' });
        res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.active_role, is_verified: user.is_verified } });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};
