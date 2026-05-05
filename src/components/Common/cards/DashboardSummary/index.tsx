import React from "react";

/**
 * SummaryCard — a reusable metric card for dashboard or reports.
 * You can pass custom color, icon, and subtitle.

*/

export interface SummaryCardProps {
  title: string;
  value: number | string;
  color?: string; // optional, default gray
  icon?: React.ReactNode; // optional icon (e.g., lucide-react)
  subtitle?: string; // optional subtitle below title
}

const SummaryCard: React.FC<SummaryCardProps> = ({
  title,
  value,
  color = "bg-slate-500",
  icon,
  subtitle,
}) => {
  return (
    <div className="relative group bg-white p-6 rounded-3xl border border-slate-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] hover:shadow-[0_15px_30px_-5px_rgba(0,0,0,0.08)] transition-all duration-300 ease-out flex flex-col justify-between h-full overflow-hidden active:scale-[0.98]">
      {/* Accent Background Pattern */}
      <div className={`absolute top-0 right-0 w-24 h-24 ${color.replace('bg-', 'text-')}/5 -mr-8 -mt-8 rounded-full blur-2xl group-hover:scale-125 transition-transform duration-500`} />
      
      <div className="relative z-10 flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <h2 className="text-xs font-black uppercase tracking-widest text-slate-400">{title}</h2>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-3xl font-black text-slate-800 tracking-tight">{value}</span>
            {subtitle && <span className="text-xs font-bold text-slate-400">{subtitle}</span>}
          </div>
        </div>
        
        {icon && (
          <div className={`p-3 rounded-2xl ${color} shadow-lg shadow-current/20 text-white transform group-hover:-translate-y-1 transition-transform duration-300`}>
            {icon}
          </div>
        )}
      </div>

      <div className="relative z-10 mt-6 flex items-center gap-2">
        <div className={`h-1.5 w-1.5 rounded-full ${color}`} />
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Live Metrics</span>
      </div>
    </div>
  );
};

export default SummaryCard;
