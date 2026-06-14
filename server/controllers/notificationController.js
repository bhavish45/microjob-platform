const db = require('../config/db');

exports.getNotifications = async (req, res) => {
    try {
        const [notifications] = await db.query(`
            SELECT * FROM Notifications 
            WHERE user_id = ? 
            ORDER BY created_at DESC
        `, [req.user.id]);
        res.json(notifications);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getUnreadCount = async (req, res) => {
    try {
        const [result] = await db.query(`
            SELECT COUNT(*) as count FROM Notifications 
            WHERE user_id = ? AND is_read = FALSE
        `, [req.user.id]);
        res.json({ count: result[0].count });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.markAsRead = async (req, res) => {
    const { id } = req.params;
    try {
        if (id === 'all') {
            await db.query('UPDATE Notifications SET is_read = TRUE WHERE user_id = ?', [req.user.id]);
        } else {
            await db.query('UPDATE Notifications SET is_read = TRUE WHERE id = ? AND user_id = ?', [id, req.user.id]);
        }
        res.json({ message: 'Marked as read' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};
