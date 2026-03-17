import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  Calendar, 
  MapPin, 
  User, 
  Tag, 
  Clock,
  History,
  Image as ImageIcon,
  FileText,
  AlertTriangle
} from 'lucide-react';

export default function ProjectDetails() {
  const { id } = useParams();

  // Mock project details
  const project = {
    name: 'Boiler Maintenance',
    plant: 'Boiler',
    dept: 'Mechanical',
    vendor: 'Larsen & Toubro',
    manager: 'Piyush Vyas',
    category: 'Major',
    status: 'In Progress',
    plannedStart: '2024-03-01',
    plannedEnd: '2024-04-15',
    actualStart: '2024-03-05',
    delayDays: 5,
    delayPercent: 12,
    forecastEnd: '2024-04-20',
    description: 'Annual maintenance and inspection of high-pressure boiler units in the main utility block.'
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center space-x-4">
        <Link to="/projects" className="p-2 bg-white rounded-xl border border-slate-200 text-slate-500 hover:text-emerald-600 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">{project.name}</h2>
          <p className="text-slate-500">Project ID: #{id || '1234'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Info */}
        <div className="lg:col-span-2 space-y-8">
          {/* Overview Card */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center space-x-2">
              <FileText className="text-emerald-500" size={20} />
              <span>Project Overview</span>
            </h3>
            <p className="text-slate-600 leading-relaxed mb-8">{project.description}</p>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              <div className="space-y-1">
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Plant</p>
                <div className="flex items-center space-x-2 text-slate-900 font-medium">
                  <MapPin size={16} className="text-slate-400" />
                  <span>{project.plant}</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Department</p>
                <div className="flex items-center space-x-2 text-slate-900 font-medium">
                  <Tag size={16} className="text-slate-400" />
                  <span>{project.dept}</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Manager</p>
                <div className="flex items-center space-x-2 text-slate-900 font-medium">
                  <User size={16} className="text-slate-400" />
                  <span>{project.manager}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline Card */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center space-x-2">
              <History className="text-blue-500" size={20} />
              <span>Timeline & Progress</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl">
                  <div className="flex items-center space-x-3">
                    <Calendar className="text-slate-400" size={20} />
                    <span className="text-sm text-slate-600">Planned Start</span>
                  </div>
                  <span className="font-bold text-slate-900">{project.plannedStart}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl">
                  <div className="flex items-center space-x-3">
                    <Calendar className="text-slate-400" size={20} />
                    <span className="text-sm text-slate-600">Planned End</span>
                  </div>
                  <span className="font-bold text-slate-900">{project.plannedEnd}</span>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-4 bg-emerald-50 rounded-2xl">
                  <div className="flex items-center space-x-3">
                    <Clock className="text-emerald-600" size={20} />
                    <span className="text-sm text-emerald-700">Actual Start</span>
                  </div>
                  <span className="font-bold text-emerald-700">{project.actualStart}</span>
                </div>
                <div className="flex justify-between items-center p-4 bg-orange-50 rounded-2xl">
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="text-orange-600" size={20} />
                    <span className="text-sm text-orange-700">Forecast End</span>
                  </div>
                  <span className="font-bold text-orange-700">{project.forecastEnd}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Stats & Photos */}
        <div className="space-y-8">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Performance Metrics</h3>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-slate-500">Delay Percentage</span>
                  <span className="font-bold text-red-600">{project.delayPercent}%</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-red-500" style={{ width: `${project.delayPercent}%` }} />
                </div>
              </div>
              <div className="flex justify-between items-center p-4 bg-slate-50 rounded-2xl">
                <span className="text-sm text-slate-600">Delay Days</span>
                <span className="text-2xl font-black text-red-600">{project.delayDays}</span>
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
            <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center space-x-2">
              <ImageIcon className="text-purple-500" size={20} />
              <span>Project Photos</span>
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="aspect-square bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
                  <ImageIcon size={32} />
                </div>
                <p className="text-center text-xs font-bold text-slate-500 uppercase">Before</p>
              </div>
              <div className="space-y-2">
                <div className="aspect-square bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400">
                  <ImageIcon size={32} />
                </div>
                <p className="text-center text-xs font-bold text-slate-500 uppercase">After</p>
              </div>
            </div>
            <button className="w-full mt-6 py-3 border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 hover:border-emerald-500 hover:text-emerald-500 transition-all text-sm font-bold">
              Upload Photo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
