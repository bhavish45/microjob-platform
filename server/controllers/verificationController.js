const db = require('../config/db');

exports.submitRequest = async (req, res) => {
    const userId = req.user.id;
    const { documentType } = req.body;
    
    let documentUrl = req.body.documentUrl;
    if (req.file) {
        documentUrl = `http://localhost:5000/uploads/${req.file.filename}`;
    }

    if (!documentType || !documentUrl) {
        return res.status(400).json({ message: 'Document type and file are required.' });
    }

    try {
        // Check if there is already a pending request
        const [existing] = await db.query('SELECT id FROM VerificationRequests WHERE user_id = ? AND status = "Pending Review"', [userId]);
        if (existing.length > 0) {
            return res.status(400).json({ message: 'You already have a pending verification request.' });
        }

        // Insert new request
        await db.query(
            'INSERT INTO VerificationRequests (user_id, document_type, document_url, status) VALUES (?, ?, ?, "Pending Review")',
            [userId, documentType, documentUrl]
        );

        // Update user status
        await db.query('UPDATE Users SET verification_status = "Pending Review" WHERE id = ?', [userId]);

        // Add notification
        await db.query(
            'INSERT INTO Notifications (user_id, title, message) VALUES (?, ?, ?)',
            [userId, 'Verification Request Submitted', 'Your verification request has been submitted successfully.']
        );

        res.status(201).json({ message: 'Verification request submitted successfully.' });
    } catch (error) {
        console.error('Error submitting verification request:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getStatus = async (req, res) => {
    const userId = req.user.id;
    try {
        const [users] = await db.query('SELECT is_verified, verification_status FROM Users WHERE id = ?', [userId]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Get the latest request if any
        const [requests] = await db.query(
            'SELECT * FROM VerificationRequests WHERE user_id = ? ORDER BY submitted_at DESC LIMIT 1',
            [userId]
        );

        res.json({
            is_verified: users[0].is_verified,
            verification_status: users[0].verification_status,
            latest_request: requests.length > 0 ? requests[0] : null
        });
    } catch (error) {
        console.error('Error fetching verification status:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
