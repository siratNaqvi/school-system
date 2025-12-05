import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import axiosClient from "../../../api/axiosClient.js";
import { ArrowLeft, RefreshCw } from "lucide-react";

export default function ActivityList() {
  const navigate = useNavigate();
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchActivities = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axiosClient.get("/admin/activities");
      setActivities(res.data.activities || []);
    } catch (err) {
      console.error("Failed to fetch activities", err);
      setError("Failed to load activities. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchActivities();
  }, [fetchActivities]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate("/admin/dashboard")}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
            title="Back"
          >
            <ArrowLeft size={20} className="text-slate-600" />
          </button>
          <div className="h-8 w-48 bg-slate-200 rounded-lg animate-pulse"></div>
        </div>
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
          <div className="space-y-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-16 bg-slate-100 rounded-lg animate-pulse"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto pb-12 font-sans text-slate-800">
      {/* --- HEADER --- */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate("/admin/dashboard")}
          className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
          title="Back to Dashboard"
        >
          <ArrowLeft size={20} className="text-slate-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">All Activities</h1>
          <p className="text-slate-500 mt-1">Complete history of system activities</p>
        </div>
        <div className="ml-auto">
          <button
            onClick={fetchActivities}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
            title="Refresh"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>
      </div>

      {/* --- ERROR MESSAGE --- */}
      {error && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* --- ACTIVITIES LIST --- */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        {activities.length === 0 ? (
          <div className="p-12 text-center">
            <div className="text-slate-400 mb-2">
              <div className="text-5xl mb-2">📭</div>
              <p className="text-lg font-medium">No activities found</p>
              <p className="text-sm mt-1">Activities will appear here as they happen</p>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-slate-50">
            {activities.map((activity, idx) => (
              <div
                key={activity.id || idx}
                className="p-6 flex items-center gap-4 hover:bg-slate-50 transition-colors group cursor-pointer border-l-4 border-l-transparent hover:border-l-indigo-500"
              >
                {/* Activity Icon */}
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-lg ${
                    activity.color || 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {activity.title.charAt(0).toUpperCase()}
                </div>

                {/* Activity Details */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800">{activity.title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{activity.description}</p>
                </div>

                {/* Activity Time */}
                <span className="text-xs font-medium text-slate-400 whitespace-nowrap flex-shrink-0">
                  {activity.time}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* --- FOOTER INFO --- */}
      <div className="mt-6 text-center text-sm text-slate-500">
        Showing {activities.length} activit{activities.length !== 1 ? 'ies' : 'y'}
      </div>
    </div>
  );
}
