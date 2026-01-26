import React from 'react';
import { Wallet, ArrowRight, CheckCircle2 } from 'lucide-react';

interface LoginPageProps {
  onGoogleLogin: () => void;
  onGuestLogin: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onGoogleLogin, onGuestLogin }) => {
  return (
    <div className="min-h-screen bg-[#f0fdf4] flex items-center justify-center p-4 font-sans relative overflow-hidden">
      
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] bg-emerald-300/20 rounded-full blur-3xl"></div>
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] bg-cash-400/20 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-cash-100 overflow-hidden relative z-10 animate-fade-in">
        
        {/* Header Section */}
        <div className="p-8 pb-6 text-center">
          <div className="inline-flex items-center justify-center p-4 bg-cash-50 rounded-2xl mb-6 shadow-sm">
            <Wallet size={48} className="text-cash-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">CashFlow<span className="text-cash-600">Green</span></h1>
          <p className="text-gray-500">Master your finances with AI-powered insights and elegant tracking.</p>
        </div>

        {/* Action Section */}
        <div className="px-8 pb-8 space-y-4">
          
          {/* Google Login Button */}
          <button 
            onClick={onGoogleLogin}
            className="w-full bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-semibold py-3.5 px-4 rounded-xl transition-all shadow-sm hover:shadow flex items-center justify-center gap-3 group"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <span>Sign in with Google</span>
          </button>

          <div className="relative py-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-100"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-400">or</span>
            </div>
          </div>

          {/* Guest Button */}
          <button 
            onClick={onGuestLogin}
            className="w-full bg-cash-600 hover:bg-cash-700 text-white font-semibold py-3.5 px-4 rounded-xl transition-all shadow-md shadow-emerald-200 hover:shadow-lg flex items-center justify-center gap-2 group"
          >
            <span>Continue as Guest</span>
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Footer Features */}
        <div className="bg-gray-50 p-6 border-t border-gray-100">
           <div className="space-y-2 text-sm text-gray-500">
             <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-500" />
                <span>Local storage for guest privacy</span>
             </div>
             <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-500" />
                <span>Cloud sync for signed-in users</span>
             </div>
             <div className="flex items-center gap-2">
                <CheckCircle2 size={16} className="text-emerald-500" />
                <span>Smart categorization</span>
             </div>
           </div>
        </div>
      </div>
    </div>
  );
};