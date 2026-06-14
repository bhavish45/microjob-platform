const db = require('../config/db');

exports.getProfile = async (req, res) => {
    try {
        // Get user and worker details
        const [users] = await db.query(`
            SELECT u.id, u.name, u.email, u.phone, u.gender, u.dob,
                   w.location, w.bio, w.profile_picture_url, 
                   w.average_rating, w.total_reviews, w.is_verified, w.total_earnings
            FROM Users u
            LEFT JOIN Workers w ON u.id = w.user_id
            WHERE u.id = ?
        `, [req.user.id]);

        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        const profile = users[0];

        // Get skills
        const [skills] = await db.query(`
            SELECT s.name 
            FROM Skills s
            JOIN WorkerSkills ws ON s.id = ws.skill_id
            WHERE ws.worker_id = ?
        `, [req.user.id]);

        profile.skills = skills.map(s => s.name).join(', ');

        res.json(profile);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateProfile = async (req, res) => {
    const { name, phone, location, bio, skills } = req.body;
    
    try {
        await db.query('START TRANSACTION');

        // Update Users table
        await db.query('UPDATE Users SET name = ?, phone = ? WHERE id = ?', [name, phone, req.user.id]);

        // Update Workers table
        // We use INSERT ... ON DUPLICATE KEY UPDATE in case the worker record doesn't exist yet
        await db.query(`
            INSERT INTO Workers (user_id, location, bio) 
            VALUES (?, ?, ?) 
            ON DUPLICATE KEY UPDATE location = VALUES(location), bio = VALUES(bio)
        `, [req.user.id, location, bio]);

        // Update Skills
        if (skills !== undefined) {
            // First remove old skills
            await db.query('DELETE FROM WorkerSkills WHERE worker_id = ?', [req.user.id]);

            if (skills && typeof skills === 'string') {
                const skillList = skills.split(',').map(s => s.trim()).filter(s => s);
                for (const skillName of skillList) {
                    const [existing] = await db.query('SELECT id FROM Skills WHERE name = ?', [skillName]);
                    let skillId;
                    if (existing.length > 0) {
                        skillId = existing[0].id;
                    } else {
                        const [newSkill] = await db.query('INSERT INTO Skills (name) VALUES (?)', [skillName]);
                        skillId = newSkill.insertId;
                    }
                    await db.query('INSERT INTO WorkerSkills (worker_id, skill_id) VALUES (?, ?)', [req.user.id, skillId]);
                }
            }
        }

        await db.query('COMMIT');
        res.json({ message: 'Profile updated successfully' });
    } catch (err) {
        await db.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};
