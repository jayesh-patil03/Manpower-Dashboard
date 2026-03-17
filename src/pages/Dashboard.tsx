import { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Clock, 
  CheckCircle2,
  Users
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  Cell
} from 'recharts';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    activeProjects: 0,
    totalWorkforce: 0,
    avgAttendance: 0,
    onTimeDelivery: 0
  });
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [projectStatusData, setProjectStatusData] = useState<any[]>([]);
  const [recentProjects, setRecentProjects] = useState<any[]>([]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Fetch Projects
      const { data: projects, error: projectsError } = await supabase
        .from('projects')
        .select('*');
      
      if (projectsError) throw projectsError;

      // Fetch Attendance for the last 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const { data: attendance, error: attendanceError } = await supabase
        .from('attendance')
        .select('*')
        .gte('date', sevenDaysAgo.toISOString().split('T')[0]);
      
      if (attendanceError) throw attendanceError;

      // Fetch Materials
      const { data: materials, error: materialsError } = await supabase
        .from('materials')
        .select('*');
      
      if (materialsError) throw materialsError;

      // Calculate Stats
      const activeProjects = projects?.filter(p => p.status === 'In Progress').length || 0;
      
      const today = new Date().toLocaleDateString('en-CA');
      const todayAttendance = attendance?.filter(a => a.date === today) || [];
      const totalPresent = todayAttendance.reduce((acc, curr) => acc + curr.present_manpower, 0);
      
      const avgAttendance = attendance?.length > 0
        ? (attendance.reduce((acc, curr) => acc + (curr.present_manpower / curr.planned_manpower * 100), 0) / attendance.length).toFixed(1)
        : 0;

      const onTimeMaterials = materials?.filter(m => m.status === 'On Time').length || 0;
      const totalMaterials = materials?.length || 0;
      const onTimeDelivery = totalMaterials > 0 ? Math.round((onTimeMaterials / totalMaterials) * 100) : 0;

      setStats({
        activeProjects,
        totalWorkforce: totalPresent,
        avgAttendance: Number(avgAttendance),
        onTimeDelivery
      });

      // Prepare Chart Data
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return d.toISOString().split('T')[0];
      });

      const chartData = last7Days.map(date => {
        const dayAttendance = attendance?.filter(a => a.date === date) || [];
        const present = dayAttendance.reduce((acc, curr) => acc + curr.present_manpower, 0);
        const planned = dayAttendance.reduce((acc, curr) => acc + curr.planned_manpower, 0);
        return {
          name: new Date(date).toLocaleDateString('en-US', { weekday: 'short' }),
          present: planned > 0 ? present : 0,
          planned: planned
        };
      });
      setAttendanceData(chartData);

      const statusCounts = {
        'In Progress': projects?.filter(p => p.status === 'In Progress').length || 0,
        'Completed': projects?.filter(p => p.status === 'Completed').length || 0,
        'On Hold': projects?.filter(p => p.status === 'On Hold').length || 0,
        'Not Started': projects?.filter(p => p.status === 'Not Started').length || 0
      };

      setProjectStatusData([
        { name: 'In Progress', value: statusCounts['In Progress'], color: '#10b981' },
        { name: 'Completed', value: statusCounts['Completed'], color: '#3b82f6' },
        { name: 'On Hold', value: statusCounts['On Hold'], color: '#f59e0b' },
        { name: 'Not Started', value: statusCounts['Not Started'], color: '#64748b' }
      ]);

      const sortedProjects = projects?.sort((a, b) => 
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ) || [];

      setRecentProjects(sortedProjects.slice(0, 3));

    } catch (error: any) {
      console.error('Error fetching dashboard data:', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const getProgress = (status: string) => {
    switch (status) {
      case 'Completed': return 100;
      case 'In Progress': return 50;
      case 'On Hold': return 25;
      default: return 0;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-200px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Engineering Command Center</h2>
          <p className="text-slate-500 font-medium">Real-time operational intelligence and project oversight</p>
        </div>
        <div className="flex items-center space-x-2 bg-emerald-50 text-emerald-700 px-4 py-2 rounded-2xl border border-emerald-100">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-sm font-bold uppercase tracking-wider">Live System Active</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Active Projects" 
          value={stats.activeProjects.toString()} 
          icon={<Briefcase className="text-blue-600" size={24} />}
          color="blue"
        />
        <StatCard 
          title="Workforce Present" 
          value={stats.totalWorkforce.toString()} 
          icon={<Users className="text-emerald-600" size={24} />}
          color="emerald"
        />
        <StatCard 
          title="Avg Attendance" 
          value={`${stats.avgAttendance}%`} 
          icon={<Clock className="text-orange-600" size={24} />}
          color="orange"
        />
        <StatCard 
          title="On-Time Delivery" 
          value={`${stats.onTimeDelivery}%`} 
          icon={<CheckCircle2 className="text-purple-600" size={24} />}
          color="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Attendance Chart */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-xl font-bold text-slate-900">Workforce Trends</h3>
              <p className="text-sm text-slate-500">7-day attendance vs planned manpower</p>
            </div>
            <select className="bg-slate-50 border-none rounded-xl px-4 py-2 text-sm font-bold text-slate-600 outline-none ring-1 ring-slate-200">
              <option>Last 7 Days</option>
              <option>Last 30 Days</option>
            </select>
          </div>
          <div className="h-[350px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={attendanceData}>
                <defs>
                  <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}}
                />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                />
                <Area 
                  type="monotone" 
                  dataKey="present" 
                  stroke="#10b981" 
                  strokeWidth={4}
                  fillOpacity={1} 
                  fill="url(#colorPresent)" 
                />
                <Area 
                  type="monotone" 
                  dataKey="planned" 
                  stroke="#cbd5e1" 
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  fill="transparent" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Project Distribution */}
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold text-slate-900 mb-8">Project Status</h3>
          <div className="h-[300px] w-full mb-8">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={projectStatusData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false}
                  tick={{fill: '#1e293b', fontSize: 12, fontWeight: 700}}
                  width={100}
                />
                <Tooltip cursor={{fill: 'transparent'}} />
                <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={32}>
                  {projectStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-4">
            {projectStatusData.map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 rounded-full" style={{backgroundColor: item.color}} />
                  <span className="text-sm font-bold text-slate-700">{item.name}</span>
                </div>
                <span className="text-sm font-black text-slate-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 gap-8">
        {/* Recent Projects */}
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-bold text-slate-900">Recent Projects</h3>
            <button className="text-emerald-600 font-bold text-sm hover:underline">View All</button>
          </div>
          <div className="space-y-6">
            {recentProjects.length === 0 ? (
              <p className="text-slate-500 text-center py-8">No projects found.</p>
            ) : recentProjects.map((project) => (
              <div key={project.id} className="flex items-center justify-between group cursor-pointer">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center group-hover:bg-emerald-100 transition-colors">
                    <Briefcase className="text-slate-500 group-hover:text-emerald-600 transition-colors" size={20} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">{project.name}</h4>
                    <p className="text-xs text-slate-500 font-medium">{project.dept} • {project.plant}</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-black text-slate-900">{getProgress(project.status)}%</div>
                  <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-1 overflow-hidden">
                    <div className="h-full bg-emerald-500 rounded-full" style={{width: `${getProgress(project.status)}%`}} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }: any) {
  const colors: any = {
    blue: 'bg-blue-50 text-blue-600 border-blue-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    orange: 'bg-orange-50 text-orange-600 border-orange-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
  };

  return (
    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-2xl ${colors[color]} border`}>
          {icon}
        </div>
      </div>
      <h4 className="text-slate-500 font-bold text-sm mb-1">{title}</h4>
      <div className="text-3xl font-black text-slate-900">{value}</div>
    </div>
  );
}
