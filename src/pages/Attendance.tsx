import { useState, useEffect } from 'react';
import { 
  Users, 
  CheckCircle2, 
  Clock,
  Plus,
  Trash2,
  Edit2,
  Search,
  Calendar
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import AttendanceModal from '../components/AttendanceModal';

export default function Attendance() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date().toLocaleDateString('en-CA'));
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAttendance, setEditingAttendance] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchAttendance = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('attendance')
        .select(`
          *,
          projects (
            name
          )
        `)
        .eq('date', selectedDate)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setAttendanceRecords(data || []);
    } catch (error: any) {
      console.error('Error fetching attendance:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [user, selectedDate]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this attendance record?')) return;
    
    try {
      const { error } = await supabase
        .from('attendance')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      fetchAttendance();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const filteredRecords = attendanceRecords.filter(record => 
    record.projects?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    planned: attendanceRecords.reduce((acc, curr) => acc + curr.planned_manpower, 0),
    present: attendanceRecords.reduce((acc, curr) => acc + curr.present_manpower, 0),
    avgDiscipline: attendanceRecords.length > 0 
      ? (attendanceRecords.reduce((acc, curr) => acc + curr.discipline_score, 0) / attendanceRecords.length).toFixed(1)
      : 0,
    avgPunctuality: attendanceRecords.length > 0
      ? (attendanceRecords.reduce((acc, curr) => acc + curr.punctuality_score, 0) / attendanceRecords.length).toFixed(1)
      : 0
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Workforce Attendance</h2>
          <p className="text-slate-500">Daily attendance book for all engineering projects</p>
        </div>
        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2 outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
            />
          </div>
          <button 
            onClick={() => {
              setEditingAttendance(null);
              setIsModalOpen(true);
            }}
            className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl flex items-center space-x-2 shadow-lg shadow-emerald-500/20 transition-all transform active:scale-95 whitespace-nowrap"
          >
            <Plus size={20} />
            <span className="font-bold">Mark Attendance</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-2">
            <Users className="text-blue-500" size={20} />
            <span className="text-slate-500 font-medium">Total Workforce</span>
          </div>
          <h3 className="text-3xl font-bold text-slate-900">{stats.present} / {stats.planned}</h3>
          <p className="text-xs text-slate-400 mt-1">Present vs Planned</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-2">
            <CheckCircle2 className="text-emerald-500" size={20} />
            <span className="text-slate-500 font-medium">Avg Discipline</span>
          </div>
          <h3 className="text-3xl font-bold text-slate-900">{stats.avgDiscipline}%</h3>
          <p className="text-xs text-slate-400 mt-1">Overall score today</p>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex items-center space-x-3 mb-2">
            <Clock className="text-orange-500" size={20} />
            <span className="text-slate-500 font-medium">Avg Punctuality</span>
          </div>
          <h3 className="text-3xl font-bold text-slate-900">{stats.avgPunctuality}%</h3>
          <p className="text-xs text-slate-400 mt-1">On-time arrival score</p>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input 
          type="text"
          placeholder="Search projects..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500 transition-all shadow-sm"
        />
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="p-12 text-center text-slate-500 font-medium">
            No attendance records found for this date.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-semibold">Project</th>
                  <th className="px-6 py-4 font-semibold">Planned</th>
                  <th className="px-6 py-4 font-semibold">Present</th>
                  <th className="px-6 py-4 font-semibold">Absent</th>
                  <th className="px-6 py-4 font-semibold">Late</th>
                  <th className="px-6 py-4 font-semibold">Discipline</th>
                  <th className="px-6 py-4 font-semibold">Punctuality</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRecords.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 font-medium text-slate-900">{row.projects?.name}</td>
                    <td className="px-6 py-4 text-slate-600">{row.planned_manpower}</td>
                    <td className="px-6 py-4 text-emerald-600 font-semibold">{row.present_manpower}</td>
                    <td className="px-6 py-4 text-red-600 font-semibold">{row.absent_manpower}</td>
                    <td className="px-6 py-4 text-orange-600 font-semibold">{row.late_manpower}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden min-w-[60px]">
                          <div 
                            className={`h-full rounded-full ${row.discipline_score > 90 ? 'bg-emerald-500' : row.discipline_score > 75 ? 'bg-orange-500' : 'bg-red-500'}`}
                            style={{ width: `${row.discipline_score}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-600">{row.discipline_score}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-2">
                        <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden min-w-[60px]">
                          <div 
                            className={`h-full rounded-full ${row.punctuality_score > 90 ? 'bg-emerald-500' : row.punctuality_score > 75 ? 'bg-orange-500' : 'bg-red-500'}`}
                            style={{ width: `${row.punctuality_score}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-slate-600">{row.punctuality_score}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setEditingAttendance(row);
                            setIsModalOpen(true);
                          }}
                          className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(row.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AttendanceModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchAttendance}
        attendance={editingAttendance}
      />
    </div>
  );
}
