import { useEffect, useState } from "react";
import axiosClient from "../../../api/axiosClient.js";
import { BookOpen, Users, School, Layers } from "lucide-react";

export default function SectionList() {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSections = async () => {
    setLoading(true);
    try {
      const res = await axiosClient.get("/staff/sections");
      // Handle both response formats
      const sectionsData = res.data.sections || res.data || [];
      setSections(sectionsData);
    } catch (err) {
      console.error("Failed to fetch sections", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const totalStudents = sections.reduce((sum, sec) => sum + (sec.student_count || 0), 0);

  // Loading State
  if (loading) {
    return (
      <div className="max-w-6xl mx-auto pb-12 animate-pulse font-sans p-6">
        <div className="mb-8">
          <div className="h-8 w-48 bg-slate-200 rounded mb-2"></div>
          <div className="h-4 w-64 bg-slate-200 rounded"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-200 rounded-2xl"></div>
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-64 bg-slate-200 rounded-2xl"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pb-12 font-sans text-slate-800 p-6 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">My Sections</h1>
        <p className="text-slate-500 mt-1">
          Classes and sections you're assigned to teach
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-white rounded-xl shadow-sm">
              <Layers size={24} className="text-blue-600"/>
            </div>
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              Total Sections
            </span>
          </div>
          <p className="text-4xl font-bold text-blue-700">{sections.length}</p>
          <p className="text-sm text-blue-600 mt-2">Sections assigned to you</p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-white rounded-xl shadow-sm">
              <Users size={24} className="text-green-600"/>
            </div>
            <span className="text-xs font-bold text-green-600 uppercase tracking-wider">
              Total Students
            </span>
          </div>
          <p className="text-4xl font-bold text-green-700">{totalStudents}</p>
          <p className="text-sm text-green-600 mt-2">Students across all sections</p>
        </div>
      </div>

      {/* Sections Grid */}
      {sections.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sections.map((section) => (
            <div
              key={section.id}
              className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-blue-200 transition-all group"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="p-3 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl group-hover:from-blue-100 group-hover:to-indigo-100 transition">
                  <BookOpen size={24} className="text-blue-600" />
                </div>
              </div>

              {/* Section Name */}
              <h3 className="text-xl font-bold text-slate-900 mb-2">
                {section.full_name || `${section.school_class} - ${section.name}`}
              </h3>

              {/* Details */}
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <School size={16} className="text-slate-400" />
                    <span>Class</span>
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    {section.school_class}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Layers size={16} className="text-slate-400" />
                    <span>Section</span>
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    {section.name}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Users size={16} className="text-slate-400" />
                    <span>Students</span>
                  </div>
                  <span className="inline-flex items-center px-2.5 py-1 bg-green-100 text-green-700 text-xs font-bold rounded-full">
                    {section.student_count || 0}
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-4 pt-4 border-t border-slate-100">
                <p className="text-xs text-slate-500 text-center">
                  Section details
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen size={40} className="text-slate-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-900 mb-2">No Sections Assigned</h3>
          <p className="text-slate-500 max-w-md mx-auto">
            You don't have any sections assigned yet. Please contact the administration if you believe this is an error.
          </p>
        </div>
      )}

      {/* Additional Info */}
      {sections.length > 0 && (
        <div className="mt-8 p-6 bg-blue-50 border border-blue-100 rounded-2xl">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <School size={20} className="text-blue-600" />
            </div>
            <div>
              <h4 className="font-bold text-blue-900 mb-1">Your Assigned Sections</h4>
              <p className="text-sm text-blue-700">
                These are all the sections you're currently assigned to teach. You can view students and mark attendance for these sections from the "Students" menu.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}