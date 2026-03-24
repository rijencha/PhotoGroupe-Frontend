import React, { useState, useEffect } from 'react';
import { HiOutlineUsers, HiOutlinePhotograph, HiOutlineChatAlt } from 'react-icons/hi';
import { getAllUsers } from '../../services/users';
import { getAllPins } from '../../services/pins';

const StatCard = ({ icon, title, value, color, loading }) => {
    const bgColor = `bg-${color}-100`;
    const textColor = `text-${color}-600`;
    const ringColor = `ring-${color}-500`;

    return (
        <div className={`p-6 bg-white rounded-lg shadow-md flex items-center gap-6 ring-2 ring-transparent hover:ring-2 ${ringColor} transition-all`}>
            <div className={`p-4 rounded-full ${bgColor}`}>
                {React.createElement(icon, { className: `h-8 w-8 ${textColor}` })}
            </div>
            <div>
                <p className="text-sm font-medium text-slate-500">{title}</p>
                {loading ? (
                    <div className="h-9 w-24 bg-slate-200 animate-pulse rounded-md mt-1"></div>
                ) : (
                    <p className="text-3xl font-bold text-slate-800">{value}</p>
                )}
            </div>
        </div>
    );
};

const Dashboard = () => {
    const [stats, setStats] = useState({
        users: 0,
        pins: 0,
        comments: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [users, pins] = await Promise.all([
                    getAllUsers(),
                    getAllPins()
                ]);

                const totalComments = pins.reduce((acc, pin) => acc + (pin.comments?.length || 0), 0);

                setStats({
                    users: users.length,
                    pins: pins.length,
                    comments: totalComments,
                });
            } catch (err) {
                setError('Failed to load dashboard data.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800">Admin Dashboard</h1>
            <p className="mt-2 text-slate-600">Welcome back, Admin! Here's a snapshot of your platform.</p>

            {error && <p className="mt-4 text-center text-red-500 bg-red-100 p-3 rounded-md">{error}</p>}

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                <StatCard icon={HiOutlineUsers} title="Total Users" value={stats.users} color="sky" loading={loading} />
                <StatCard icon={HiOutlinePhotograph} title="Total Pins" value={stats.pins} color="emerald" loading={loading} />
                <StatCard icon={HiOutlineChatAlt} title="Total Comments" value={stats.comments} color="amber" loading={loading} />
            </div>
        </div>
    );
};

export default Dashboard;