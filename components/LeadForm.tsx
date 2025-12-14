import React, { useState, useEffect } from 'react';
import { Lead, User } from '../types';
import { X, Save, User as UserIcon, Phone, MapPin, BookOpen, Mail, Shield, School, Globe } from 'lucide-react';

const INDIAN_STATES = [
  "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", 
  "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa", 
  "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", 
  "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", 
  "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", 
  "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
].sort();

const POPULAR_COURSES = [
  "MBA", "PGDM", "B.Tech", "M.Tech", "B.E", "BBA", "BCA", "MCA", "MBBS", "BDS", "BAMS", "BHMS",
  "B.Pharma", "D.Pharma", "B.Sc Nursing", "B.Sc", "M.Sc", "B.Com", "M.Com", "B.A", "M.A", 
  "B.Des", "M.Des", "LLB", "LLM", "BHM (Hotel Mgmt)", "Journalism & Mass Comm", 
  "Psychology", "Data Science", "Artificial Intelligence", "Digital Marketing", 
  "Study Abroad", "NEET Coaching", "JEE Coaching", "UPSC Coaching", "CA", "CS", "CMA"
].sort();

interface LeadFormProps {
  onClose: () => void;
  onSubmit: (lead: Omit<Lead, 'id' | 'createdAt' | 'status'> & { assignedTo?: string }) => void;
  users: User[];
  currentUser: User;
  initialData?: Lead | null;
}

export const LeadForm: React.FC<LeadFormProps> = ({ onClose, onSubmit, users, currentUser, initialData }) => {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    college: '',
    course: '',
    state: ''
  });
  const [assignedTo, setAssignedTo] = useState(currentUser.id);
  const [isManualCourse, setIsManualCourse] = useState(false);
  const [locationType, setLocationType] = useState<'India' | 'International'>('India');

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name,
        phone: initialData.phone,
        email: initialData.email,
        college: initialData.college || '',
        course: initialData.course,
        state: initialData.state
      });
      setAssignedTo(initialData.assignedTo);
      
      // Check for Manual Course
      if (initialData.course && !POPULAR_COURSES.includes(initialData.course)) {
        setIsManualCourse(true);
      }
      
      // Check for International Location
      if (initialData.state && !INDIAN_STATES.includes(initialData.state)) {
          setLocationType('International');
      }
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
        ...formData,
        assignedTo: currentUser.role === 'admin' ? assignedTo : undefined
    });
    onClose();
  };

  const handleCourseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    if (val === 'MANUAL_ENTRY') {
        setIsManualCourse(true);
        setFormData({ ...formData, course: '' });
    } else {
        setIsManualCourse(false);
        setFormData({ ...formData, course: val });
    }
  };

  const handleLocationTypeChange = (type: 'India' | 'International') => {
      setLocationType(type);
      setFormData({ ...formData, state: '' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-scale-in">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h2 className="text-lg font-bold text-slate-800">{initialData ? 'Edit Lead' : 'Add New Lead'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 hover:bg-slate-200 p-1 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <InputGroup 
            icon={<UserIcon size={18} />} 
            label="Student Name" 
            value={formData.name}
            onChange={v => setFormData({...formData, name: v})}
            placeholder="e.g. Rahul Kumar"
            required
          />
          
          <InputGroup 
            icon={<Phone size={18} />} 
            label="Phone Number" 
            value={formData.phone}
            onChange={v => setFormData({...formData, phone: v})}
            placeholder="e.g. +91 98765 43210"
            required
          />

          <InputGroup 
            icon={<Mail size={18} />} 
            label="Email Address" 
            value={formData.email}
            onChange={v => setFormData({...formData, email: v})}
            placeholder="e.g. rahul@example.com"
          />

          <InputGroup 
            icon={<School size={18} />} 
            label="College / University" 
            value={formData.college}
            onChange={v => setFormData({...formData, college: v})}
            placeholder="e.g. Mumbai University"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Course Selection */}
            <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1.5 flex items-center gap-1">
                 <BookOpen size={16} /> Course
               </label>
               {!isManualCourse ? (
                   <select
                     value={formData.course && !POPULAR_COURSES.includes(formData.course) ? 'MANUAL_ENTRY' : formData.course}
                     onChange={handleCourseChange}
                     className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm transition-all bg-white"
                     required
                   >
                     <option value="" disabled>Select Course</option>
                     {POPULAR_COURSES.map(course => (
                        <option key={course} value={course}>{course}</option>
                     ))}
                     <option value="MANUAL_ENTRY" className="font-semibold text-blue-600 bg-blue-50">+ Add Custom Course</option>
                   </select>
               ) : (
                   <div className="relative">
                       <input 
                           type="text"
                           value={formData.course}
                           onChange={e => setFormData({...formData, course: e.target.value})}
                           placeholder="Type course name..."
                           className="w-full px-3 py-2.5 rounded-lg border border-blue-500 ring-2 ring-blue-100 focus:outline-none text-sm transition-all"
                           autoFocus
                           required
                       />
                       <button 
                         type="button"
                         onClick={() => setIsManualCourse(false)}
                         className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500 p-1 rounded-full hover:bg-red-50"
                         title="Back to list"
                       >
                           <X size={14} />
                       </button>
                   </div>
               )}
            </div>

            {/* State/Location Selection */}
            <div>
               <label className="block text-xs font-semibold text-slate-500 mb-1.5 flex items-center gap-1">
                 <MapPin size={16} /> Location
               </label>
               
               {/* Location Type Toggle */}
               <div className="flex bg-slate-100 p-0.5 rounded-lg mb-2">
                   <button
                        type="button"
                        onClick={() => handleLocationTypeChange('India')}
                        className={`flex-1 text-[10px] font-medium py-1 rounded-md transition-all ${locationType === 'India' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                   >
                       India
                   </button>
                   <button
                        type="button"
                        onClick={() => handleLocationTypeChange('International')}
                        className={`flex-1 text-[10px] font-medium py-1 rounded-md transition-all ${locationType === 'International' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                   >
                       Other
                   </button>
               </div>

               {locationType === 'India' ? (
                   <select
                     value={formData.state}
                     onChange={e => setFormData({...formData, state: e.target.value})}
                     className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm transition-all bg-white"
                     required
                   >
                     <option value="" disabled>Select State</option>
                     {INDIAN_STATES.map(state => (
                        <option key={state} value={state}>{state}</option>
                     ))}
                   </select>
               ) : (
                   <div className="relative">
                       <input 
                           type="text"
                           value={formData.state}
                           onChange={e => setFormData({...formData, state: e.target.value})}
                           placeholder="Enter Country Name"
                           className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
                           required
                       />
                       <Globe size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" />
                   </div>
               )}
            </div>
          </div>

          {/* Admin Assignment */}
          {currentUser.role === 'admin' && (
             <div className="bg-blue-50 p-3 rounded-xl border border-blue-100">
               <label className="block text-xs font-semibold text-blue-700 mb-1.5 flex items-center gap-1">
                 <Shield size={16} /> Assign Counselor
               </label>
               <select
                 value={assignedTo}
                 onChange={(e) => setAssignedTo(e.target.value)}
                 className="w-full px-3 py-2.5 rounded-lg border border-blue-200 focus:ring-2 focus:ring-blue-500 outline-none text-sm bg-white"
               >
                 {users.map(user => (
                    <option key={user.id} value={user.id}>{user.name} ({user.role})</option>
                 ))}
               </select>
             </div>
          )}

          <div className="pt-4">
            <button 
                type="submit" 
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold shadow-lg shadow-blue-200 transition-all flex justify-center items-center gap-2"
            >
                <Save size={18} /> {initialData ? 'Update Lead' : 'Save Lead'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const InputGroup: React.FC<{ 
  icon: React.ReactNode, 
  label: string, 
  value: string, 
  onChange: (val: string) => void,
  placeholder?: string,
  required?: boolean
}> = ({ icon, label, value, onChange, placeholder, required }) => (
  <div>
    <label className="block text-xs font-semibold text-slate-500 mb-1.5 flex items-center gap-1">
      {icon} {label}
    </label>
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full px-3 py-2.5 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm transition-all placeholder:text-slate-300"
      placeholder={placeholder}
      required={required}
    />
  </div>
);