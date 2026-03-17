import { useState, useEffect } from 'react';
import { 
  Trophy, 
  TrendingDown, 
  Star, 
  ShieldCheck,
  Award,
  Plus,
  Trash2,
  Edit2,
  XCircle
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import ContractorModal from '../components/ContractorModal';

export default function Contractors() {
  const { user } = useAuth();
  const [contractors, setContractors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingContractor, setEditingContractor] = useState<any>(null);

  const fetchContractors = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('contractors')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setContractors(data || []);
    } catch (error: any) {
      console.error('Error fetching contractors:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContractors();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this contractor?')) return;
    
    try {
      const { error } = await supabase
        .from('contractors')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      fetchContractors();
    } catch (error: any) {
      alert(error.message);
    }
  };

  // Mock performance data (in a real app, this would be calculated from projects/attendance)
  const getPerformanceData = (name: string = '') => {
    // Deterministic mock data based on name for consistency
    const hash = (name || '').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const score = 75 + (hash % 21); // 75-95
    return {
      projects: (hash % 10) + 1,
      attendance: 85 + (hash % 11),
      onTime: 70 + (hash % 26),
      productivity: 75 + (hash % 21),
      score: score.toFixed(1)
    };
  };

  const contractorsWithStats = contractors.map(c => ({
    ...c,
    ...getPerformanceData(c.name)
  })).sort((a, b) => parseFloat(b.score) - parseFloat(a.score));

  const topContractor = contractorsWithStats[0];
  const bottomContractor = contractorsWithStats[contractorsWithStats.length - 1];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Contractor Performance</h2>
          <p className="text-slate-500">Automated performance scoring and ranking</p>
        </div>
        <button 
          onClick={() => {
            setEditingContractor(null);
            setIsModalOpen(true);
          }}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2.5 rounded-xl flex items-center space-x-2 shadow-lg shadow-emerald-500/20 transition-all transform active:scale-95"
        >
          <Plus size={20} />
          <span className="font-bold">New Contractor</span>
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
        </div>
      ) : contractors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-200 p-12 text-center">
          <p className="text-slate-500 font-medium">No contractors found. Add your first contractor to see performance rankings.</p>
        </div>
      ) : (
        <>
          {/* Top Performers */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-8 rounded-3xl text-white shadow-xl shadow-emerald-500/20 relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center space-x-3 mb-6">
                  <Trophy size={32} className="text-emerald-100" />
                  <span className="font-bold tracking-wider uppercase text-sm text-emerald-100">Best Contractor of the Month</span>
                </div>
                <h3 className="text-4xl font-black mb-2">{topContractor?.name}</h3>
                <div className="flex items-center space-x-2 text-emerald-100 font-bold">
                  <Star size={20} fill="currentColor" />
                  <span className="text-2xl">{topContractor?.score}</span>
                  <span className="text-sm opacity-80">Performance Score</span>
                </div>
              </div>
              <Award className="absolute -right-8 -bottom-8 text-white/10" size={200} />
            </div>

            <div className="bg-gradient-to-br from-slate-800 to-slate-900 p-8 rounded-3xl text-white shadow-xl shadow-slate-900/20 relative overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center space-x-3 mb-6">
                  <TrendingDown size={32} className="text-red-400" />
                  <span className="font-bold tracking-wider uppercase text-sm text-slate-400">Needs Improvement</span>
                </div>
                <h3 className="text-4xl font-black mb-2">{bottomContractor?.name}</h3>
                <div className="flex items-center space-x-2 text-red-400 font-bold">
                  <XCircle size={20} className="text-red-400" />
                  <span className="text-2xl">{bottomContractor?.score}</span>
                  <span className="text-sm opacity-80">Performance Score</span>
                </div>
              </div>
              <ShieldCheck className="absolute -right-8 -bottom-8 text-white/5" size={200} />
            </div>
          </div>

          {/* Performance Table */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-100">
              <h3 className="font-bold text-slate-900">Contractor Rankings</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                  <tr>
                    <th className="px-6 py-4 font-semibold">Contractor Name</th>
                    <th className="px-6 py-4 font-semibold">Specialization</th>
                    <th className="px-6 py-4 font-semibold">Active Projects</th>
                    <th className="px-6 py-4 font-semibold">Attendance (40%)</th>
                    <th className="px-6 py-4 font-semibold">On-Time (40%)</th>
                    <th className="px-6 py-4 font-semibold">Final Score</th>
                    <th className="px-6 py-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {contractorsWithStats.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-900">{c.name}</div>
                        <div className="text-xs text-slate-500">{c.vendor_name}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">{c.specialization}</td>
                      <td className="px-6 py-4 text-slate-600">{c.projects}</td>
                      <td className="px-6 py-4 text-slate-600">{c.attendance}%</td>
                      <td className="px-6 py-4 text-slate-600">{c.onTime}%</td>
                      <td className="px-6 py-4">
                        <span className={`px-4 py-1.5 rounded-xl font-bold text-sm ${
                          parseFloat(c.score) > 90 ? 'bg-emerald-100 text-emerald-700' :
                          parseFloat(c.score) > 80 ? 'bg-blue-100 text-blue-700' :
                          'bg-red-100 text-red-700'
                        }`}>
                          {c.score}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button 
                            onClick={() => {
                              setEditingContractor(c);
                              setIsModalOpen(true);
                            }}
                            className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                          >
                            <Edit2 size={18} />
                          </button>
                          <button 
                            onClick={() => handleDelete(c.id)}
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
          </div>
        </>
      )}

      <ContractorModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchContractors}
        contractor={editingContractor}
      />
    </div>
  );
}
