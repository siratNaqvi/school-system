import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

// --- LAYOUTS ---
import AdminLayout from "./layouts/AdminLayout";
import StaffLayout from "./layouts/StaffLayout";
import StudentLayout from "./layouts/StudentLayout";

// --- PAGES ---
import Login from "./pages/Auth/Login";
import ForgotPassword from "./pages/Auth/ForgotPassword"; // New Route
import ChangePassword from "./pages/Auth/ChangePassword";
import DashboardHome from "./pages/Admin/Dashboard/DashboardHome";
import StaffDashboard from "./pages/Staff/Dashboard/DashboardHome";
import StudentDashboard from "./pages/Student/Dashboard/DashboardHome";

// --- ADMIN FEATURES ---
import ClassManager from "./pages/Admin/Academics/ClassManager";
import SectionManager from "./pages/Admin/Academics/SectionManager";
import RegisterStudent from "./pages/Admin/Students/RegisterStudent";
import StudentList from "./pages/Admin/Students/StudentList";
import EditStudent from "./pages/Admin/Students/EditStudent";
import ViewStudent from "./pages/Admin/Students/ViewStudent";
import ActivityList from "./pages/Admin/Activities/ActivityList";

// --- STAFF MANAGEMENT ---
import AddStaff from "./pages/Admin/Staff/AddStaff"; 

// --- FEE MODULE ---
import FeeStructure from "./pages/Admin/FeeModule/FeeStructure";
import ChallanGenerator from "./pages/Admin/FeeModule/ChallanGenerator";
import FeeSummary from "./pages/Admin/FeeModule/FeeSummary";
// --- STUDENT FEATURES ---
import ViewProfile from "./pages/Student/Profile/ViewProfile";
import EditProfile from "./pages/Student/Profile/EditProfile";
import Attendance from "./pages/Student/Attendance/Attendance";
import FeeStatus from "./pages/Student/Fees/FeeStatus";
import DownloadChallan from "./pages/Student/Fees/downloadChallan";
import Classroom from "./pages/Student/Academics/Classroom"; // ✅ Added Import

// --- DUMMY PAGE (For incomplete features) ---
const DummyPage = ({ title }) => (
  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
    <h1 className="text-2xl font-bold text-gray-800 mb-4">{title}</h1>
    <p className="text-gray-500">This module is currently under development.</p>
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* --- AUTHENTICATION --- */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} /> {/* New Route Added */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* --- ADMIN MODULE --- */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardHome />} />
            <Route path="activities" element={<ActivityList />} />
            
            <Route path="change-password" element={<ChangePassword />} />

            {/* Classes */}
            <Route path="classes" element={<ClassManager />} />
            <Route path="classes/add" element={<ClassManager />} />
            
            {/* Sections */}
            <Route path="sections" element={<SectionManager />} />
            <Route path="sections/add" element={<SectionManager />} />
            
            {/* Student Management */}
            <Route path="students/register" element={<RegisterStudent />} />
            <Route path="students/list" element={<StudentList />} />
            <Route path="students/view/:id" element={<ViewStudent />} />
            <Route path="students/edit/:id" element={<EditStudent />} />
            <Route path="students/attendance" element={<DummyPage title="Student Attendance" />} />
            
            {/* Staff Management */}
            <Route path="staff/add" element={<AddStaff />} />
            <Route path="staff/add" element={<DummyPage title="Add Staff" />} />
            <Route path="staff/manage" element={<DummyPage title="Manage Staff" />} />
            <Route path="staff/attendance" element={<DummyPage title="Staff Attendance" />} />
            <Route path="staff/salary" element={<DummyPage title="Salary Records" />} />
            
            {/* Fee Management */}
            <Route path="fee/monthly" element={<FeeStructure />} />
            <Route path="fee/challan" element={<ChallanGenerator />} />
            <Route path="fee/summary" element={<FeeSummary />} />
            <Route path="fee/monthly" element={<DummyPage title="Monthly Fee" />} />
            <Route path="fee/challan" element={<DummyPage title="Challan Generation" />} />
            <Route path="fee/summary" element={<DummyPage title="Fee Summary Report" />} />
          </Route>

          {/* --- STAFF MODULE --- */}
          <Route path="/staff" element={<StaffLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<StaffDashboard />} />
            
            <Route path="change-password" element={<ChangePassword />} />

            <Route path="profile" element={<DummyPage title="View Profile" />} />
            <Route path="profile/edit" element={<DummyPage title="Edit Profile" />} />
            <Route path="sections" element={<DummyPage title="Manage Sections" />} />
            <Route path="sections/add" element={<DummyPage title="Add Section" />} />
            <Route path="students" element={<DummyPage title="Student List" />} />
            <Route path="students/attendance" element={<DummyPage title="Take Attendance" />} />
          </Route>

          {/* --- STUDENT MODULE --- */}
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            
            <Route path="change-password" element={<ChangePassword />} />

            <Route path="profile" element={<DummyPage title="View Profile" />} />
            <Route path="profile/edit" element={<DummyPage title="Edit Profile" />} />
            <Route path="courses" element={<DummyPage title="Courses" />} />
            <Route path="attendance" element={<DummyPage title="Attendance" />} />
            <Route path="fee" element={<DummyPage title="Fee Status" />} />
            <Route path="challan" element={<DummyPage title="Download Challan" />} />

            {/* Academics */}
            <Route path="classroom" element={<Classroom />} /> {/* ✅ New Route */}

            {/* Profile */}
            <Route path="profile" element={<ViewProfile />} />
            <Route path="profile/edit" element={<EditProfile />} />

            {/* Attendance */}
            <Route path="attendance" element={<Attendance />} />

            {/* Fee */}
            <Route path="fee/status" element={<FeeStatus />} />
            <Route path="fee/challan" element={<DownloadChallan />} />
          </Route>

          {/* 404 Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;