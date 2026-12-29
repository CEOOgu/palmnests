import React from 'react';
import { NotificationItem } from '../types';
import {
  Bell,
  Smartphone,
  Mail,
  CheckCircle2,
  Clock,
  RotateCcw,
  AlertTriangle,
  X,
  Building,
} from 'lucide-react';

interface NotificationsCenterProps {
  notifications: NotificationItem[];
  onMarkAsRead: (id: string) => void;
  onClose: () => void;
}

export const NotificationsCenter: React.FC<NotificationsCenterProps> = ({
  notifications,
  onMarkAsRead,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-stone-950/50 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-sm h-full bg-stone-50 border-l border-stone-200 shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 bg-emerald-800 text-stone-50 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-amber-300" />
            <h3 className="font-bold text-sm">Notifications & SMS Alerts</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-emerald-200 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* List */}
        <div className="p-4 overflow-y-auto space-y-3 flex-1 text-xs">
          {notifications.length === 0 ? (
            <div className="text-center py-12 text-stone-500">
              <Bell className="w-8 h-8 mx-auto text-stone-300 mb-2" />
              <p className="font-bold">No Notifications</p>
              <p className="text-[11px] mt-0.5">Booking and SMS updates will appear here.</p>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.id}
                onClick={() => onMarkAsRead(item.id)}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  item.read
                    ? 'bg-white border-stone-200 text-stone-700'
                    : 'bg-emerald-50/80 border-emerald-300 text-stone-900 shadow-xs'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-1.5">
                    {item.channel === 'sms_alert' ? (
                      <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-emerald-700 text-white font-bold text-[9px] uppercase tracking-wider">
                        <Smartphone className="w-2.5 h-2.5" /> SMS Alert
                      </span>
                    ) : item.channel === 'email' ? (
                      <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-sky-700 text-white font-bold text-[9px] uppercase tracking-wider">
                        <Mail className="w-2.5 h-2.5" /> Email
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-stone-700 text-white font-bold text-[9px] uppercase tracking-wider">
                        In-App
                      </span>
                    )}

                    {!item.read && (
                      <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                    )}
                  </div>
                  <span className="text-[10px] text-stone-400">
                    {new Date(item.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>

                <h4 className="font-bold text-xs text-stone-900">{item.title}</h4>
                <p className="text-[11px] text-stone-600 mt-1 leading-relaxed bg-white/70 p-2 rounded-xl border border-stone-100">
                  {item.message}
                </p>

                {item.bookingCode && (
                  <div className="mt-2 text-[10px] text-emerald-800 font-mono font-bold">
                    Ref: {item.bookingCode}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
