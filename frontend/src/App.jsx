import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

// --- LAYOUTS ---
import AdminLayout from "./layouts/AdminLayout";
import StaffLayout from "./layouts/StaffLayout";
import StudentLayout from "./layouts/StudentLayout";

// --- AUTH ---
import Login from "./pages/Auth/Login";
import ForgotPassword from "./pages/Auth/ForgotPassword";
import ChangePassword from "./pages/Auth/ChangePassword";

// --- ADMIN DASHBOARD ---
import DashboardHome from "./pages/Admin/Dashboard/DashboardHome";

// --- STAFF DASHBOARD ---
import StaffDashboard from "./pages/Staff/Dashboard/DashboardHome";

// --- STUDENT DASHBOARD ---
import StudentDashboard from "./pages/Student/Dashboard/DashboardHome";

// --- ADMIN FEATURES ---
import ClassManager from "./pages/Admin/Academics/ClassManager";
import SectionManager from "./pages/Admin/Academics/SectionManager";
import RegisterStudent from "./pages/Admin/Students/RegisterStudent";
import StudentList from "./pages/Admin/Students/StudentList";
import EditStudent from "./pages/Admin/Students/EditStudent";
import ViewStudent from "./pages/Admin/Students/ViewStudent";
import StudentAttendance from "./pages/Admin/Students/StudentAttendance";
import ActivityList from "./pages/Admin/Activities/ActivityList";

// --- STAFF MANAGEMENT ---
import AddStaff from "./pages/Admin/Staff/AddStaff";
import StaffList from "./pages/Admin/Staff/StaffList";
import ViewStaff from "./pages/Admin/Staff/ViewStaff";
import EditStaff from "./pages/Admin/Staff/EditStaff";
import MarkStaffAttendance from "./pages/Admin/Staff/MarkStaffAttendance";
import StaffAttendanceList from "./pages/Admin/Staff/StaffAttendanceList";
import AdminStaffSalary from "./pages/Admin/Staff/AdminStaffSalary";
import AdminSalaryHistory from "./pages/Admin/Staff/AdminSalaryHistory";

// --- FEE MODULE ---
import FeeStructure from "./pages/Admin/FeeModule/FeeStructure";
import ChallanGenerator from "./pages/Admin/FeeModule/ChallanGenerator";
import FeeSummary from "./pages/Admin/FeeModule/FeeSummary";
import PaymentStatus from "./pages/Admin/FeeModule/PaymentStatus";

// --- STUDENT FEATURES ---
import StudentViewProfile from "./pages/Student/Profile/ViewProfile";
import StudentEditProfile from "./pages/Student/Profile/EditProfile";
import Attendance from "./pages/Student/Attendance/Attendance";
import FeeStatus from "./pages/Student/Fees/FeeStatus";
import DownloadChallan from "./pages/Student/Fees/downloadChallan";
import Classroom from "./pages/Student/Academics/Classroom";

// --- STAFF FEATURES ---
import StaffViewProfile from "./pages/Staff/Profile/ViewProfile";
import StaffEditProfile from "./pages/Staff/Profile/EditProfile";
import SectionList from "./pages/Staff/Sections/SectionList";
import StudentListStaff from "./pages/Staff/Students/StudentList";
import Salary from "./pages/Staff/Salary/Salary";
import MarkAttendance from "./pages/Staff/Students/MarkAttendance";
import StudentAttendanceList from "./pages/Staff/Students/AttendanceList";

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

          {/* AUTH */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* ADMIN MODULE */}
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

            {/* Students */}
            <Route path="students/register" element={<RegisterStudent />} />
            <Route path="students/list" element={<StudentList />} />
            <Route path="students/view/:id" element={<ViewStudent />} />
            <Route path="students/edit/:id" element={<EditStudent />} />
            <Route path="students/attendance" element={<StudentAttendance />} />

            {/* Staff Management */}
            <Route path="staff/add" element={<AddStaff />} />
            <Route path="staff/manage" element={<StaffList />} />
            <Route path="staff/view/:id" element={<ViewStaff />} />
            <Route path="staff/edit/:id" element={<EditStaff />} />
            <Route path="staff/attendance" element={<MarkStaffAttendance />} />
            <Route path="staff/attendance-list" element={<StaffAttendanceList />} />
            <Route path="staff/salary" element={<AdminStaffSalary />} />
            <Route path="staff/salary/history" element={<AdminSalaryHistory />} />

            {/* Fee Management */}
            <Route path="fee/structure" element={<FeeStructure />} />
            <Route path="fee/challan" element={<ChallanGenerator />} />
            <Route path="fee/payment-status" element={<PaymentStatus />} />
            <Route path="fee/summary" element={<FeeSummary />} />
          </Route>

          {/* STAFF MODULE */}
          <Route path="/staff" element={<StaffLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />

            {/* Dashboard */}
            <Route path="dashboard" element={<StaffDashboard />} />
            <Route path="profile" element={<StaffViewProfile />} />
            <Route path="profile/edit" element={<StaffEditProfile />} />
            <Route path="sections" element={<SectionList />} />
            <Route path="students" element={<StudentListStaff />} />
            <Route path="students/attendance" element={<MarkAttendance />} />
            <Route path="students/attendance-list" element={<StudentAttendanceList />} />
            <Route path="salary" element={<Salary />} />
          </Route>

          {/* STUDENT MODULE */}
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="change-password" element={<ChangePassword />} />

            {/* Academics */}
            <Route path="classroom" element={<Classroom />} />

            {/* Profile */}
            <Route path="profile" element={<StudentViewProfile />} />
            <Route path="profile/edit" element={<StudentEditProfile />} />

            {/* Attendance */}
            <Route path="attendance" element={<Attendance />} />

            {/* Fee */}
            <Route path="fee/status" element={<FeeStatus />} />
            <Route path="fee/challan" element={<DownloadChallan />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;