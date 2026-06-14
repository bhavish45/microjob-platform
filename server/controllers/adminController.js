const db = require('../config/db');

// Get all verification requests
exports.getVerificationRequests = async (req, res) => {
    try {
        const { status, search } = req.query;
        let query = `
            SELECT vr.*, u.name, u.email, u.phone, u.active_role as role, u.created_at as registration_date 
            FROM VerificationRequests vr
            JOIN Users u ON vr.user_id = u.id
        `;
        const queryParams = [];
        let conditions = [];

        if (status) {
            conditions.push(`vr.status = ?`);
            queryParams.push(status);
        }

        if (search) {
            conditions.push(`(u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)`);
            const searchTerm = `%${search}%`;
            queryParams.push(searchTerm, searchTerm, searchTerm);
        }

        if (conditions.length > 0) {
            query += ` WHERE ` + conditions.join(' AND ');
        }

        query += ` ORDER BY vr.submitted_at DESC`;

        const [requests] = await db.query(query, queryParams);
        res.json(requests);
    } catch (error) {
        console.error('Error fetching verification requests:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Approve or reject a verification request
exports.reviewVerificationRequest = async (req, res) => {
    const adminId = req.user.id;
    const { id } = req.params;
    const { action, rejectionReason } = req.body; // action can be 'approve' or 'reject'

    if (!['approve', 'reject'].includes(action)) {
        return res.status(400).json({ message: 'Invalid action.' });
    }

    try {
        const [requests] = await db.query('SELECT * FROM VerificationRequests WHERE id = ?', [id]);
        if (requests.length === 0) {
            return res.status(404).json({ message: 'Verification request not found.' });
        }

        const request = requests[0];
        const userId = request.user_id;
        const newStatus = action === 'approve' ? 'Verified' : 'Rejected';

        // Update VerificationRequests table
        await db.query(
            'UPDATE VerificationRequests SET status = ?, rejection_reason = ?, reviewed_at = NOW(), reviewed_by = ? WHERE id = ?',
            [newStatus, action === 'reject' ? rejectionReason : null, adminId, id]
        );

        // Update Users table
        await db.query(
            'UPDATE Users SET verification_status = ?, is_verified = ?, verified_at = ? WHERE id = ?',
            [newStatus, action === 'approve' ? true : false, action === 'approve' ? new Date() : null, userId]
        );

        // If worker or workgiver, sync the is_verified column
        const [userRoleRows] = await db.query('SELECT active_role FROM Users WHERE id = ?', [userId]);
        const role = userRoleRows[0].active_role;
        if (role === 'Worker') {
            await db.query('UPDATE Workers SET is_verified = ? WHERE user_id = ?', [action === 'approve' ? true : false, userId]);
        } else if (role === 'Work Giver') {
            await db.query('UPDATE WorkGivers SET is_verified = ? WHERE user_id = ?', [action === 'approve' ? true : false, userId]);
        }

        // Add notification
        const notificationMessage = action === 'approve'
            ? 'Congratulations! Your account has been verified.'
            : 'Your verification request has been rejected. Please review your document and try again.';
            
        await db.query(
            'INSERT INTO Notifications (user_id, title, message) VALUES (?, ?, ?)',
            [userId, 'Verification Update', notificationMessage]
        );

        res.json({ message: `Verification request ${action}d successfully.` });
    } catch (error) {
        console.error('Error reviewing verification request:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
