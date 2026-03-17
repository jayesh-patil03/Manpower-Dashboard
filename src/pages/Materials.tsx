import { useState, useEffect } from 'react';
import { 
  Package, 
  Truck, 
  AlertTriangle, 
  CheckCircle2,
  Search,
  Plus,
  Trash2,
  Edit2
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import MaterialModal from '../components/MaterialModal';

export default function Materials() {
  const { user } = useAuth();
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const fetchMaterials = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('materials')
        .select(`
          *,
          projects (
            name
          )
        `)
        .order('planned_date', { ascending: true });
      
      if (error) throw error;
      setMaterials(data || []);
    } catch (error: any) {
      console.error('Error fetching materials:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterials();
  }, [user]);

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this delivery record?')) return;
    
    try {
      const { error } = await supabase
        .from('materials')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      fetchMaterials();
    } catch (error: any) {
      alert(error.message);
    }
  };

  const filteredMaterials = materials.filter(m => 
    m.item_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    m.projects?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = {
    total: materials.length,
    onTime: materials.filter(m => m.status === 'On Time').length,
    delayed: materials.filter(m => m.status === 'Delayed').length,
    percentOnTime: materials.length > 0 
      ? Math.round((materials.filter(m => m.status === 'On Time').length / materials.length) * 100)
      : 0
  };

  const calculateDelay = (planned: string, actual: string | null) => {
    if (!actual) return '-';
    const p = new Date(planned);
    const a = new Date(actual);
    const diff = Math.ceil((a.getTime() - p.getTime()) / (1000 * 60 * 60 * 24));
    return diff > 0 ? `${diff} days` : '0 days';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Material Delivery Tracking</h2>
          <p className="text-slate-500">Monitor supply chain and delivery schedules</p>
        </div>
        <button 
          onClick={() => {
            setEditingMaterial(null);
            setIsModalOpen(true);
          }}
          className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-xl flex items-center space-x-2 shadow-lg shadow-emerald-500/20 transition-all transform active:scale-95"
        >
          <Plus size={20} />
          <span className="font-bold">Add Delivery</span>
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-blue-100">
            <Package className="text-blue-600" size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Total Shipments</p>
            <h3 className="text-2xl font-bold text-slate-900">{stats.total}</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-emerald-100">
            <CheckCircle2 className="text-emerald-600" size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">On-Time Delivery</p>
            <h3 className="text-2xl font-bold text-slate-900">{stats.percentOnTime}%</h3>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4">
          <div className="p-3 rounded-xl bg-red-100">
            <AlertTriangle className="text-red-600" size={24} />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">Critical Delays</p>
            <h3 className="text-2xl font-bold text-slate-900">{stats.delayed}</h3>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              placeholder="Search items..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Truck size={20} className="text-slate-400" />
            <span className="text-sm text-slate-500 font-medium">Active Shipments: {materials.filter(m => m.status === 'Pending').length}</span>
          </div>
        </div>
        
        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
          </div>
        ) : filteredMaterials.length === 0 ? (
          <div className="p-12 text-center text-slate-500 font-medium">
            No delivery records found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-semibold">Item Name</th>
                  <th className="px-6 py-4 font-semibold">Project</th>
                  <th className="px-6 py-4 font-semibold">Planned Date</th>
                  <th className="px-6 py-4 font-semibold">Actual Date</th>
                  <th className="px-6 py-4 font-semibold">Delay</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredMaterials.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50 transition-colors group">
                    <td className="px-6 py-4 font-bold text-slate-900">{m.item_name}</td>
                    <td className="px-6 py-4 text-slate-600 text-sm">{m.projects?.name}</td>
                    <td className="px-6 py-4 text-slate-600 text-sm">{m.planned_date}</td>
                    <td className="px-6 py-4 text-slate-600 text-sm">{m.actual_date || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`text-sm font-bold ${calculateDelay(m.planned_date, m.actual_date) === '0 days' ? 'text-emerald-600' : calculateDelay(m.planned_date, m.actual_date) === '-' ? 'text-slate-400' : 'text-red-600'}`}>
                        {calculateDelay(m.planned_date, m.actual_date)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        m.status === 'On Time' ? 'bg-emerald-100 text-emerald-700' : 
                        m.status === 'Delayed' ? 'bg-red-100 text-red-700' :
                        m.status === 'Pending' ? 'bg-blue-100 text-blue-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => {
                            setEditingMaterial(m);
                            setIsModalOpen(true);
                          }}
                          className="p-2 text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button 
                          onClick={() => handleDelete(m.id)}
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

      <MaterialModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onSuccess={fetchMaterials}
        material={editingMaterial}
      />
    </div>
  );
}
