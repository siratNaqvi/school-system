import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

// Layouts
import AdminLayout from "./layouts/AdminLayout";
import StaffLayout from "./layouts/StaffLayout";
import StudentLayout from "./layouts/StudentLayout";


// Dashboards
import AdminDashboard from "./pages/Admin/Dashboard/DashboardHome";
import StaffDashboard from "./pages/Staff/Dashboard/DashboardHome";
import StudentDashboard from "./pages/Student/Dashboard/DashboardHome";
import RegisterStudent from "./pages/Admin/Students/RegisterStudent.jsx";
import StudentList from "./pages/Admin/Students/StudentList.jsx";
import ViewStudent from "./pages/Admin/Students/ViewStudent.jsx";
import EditStudent from "./pages/Admin/Students/EditStudent.jsx";
import ClassManager from "./pages/Admin/Academics/ClassManager.jsx";
import SectionManager from "./pages/Admin/Academics/SectionManager.jsx";

// Auth
import Login from "./pages/Auth/Login";

// Dummy Pages
import DummyPage from "./pages/DummyPage";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Auth */}
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Admin */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="classes" element={< ClassManager />} />
            <Route path="classes/add" element={<DummyPage title="Add Class" />} />
            <Route path="sections" element={< SectionManager />} />
            <Route path="sections/add" element={<DummyPage title="Add Section" />} />
            <Route path="staff/add" element={<DummyPage title="Add Staff" />} />
            <Route path="staff/manage" element={<DummyPage title="Manage Staff" />} />
            <Route path="staff/attendance" element={<DummyPage title="Staff Attendance" />} />
            <Route path="staff/salary" element={<DummyPage title="Salary Records" />} />
            <Route path="students/register" element={<RegisterStudent />} />
            <Route path="students/list" element={<StudentList />} />
            <Route path="students/view/:id" element={<ViewStudent />} />
            <Route path="students/edit/:id" element={<EditStudent />} />
            <Route path="students/attendance" element={<DummyPage title="Student Attendance" />} />
            <Route path="fee/monthly" element={<DummyPage title="Monthly Fee" />} />
            <Route path="fee/challan" element={<DummyPage title="Challan Generation" />} />
            <Route path="fee/summary" element={<DummyPage title="Fee Summary Report" />} />
          </Route>

          {/* Staff */}
          <Route path="/staff" element={<StaffLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<StaffDashboard />} />
            <Route path="profile" element={<DummyPage title="View Profile" />} />
            <Route path="profile/edit" element={<DummyPage title="Edit Profile" />} />
            <Route path="sections" element={<DummyPage title="Manage Sections" />} />
            <Route path="sections/add" element={<DummyPage title="Add Section" />} />
            <Route path="students" element={<DummyPage title="Student List" />} />
            <Route path="students/attendance" element={<DummyPage title="Take Attendance" />} />
          </Route>

          {/* Student */}
          <Route path="/student" element={<StudentLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<StudentDashboard />} />
            <Route path="profile" element={<DummyPage title="View Profile" />} />
            <Route path="profile/edit" element={<DummyPage title="Edit Profile" />} />
            <Route path="courses" element={<DummyPage title="Courses" />} />
            <Route path="attendance" element={<DummyPage title="Attendance" />} />
            <Route path="fee" element={<DummyPage title="Fee Status" />} />
            <Route path="challan" element={<DummyPage title="Download Challan" />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;