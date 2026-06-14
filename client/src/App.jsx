import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import WorkerDashboard from './pages/worker/WorkerDashboard';
import WorkerProfile from './pages/worker/WorkerProfile';
import SavedJobs from './pages/worker/SavedJobs';
import WorkerReviews from './pages/worker/WorkerReviews';
import WorkerNotifications from './pages/worker/WorkerNotifications';
import BrowseJobs from './pages/worker/BrowseJobs';
import WorkGiverDashboard from './pages/workgiver/WorkGiverDashboard';
import PostJob from './pages/workgiver/PostJob';
import ManageApplicants from './pages/workgiver/ManageApplicants';
import WorkGiverSettings from './pages/workgiver/WorkGiverSettings';
import EmployerGuide from './pages/workgiver/EmployerGuide';
import WorkGiverNotifications from './pages/workgiver/WorkGiverNotifications';
import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboard from './pages/admin/AdminDashboard';
import VerificationRequests from './pages/admin/VerificationRequests';
function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/worker/dashboard" element={<WorkerDashboard />} />
        <Route path="/worker/profile" element={<WorkerProfile />} />
        <Route path="/worker/saved-jobs" element={<SavedJobs />} />
        <Route path="/worker/reviews" element={<WorkerReviews />} />
        <Route path="/worker/notifications" element={<WorkerNotifications />} />
        <Route path="/worker/jobs" element={<BrowseJobs />} />
        <Route path="/workgiver/dashboard" element={<WorkGiverDashboard />} />
        <Route path="/workgiver/post-job" element={<PostJob />} />
        <Route path="/workgiver/applicants" element={<ManageApplicants />} />
        <Route path="/workgiver/settings" element={<WorkGiverSettings />} />
        <Route path="/workgiver/guide" element={<EmployerGuide />} />
        <Route path="/workgiver/notifications" element={<WorkGiverNotifications />} />
        
        {/* Admin Routes */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="verifications" element={<VerificationRequests />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
