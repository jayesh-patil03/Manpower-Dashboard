import { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

interface AttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  attendance?: any;
}

export default function AttendanceModal({ isOpen, onClose, onSuccess, attendance }: AttendanceModalProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    project_id: '',
    date: new Date().toLocaleDateString('en-CA'),
    planned_manpower: 0,
    present_manpower: 0,
    absent_manpower: 0,
    late_manpower: 0,
    discipline_score: 100,
    punctuality_score: 100,
    remarks: ''
  });

  useEffect(() => {
    if (isOpen) {
      fetchProjects();
      if (attendance) {
        setFormData({
          project_id: attendance.project_id,
          date: attendance.date,
          planned_manpower: attendance.planned_manpower,
          present_manpower: attendance.present_manpower,
          absent_manpower: attendance.absent_manpower,
          late_manpower: attendance.late_manpower,
          discipline_score: attendance.discipline_score,
          punctuality_score: attendance.punctuality_score,
          remarks: attendance.remarks || ''
        });
      } else {
        setFormData({
          project_id: '',
          date: new Date().toISOString().split('T')[0],
          planned_manpower: 0,
          present_manpower: 0,
          absent_manpower: 0,
          late_manpower: 0,
          discipline_score: 100,
          punctuality_score: 100,
          remarks: ''
        });
      }
    }
  }, [isOpen, attendance]);

  const fetchProjects = async () => {
    try {
      const { data, error } = await supabase
        .from('projects')
        .select('id, name')
        .order('name');
      if (error) throw error;
      setProjects(data || []);
    } catch (error: any) {
      console.error('Error fetching projects:', error.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      if (attendance) {
        const { error } = await supabase
          .from('attendance')
          .update({
            ...formData,
            updated_at: new Date().toISOString()
          })
          .eq('id', attendance.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('attendance')
          .insert([{
            ...formData,
            user_id: user.id
          }]);
        if (error) throw error;
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <h3 className="text-xl font-bold text-slate-900">
            {attendance ? 'Edit Attendance' : 'Mark Attendance'}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-slate-200 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Project</label>
              <select
                required
                value={formData.project_id}
                onChange={(e) => setFormData({ ...formData, project_id: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              >
                <option value="">Select Project</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Date</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Planned Manpower</label>
              <input
                type="number"
                required
                min="0"
                value={formData.planned_manpower}
                onChange={(e) => setFormData({ ...formData, planned_manpower: parseInt(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Present Manpower</label>
              <input
                type="number"
                required
                min="0"
                value={formData.present_manpower}
                onChange={(e) => setFormData({ ...formData, present_manpower: parseInt(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Absent Manpower</label>
              <input
                type="number"
                required
                min="0"
                value={formData.absent_manpower}
                onChange={(e) => setFormData({ ...formData, absent_manpower: parseInt(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Late Manpower</label>
              <input
                type="number"
                required
                min="0"
                value={formData.late_manpower}
                onChange={(e) => setFormData({ ...formData, late_manpower: parseInt(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Discipline Score (%)</label>
              <input
                type="number"
                required
                min="0"
                max="100"
                value={formData.discipline_score}
                onChange={(e) => setFormData({ ...formData, discipline_score: parseInt(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-bold text-slate-700">Punctuality Score (%)</label>
              <input
                type="number"
                required
                min="0"
                max="100"
                value={formData.punctuality_score}
                onChange={(e) => setFormData({ ...formData, punctuality_score: parseInt(e.target.value) })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-slate-700">Remarks</label>
            <textarea
              value={formData.remarks}
              onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 outline-none focus:ring-2 focus:ring-emerald-500 transition-all h-24 resize-none"
              placeholder="Any specific observations..."
            />
          </div>

          <div className="flex space-x-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 px-6 py-3 bg-emerald-500 text-white font-bold rounded-xl hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <span>{attendance ? 'Update Attendance' : 'Save Attendance'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
