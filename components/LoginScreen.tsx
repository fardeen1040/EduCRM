import React, { useState } from 'react';
import { UserRole } from '../types';
import { ShieldCheck, UserCircle, GraduationCap, ArrowLeft, Lock, Eye, EyeOff, User as UserIcon, HelpCircle, Mail, CheckCircle } from 'lucide-react';

interface LoginScreenProps {
  onLogin: (username: string, pass: string, role: UserRole) => boolean;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Recovery States
  const [forgotMode, setForgotMode] = useState<'password' | 'username' | null>(null);
  const [recoveryInput, setRecoveryInput] = useState('');
  const [recoverySent, setRecoverySent] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) return;

    const success = onLogin(username, password, selectedRole);

    if (!success) {
      setError('Invalid username or password. Please try again.');
    }
  };

  const handleRecoverySubmit = (e: React.FormEvent) => {
      e.preventDefault();
      // Simulate API call delay
      setTimeout(() => {
          setRecoverySent(true);
      }, 800);
  };

  const resetState = () => {
    setSelectedRole(null);
    setUsername('');
    setPassword('');
    setError('');
    setShowPassword(false);
  };

  const closeRecovery = () => {
      setForgotMode(null);
      setRecoveryInput('');
      setRecoverySent(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 font-sans">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl flex overflow-hidden animate-fade-in min-h-[500px] relative">
        
        {/* Left Side - Branding */}
        <div className="w-1/2 bg-slate-900 p-12 hidden md:flex flex-col justify-between text-white relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                 <path d="M0 100 C 20 0 50 0 100 100 Z" fill="white" />
              </svg>
           </div>
           
           <div className="flex items-center gap-3 relative z-10">
             <div className="bg-blue-600 p-2 rounded-lg">
               <GraduationCap size={32} />
             </div>
             <h1 className="text-3xl font-bold tracking-tight">EduCRM</h1>
           </div>

           <div className="relative z-10 space-y-4">
             <h2 className="text-2xl font-semibold">Lead Management for Education Consultants</h2>
             <p className="text-slate-400 leading-relaxed">
               Streamline your student enrollment process, manage leads efficiently, and leverage AI for better call outcomes.
             </p>
           </div>
           
           <div className="text-xs text-slate-500 relative z-10">
             © 2024 EduCRM Inc. All rights reserved.
           </div>
        </div>

        {/* Right Side */}
        <div className="w-full md:w-1/2 p-12 flex flex-col justify-center bg-white relative">
          
          {!selectedRole ? (
            // Role Selection View
            <div className="animate-fade-in">
              <div className="mb-8 text-center md:text-left">
                <h2 className="text-2xl font-bold text-slate-800 mb-2">Welcome Back</h2>
                <p className="text-slate-500">Please select your portal to continue.</p>
              </div>

              <div className="space-y-4">
                <button 
                  onClick={() => setSelectedRole('admin')}
                  className="w-full p-4 rounded-xl border-2 border-slate-200 hover:border-blue-600 hover:bg-blue-50 transition-all group flex items-center gap-4 text-left"
                >
                  <div className="p-3 bg-blue-100 text-blue-600 rounded-full group-hover:bg-blue-600 group-hover:text-white transition-colors">
                    <ShieldCheck size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Admin Portal</h3>
                    <p className="text-xs text-slate-500">Global access & controls</p>
                  </div>
                </button>

                <button 
                  onClick={() => setSelectedRole('counselor')}
                  className="w-full p-4 rounded-xl border-2 border-slate-200 hover:border-green-600 hover:bg-green-50 transition-all group flex items-center gap-4 text-left"
                >
                  <div className="p-3 bg-green-100 text-green-600 rounded-full group-hover:bg-green-600 group-hover:text-white transition-colors">
                    <UserCircle size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">Counselor App</h3>
                    <p className="text-xs text-slate-500">Lead management workspace</p>
                  </div>
                </button>
              </div>
            </div>
          ) : (
            // Login View
            <div className="animate-slide-in-right w-full">
              <button 
                onClick={resetState}
                className="absolute top-8 left-8 p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
              >
                <ArrowLeft size={20} />
              </button>

              <div className="mb-8 text-center">
                <div className={`mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                  selectedRole === 'admin' ? 'bg-blue-100 text-blue-600' : 'bg-green-100 text-green-600'
                }`}>
                  {selectedRole === 'admin' ? <ShieldCheck size={32} /> : <UserCircle size={32} />}
                </div>
                <h2 className="text-2xl font-bold text-slate-800 capitalize">{selectedRole} Login</h2>
                <p className="text-slate-500 text-sm mt-1">Enter your credentials to access the portal</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1.5 ml-1">Username</label>
                  <div className="relative">
                    <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => { setUsername(e.target.value); setError(''); }}
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-200 focus:border-blue-400 focus:outline-none transition-all"
                      placeholder="Enter username"
                      autoFocus
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5 ml-1">
                      <label className="block text-xs font-semibold text-slate-500">Password</label>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => { setPassword(e.target.value); setError(''); }}
                      className={`w-full pl-10 pr-10 py-3 rounded-xl border ${error ? 'border-red-300 focus:ring-red-200' : 'border-slate-200 focus:ring-blue-200'} focus:outline-none focus:ring-2 transition-all`}
                      placeholder="Enter password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {error && <p className="text-xs text-red-500 mt-2 ml-1 flex items-center gap-1"> {error}</p>}
                </div>

                <button 
                  type="submit"
                  className={`w-full py-3 rounded-xl font-bold text-white shadow-lg transition-all mt-2 ${
                    selectedRole === 'admin' 
                      ? 'bg-blue-600 hover:bg-blue-700 shadow-blue-200' 
                      : 'bg-green-600 hover:bg-green-700 shadow-green-200'
                  }`}
                >
                  Sign In
                </button>
              </form>
              
              <div className="flex justify-between mt-4 px-1">
                 <button onClick={() => setForgotMode('username')} className="text-xs text-slate-400 hover:text-blue-600 transition-colors">Forgot Username?</button>
                 <button onClick={() => setForgotMode('password')} className="text-xs text-slate-400 hover:text-blue-600 transition-colors">Forgot Password?</button>
              </div>

              <div className="mt-6 text-center bg-slate-50 p-3 rounded-lg border border-slate-100">
                <p className="text-xs text-slate-500 font-medium mb-1">Demo Credentials:</p>
                <div className="flex flex-col gap-1">
                    <div className="text-xs text-slate-600">
                        Admin: <span className="font-mono font-semibold">admin</span> / <span className="font-mono">admin123</span>
                    </div>
                    <div className="text-xs text-slate-600">
                        Counselor: <span className="font-mono font-semibold">rahul</span> / <span className="font-mono">rahul123</span>
                    </div>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Recovery Modal Overlay */}
        {forgotMode && (
             <div className="absolute inset-0 z-50 bg-white flex flex-col items-center justify-center p-8 animate-fade-in">
                 <button onClick={closeRecovery} className="absolute top-6 left-6 p-2 rounded-full hover:bg-slate-100 text-slate-500">
                     <ArrowLeft size={24} />
                 </button>
                 
                 <div className="w-full max-w-sm text-center">
                    {recoverySent ? (
                        <div className="animate-scale-in">
                            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <CheckCircle size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">Recovery Email Sent</h3>
                            <p className="text-slate-500 text-sm mb-6">
                                If an account exists for <span className="font-semibold text-slate-700">{recoveryInput}</span>, 
                                we have sent instructions to the registered email address.
                            </p>
                            <button onClick={closeRecovery} className="w-full py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all">
                                Return to Login
                            </button>
                        </div>
                    ) : (
                        <div className="animate-scale-in">
                            <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
                                <HelpCircle size={32} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">
                                {forgotMode === 'username' ? 'Recover Username' : 'Reset Password'}
                            </h3>
                            <p className="text-slate-500 text-sm mb-6">
                                {forgotMode === 'username' 
                                    ? 'Enter your registered email address or full name to retrieve your username.' 
                                    : 'Enter your username or email address to receive a password reset link.'}
                            </p>
                            <form onSubmit={handleRecoverySubmit}>
                                <div className="relative mb-4">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                    <input 
                                        type="text"
                                        required
                                        value={recoveryInput}
                                        onChange={e => setRecoveryInput(e.target.value)}
                                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-blue-200 focus:outline-none"
                                        placeholder={forgotMode === 'username' ? "e.g. john.doe@example.com" : "e.g. username or email"}
                                        autoFocus
                                    />
                                </div>
                                <button type="submit" className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-200 transition-all">
                                    Send Recovery Link
                                </button>
                            </form>
                        </div>
                    )}
                 </div>
             </div>
        )}

      </div>
    </div>
  );
};