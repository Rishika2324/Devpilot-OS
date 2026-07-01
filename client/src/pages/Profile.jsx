import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../context/AuthContext.jsx';
import { authApi } from '../services/authService.js';

export default function Profile() {
  const { user } = useAuth();
  const [msg, setMsg] = useState(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async (values) => {
    setMsg(null);
    try {
      await authApi.changePassword(values);
      setMsg({ type: 'success', text: 'Password updated successfully.' });
      reset();
    } catch (err) {
      setMsg({ type: 'error', text: err.message || 'Update failed' });
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Profile</h1>

      <div className="card">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-brand-600 text-xl font-bold text-white">
            {user?.name?.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="text-lg font-semibold text-slate-900 dark:text-white">{user?.name}</p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
            <span className="mt-1 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold capitalize text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="mb-4 font-semibold text-slate-800 dark:text-slate-100">Change Password</h2>
        {msg && (
          <div
            className={`mb-4 rounded-lg px-3 py-2 text-sm ${
              msg.type === 'success'
                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-600 dark:bg-rose-900/30 dark:text-rose-300'
            }`}
          >
            {msg.text}
          </div>
        )}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Current password</label>
            <input
              type="password"
              className="input"
              {...register('currentPassword', { required: 'Required' })}
            />
            {errors.currentPassword && (
              <p className="mt-1 text-xs text-rose-500">{errors.currentPassword.message}</p>
            )}
          </div>
          <div>
            <label className="label">New password</label>
            <input
              type="password"
              className="input"
              {...register('newPassword', {
                required: 'Required',
                minLength: { value: 8, message: 'At least 8 characters' },
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
                  message: 'Needs upper, lower & a number',
                },
              })}
            />
            {errors.newPassword && (
              <p className="mt-1 text-xs text-rose-500">{errors.newPassword.message}</p>
            )}
          </div>
          <button className="btn-primary" disabled={isSubmitting}>
            {isSubmitting ? 'Saving…' : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  );
}
