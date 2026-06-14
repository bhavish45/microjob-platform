const db = require('../config/db');

exports.createJob = async (req, res) => {
    const { 
        title, description, wage_rate, wage_type, location, 
        work_date, work_time, expected_duration, required_workers, 
        expiry_date, skills 
    } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO Jobs (work_giver_id, title, description, wage_rate, wage_type, location, work_date, work_time, expected_duration, required_workers, expiry_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [req.user.id, title, description, wage_rate, wage_type || 'Fixed', location, work_date, work_time, expected_duration, required_workers || 1, expiry_date]
        );
        
        const jobId = result.insertId;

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
                await db.query('INSERT INTO JobSkills (job_id, skill_id) VALUES (?, ?)', [jobId, skillId]);
            }
        }

        res.status(201).json({ message: 'Job created successfully', jobId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getJobs = async (req, res) => {
    try {
        const [jobs] = await db.query(`
            SELECT j.*, wg.is_verified as employer_is_verified, u.name as employer_name
            FROM Jobs j
            JOIN Users u ON j.work_giver_id = u.id
            LEFT JOIN WorkGivers wg ON u.id = wg.user_id
            WHERE j.status IN ("Open", "Filled") AND (j.expiry_date > NOW() OR j.expiry_date IS NULL) 
            ORDER BY j.created_at DESC
        `);
        res.json(jobs);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getMyJobs = async (req, res) => {
    try {
        await db.query(`
            UPDATE Jobs j
            SET status = 'Expired'
            WHERE status = 'Open' 
              AND expiry_date < NOW()
              AND work_giver_id = ?
              AND (SELECT COUNT(*) FROM Applications a WHERE a.job_id = j.id) = 0
        `, [req.user.id]);

        const [jobs] = await db.query('SELECT * FROM Jobs WHERE work_giver_id = ? ORDER BY created_at DESC', [req.user.id]);
        res.json(jobs);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.updateJob = async (req, res) => {
    const { id } = req.params;
    const { 
        title, description, wage_rate, wage_type, location, 
        work_date, work_time, expected_duration, required_workers, 
        expiry_date, skills 
    } = req.body;
    try {
        const [result] = await db.query(
            'UPDATE Jobs SET title=?, description=?, wage_rate=?, wage_type=?, location=?, work_date=?, work_time=?, expected_duration=?, required_workers=?, expiry_date=? WHERE id=? AND work_giver_id=?',
            [title, description, wage_rate, wage_type || 'Fixed', location, work_date, work_time, expected_duration, required_workers || 1, expiry_date, id, req.user.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Job not found or unauthorized' });
        }

        if (skills && typeof skills === 'string') {
            await db.query('DELETE FROM JobSkills WHERE job_id = ?', [id]);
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
                await db.query('INSERT INTO JobSkills (job_id, skill_id) VALUES (?, ?)', [id, skillId]);
            }
        }

        // Notify hired workers about the update
        const [assignedWorkers] = await db.query(`
            SELECT a.worker_id, j.title 
            FROM Assignments a 
            JOIN Jobs j ON a.job_id = j.id 
            WHERE a.job_id = ? AND a.status IN ('Pending', 'In Progress')
        `, [id]);

        for (const worker of assignedWorkers) {
            await db.query(`
                INSERT INTO Notifications (user_id, title, message) 
                VALUES (?, 'Job Details Updated', ?)
            `, [worker.worker_id, `The details for the job '${worker.title}' have been updated by the employer.`]);
        }

        res.json({ message: 'Job updated successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteJob = async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await db.query('DELETE FROM Jobs WHERE id=? AND work_giver_id=?', [id, req.user.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Job not found or unauthorized' });
        }
        res.json({ message: 'Job deleted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getWorkGiverApplicantCount = async (req, res) => {
    try {
        const [result] = await db.query(`
            SELECT COUNT(*) as count 
            FROM Applications a
            JOIN Jobs j ON a.job_id = j.id
            WHERE j.work_giver_id = ? AND j.status NOT IN ('Completed', 'Closed')
        `, [req.user.id]);
        res.json({ count: result[0].count });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getHiredCount = async (req, res) => {
    try {
        const [result] = await db.query(`
            SELECT COUNT(*) as count 
            FROM Assignments a
            JOIN Jobs j ON a.job_id = j.id
            WHERE j.work_giver_id = ? AND a.status IN ('Pending', 'In Progress') AND j.status NOT IN ('Completed', 'Closed')
        `, [req.user.id]);
        res.json({ count: result[0].count });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getApplicants = async (req, res) => {
    try {
        // Get all applicants for jobs posted by this work giver
        const [applicants] = await db.query(`
            SELECT a.id as application_id, a.status as application_status, a.applied_at,
                   j.id as job_id, j.title as job_title, j.required_workers, j.status as job_status,
                   u.id as worker_id, u.name as worker_name, u.phone as worker_phone, u.gender as worker_gender, u.dob as worker_dob,
                   w.location as worker_location, w.bio as worker_bio, w.average_rating,
                   w.is_verified as worker_is_verified,
                   assign.id as assignment_id, assign.status as assignment_status,
                   r.rating_score as given_rating
            FROM Applications a
            JOIN Jobs j ON a.job_id = j.id
            JOIN Users u ON a.worker_id = u.id
            LEFT JOIN Workers w ON u.id = w.user_id
            LEFT JOIN Assignments assign ON a.id = assign.application_id
            LEFT JOIN Ratings r ON assign.id = r.assignment_id
            WHERE j.work_giver_id = ?
            ORDER BY j.id, a.applied_at DESC
        `, [req.user.id]);

        // We also need to know how many are hired per job to enforce limits
        const [hiredCounts] = await db.query(`
            SELECT job_id, COUNT(*) as count 
            FROM Assignments 
            WHERE status != 'Cancelled'
            GROUP BY job_id
        `);
        
        const countMap = {};
        hiredCounts.forEach(hc => {
            countMap[hc.job_id] = hc.count;
        });

        // Attach hired counts
        const enrichedApplicants = applicants.map(app => ({
            ...app,
            current_hired: countMap[app.job_id] || 0
        }));

        res.json(enrichedApplicants);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.hireApplicant = async (req, res) => {
    const { applicationId } = req.params;
    
    try {
        await db.query('START TRANSACTION');

        // Verify this application belongs to a job posted by the current work giver
        const [appInfo] = await db.query(`
            SELECT a.job_id, a.worker_id, j.required_workers, j.status as job_status 
            FROM Applications a
            JOIN Jobs j ON a.job_id = j.id
            WHERE a.id = ? AND j.work_giver_id = ?
        `, [applicationId, req.user.id]);

        if (appInfo.length === 0) {
            await db.query('ROLLBACK');
            return res.status(404).json({ message: 'Application not found or unauthorized' });
        }

        const { job_id, worker_id, required_workers, job_status } = appInfo[0];

        if (job_status !== 'Open') {
            await db.query('ROLLBACK');
            return res.status(400).json({ message: 'This job is no longer open.' });
        }

        // Count current hired
        const [hiredCount] = await db.query(`
            SELECT COUNT(*) as count FROM Assignments WHERE job_id = ? AND status != 'Cancelled'
        `, [job_id]);

        if (hiredCount[0].count >= required_workers) {
            await db.query('ROLLBACK');
            return res.status(400).json({ message: 'Job has reached its required worker limit.' });
        }

        // Hire them!
        // 1. Update Application status
        await db.query('UPDATE Applications SET status = "Accepted" WHERE id = ?', [applicationId]);
        
        // 2. Insert into Assignments
        await db.query('INSERT INTO Assignments (application_id, job_id, worker_id, status) VALUES (?, ?, ?, "Pending")', 
            [applicationId, job_id, worker_id]
        );

        // 3. Check if we just hit the limit. If so, close the job.
        if (hiredCount[0].count + 1 >= required_workers) {
            await db.query('UPDATE Jobs SET status = "Filled" WHERE id = ?', [job_id]);
        }

        // 4. Send Notification
        const [jobInfo] = await db.query('SELECT title FROM Jobs WHERE id = ?', [job_id]);
        await db.query(`
            INSERT INTO Notifications (user_id, title, message) 
            VALUES (?, 'You are Hired!', ?)
        `, [worker_id, `Congratulations! You have been hired for '${jobInfo[0].title}'.`]);

        await db.query('COMMIT');
        res.json({ message: 'Worker successfully hired!' });

    } catch (err) {
        await db.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.cancelHireApplicant = async (req, res) => {
    const { applicationId } = req.params;
    
    try {
        await db.query('START TRANSACTION');

        // Verify this application belongs to a job posted by the current work giver
        const [appInfo] = await db.query(`
            SELECT a.job_id, a.worker_id, j.required_workers, j.status as job_status 
            FROM Applications a
            JOIN Jobs j ON a.job_id = j.id
            WHERE a.id = ? AND j.work_giver_id = ?
        `, [applicationId, req.user.id]);

        if (appInfo.length === 0) {
            await db.query('ROLLBACK');
            return res.status(404).json({ message: 'Application not found or unauthorized' });
        }

        const { job_id, worker_id, job_status } = appInfo[0];

        // 1. Update Application status back to Pending
        await db.query('UPDATE Applications SET status = "Pending" WHERE id = ?', [applicationId]);
        
        // 2. Delete the Assignment (or cancel it)
        await db.query('DELETE FROM Assignments WHERE application_id = ?', [applicationId]);

        // 3. If job was filled, it is now Open again because we freed up a slot
        if (job_status === 'Filled') {
            await db.query('UPDATE Jobs SET status = "Open" WHERE id = ?', [job_id]);
        }

        // 4. Send Notification
        const [jobInfo] = await db.query('SELECT title FROM Jobs WHERE id = ?', [job_id]);
        await db.query(`
            INSERT INTO Notifications (user_id, title, message) 
            VALUES (?, 'Hire Cancelled', ?)
        `, [worker_id, `Your hire for '${jobInfo[0].title}' has been cancelled by the employer.`]);

        await db.query('COMMIT');
        res.json({ message: 'Hire cancelled successfully!' });

    } catch (err) {
        await db.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getApplicationCount = async (req, res) => {
    try {
        const [result] = await db.query('SELECT COUNT(*) as count FROM Applications WHERE worker_id = ? AND status = "Pending"', [req.user.id]);
        res.json({ count: result[0].count });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getWorkerAssignments = async (req, res) => {
    try {
        const [assignments] = await db.query(`
            SELECT a.id as assignment_id, a.status as assignment_status, a.payment_status,
                   j.id as job_id, j.title, j.description, j.location, j.wage_rate, j.wage_type, j.work_date, j.work_time, j.expected_duration, j.required_workers, j.expiry_date,
                   u.name as employer_name, wg.is_verified as employer_is_verified,
                   r.rating_score as received_rating, r.review_text as received_review
            FROM Assignments a
            JOIN Jobs j ON a.job_id = j.id
            JOIN Users u ON j.work_giver_id = u.id
            LEFT JOIN WorkGivers wg ON u.id = wg.user_id
            LEFT JOIN Ratings r ON a.id = r.assignment_id AND r.reviewee_id = a.worker_id
            WHERE a.worker_id = ? AND a.status != 'Cancelled'
            ORDER BY a.started_at DESC, j.id DESC
        `, [req.user.id]);
        res.json(assignments);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAppliedJobIds = async (req, res) => {
    try {
        const [applications] = await db.query('SELECT job_id FROM Applications WHERE worker_id = ?', [req.user.id]);
        const jobIds = applications.map(app => app.job_id);
        res.json(jobIds);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.applyForJob = async (req, res) => {
    const { id: jobId } = req.params;
    try {
        const [existingApp] = await db.query('SELECT * FROM Applications WHERE job_id = ? AND worker_id = ?', [jobId, req.user.id]);
        if (existingApp.length > 0) {
            return res.status(400).json({ message: 'You have already applied for this job' });
        }
        await db.query('INSERT INTO Applications (job_id, worker_id) VALUES (?, ?)', [jobId, req.user.id]);
        res.json({ message: 'Application submitted successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.cancelApplication = async (req, res) => {
    const { id: jobId } = req.params;
    try {
        const [result] = await db.query('DELETE FROM Applications WHERE job_id = ? AND worker_id = ?', [jobId, req.user.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Application not found' });
        }
        res.json({ message: 'Application cancelled successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getAppliedJobIds = async (req, res) => {
    try {
        const [applications] = await db.query('SELECT job_id FROM Applications WHERE worker_id = ?', [req.user.id]);
        const jobIds = applications.map(app => app.job_id);
        res.json(jobIds);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.quitJob = async (req, res) => {
    const { id: jobId } = req.params;
    try {
        await db.query('START TRANSACTION');

        const [assignmentInfo] = await db.query(`
            SELECT a.id, a.application_id, j.work_giver_id, j.title, j.status as job_status, u.name as worker_name
            FROM Assignments a
            JOIN Jobs j ON a.job_id = j.id
            JOIN Users u ON a.worker_id = u.id
            WHERE a.job_id = ? AND a.worker_id = ? AND a.status != 'Cancelled'
        `, [jobId, req.user.id]);

        if (assignmentInfo.length === 0) {
            await db.query('ROLLBACK');
            return res.status(404).json({ message: 'Assignment not found' });
        }

        const { id: assignmentId, application_id, work_giver_id, title, job_status, worker_name } = assignmentInfo[0];

        // 1. Delete assignment
        await db.query('DELETE FROM Assignments WHERE id = ?', [assignmentId]);

        // 2. Set application to withdrawn
        await db.query('UPDATE Applications SET status = "Withdrawn" WHERE id = ?', [application_id]);

        // 3. Re-open job if it was filled
        if (job_status === 'Filled') {
            await db.query('UPDATE Jobs SET status = "Open" WHERE id = ?', [jobId]);
        }

        // 4. Notify work giver
        await db.query(`
            INSERT INTO Notifications (user_id, title, message) 
            VALUES (?, 'Worker Quit Job', ?)
        `, [work_giver_id, `${worker_name} has quit the job '${title}'. The job has been re-opened if it was full.`]);

        await db.query('COMMIT');
        res.json({ message: 'Successfully quit the job' });

    } catch (err) {
        await db.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.saveJob = async (req, res) => {
    const { id: jobId } = req.params;
    try {
        await db.query('INSERT IGNORE INTO SavedJobs (job_id, worker_id) VALUES (?, ?)', [jobId, req.user.id]);
        res.json({ message: 'Job saved successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.unsaveJob = async (req, res) => {
    const { id: jobId } = req.params;
    try {
        await db.query('DELETE FROM SavedJobs WHERE job_id = ? AND worker_id = ?', [jobId, req.user.id]);
        res.json({ message: 'Job unsaved successfully' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getSavedJobIds = async (req, res) => {
    try {
        const [saved] = await db.query('SELECT job_id FROM SavedJobs WHERE worker_id = ?', [req.user.id]);
        res.json(saved.map(s => s.job_id));
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getSavedJobs = async (req, res) => {
    try {
        const [jobs] = await db.query(`
            SELECT j.* FROM Jobs j
            JOIN SavedJobs s ON j.id = s.job_id
            WHERE s.worker_id = ?
            ORDER BY s.created_at DESC
        `, [req.user.id]);
        res.json(jobs);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.completeAssignment = async (req, res) => {
    const { assignmentId } = req.params;
    const { rating, reviewText } = req.body;
    try {
        await db.query('START TRANSACTION');

        const [assignmentInfo] = await db.query(`
            SELECT a.id, a.worker_id, a.job_id, j.title, u.name as worker_name, j.work_giver_id
            FROM Assignments a
            JOIN Jobs j ON a.job_id = j.id
            JOIN Users u ON a.worker_id = u.id
            WHERE a.id = ? AND j.work_giver_id = ? AND a.status NOT IN ('Completed', 'Cancelled')
        `, [assignmentId, req.user.id]);

        if (assignmentInfo.length === 0) {
            await db.query('ROLLBACK');
            return res.status(404).json({ message: 'Assignment not found or not eligible for completion' });
        }

        const { worker_id, job_id, title, work_giver_id } = assignmentInfo[0];

        // Mark as completed
        await db.query(`
            UPDATE Assignments 
            SET status = 'Completed', completed_at = NOW() 
            WHERE id = ?
        `, [assignmentId]);

            // Insert rating
        if (rating) {
            await db.query(`
                INSERT INTO Ratings (assignment_id, reviewer_id, reviewee_id, rating_score, review_text)
                VALUES (?, ?, ?, ?, ?)
            `, [assignmentId, req.user.id, worker_id, rating, reviewText || null]);

            // Update worker's average rating by calculating the exact average from all their reviews
            await db.query(`
                INSERT INTO Workers (user_id, total_reviews, average_rating)
                VALUES (?, 1, ?)
                ON DUPLICATE KEY UPDATE 
                    total_reviews = (SELECT COUNT(*) FROM Ratings WHERE reviewee_id = ?),
                    average_rating = (SELECT AVG(rating_score) FROM Ratings WHERE reviewee_id = ?)
            `, [worker_id, rating, worker_id, worker_id]);
        }

        // Check if all assignments for this job are completed or cancelled
        const [pendingAssignments] = await db.query(`
            SELECT COUNT(*) as count FROM Assignments 
            WHERE job_id = ? AND status NOT IN ('Completed', 'Cancelled')
        `, [job_id]);

        if (pendingAssignments[0].count === 0) {
            // Close the job if all active assignments are now completed
            await db.query(`UPDATE Jobs SET status = 'Closed' WHERE id = ?`, [job_id]);
        }

        // Notify worker
        await db.query(`
            INSERT INTO Notifications (user_id, title, message)
            VALUES (?, 'Job Completed - Pending Payment', ?)
        `, [worker_id, `The employer has marked '${title}' as completed. Please confirm on your dashboard when you receive the payment.`]);

        await db.query('COMMIT');
        res.json({ message: 'Job successfully marked as completed' });

    } catch (err) {
        await db.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.confirmPayment = async (req, res) => {
    const { assignmentId } = req.params;
    const { amountReceived } = req.body; // get amount from body
    
    try {
        await db.query('START TRANSACTION');

        const [assignmentInfo] = await db.query(`
            SELECT a.id, j.wage_rate, j.title, j.work_giver_id
            FROM Assignments a
            JOIN Jobs j ON a.job_id = j.id
            WHERE a.id = ? AND a.worker_id = ? AND a.status = 'Completed' AND a.payment_status = 'Pending'
        `, [assignmentId, req.user.id]);

        if (assignmentInfo.length === 0) {
            await db.query('ROLLBACK');
            return res.status(404).json({ message: 'Assignment not found or payment already received' });
        }

        const { wage_rate, title, work_giver_id } = assignmentInfo[0];
        const actualAmount = amountReceived !== undefined ? parseFloat(amountReceived) : parseFloat(wage_rate);

        // Update payment status
        await db.query(`
            UPDATE Assignments 
            SET payment_status = 'Received' 
            WHERE id = ?
        `, [assignmentId]);

        // Set total_earnings to this payment (latest job only, not cumulative)
        await db.query(`
            INSERT INTO Workers (user_id, total_earnings) 
            VALUES (?, ?) 
            ON DUPLICATE KEY UPDATE total_earnings = ?
        `, [req.user.id, actualAmount, actualAmount]);

        // Notify work giver
        await db.query(`
            INSERT INTO Notifications (user_id, title, message)
            VALUES (?, 'Payment Confirmed', ?)
        `, [work_giver_id, `The worker has confirmed receiving payment for the completed job '${title}'.`]);

        await db.query('COMMIT');
        res.json({ message: 'Payment confirmed successfully' });

    } catch (err) {
        await db.query('ROLLBACK');
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};
