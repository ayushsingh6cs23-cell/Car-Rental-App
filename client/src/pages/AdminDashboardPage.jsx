import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Bar,
  BarChart,
  Cell,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import Loader from '../components/Loader';
import {
  deleteUser,
  fetchAdminBookings,
  fetchAdminStats,
  fetchUsers,
  updateUserRole,
} from '../services/adminService';
import { createCar, deleteCar, fetchCars, updateCar } from '../services/carService';
import Modal from '../components/Modal';

const emptyCarForm = {
  title: '',
  brand: '',
  type: '',
  pricePerDay: '',
  fuelType: '',
  transmission: '',
  seats: '',
  imageUrl: '',
  isAvailable: true,
};

const STATUS_COLORS = {
  booked: '#0284c7',
  cancelled: '#e11d48',
  completed: '#22c55e',
};

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [cars, setCars] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [carForm, setCarForm] = useState(emptyCarForm);
  const [editingCarId, setEditingCarId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, carsRes, usersRes, bookingsRes] = await Promise.all([
        fetchAdminStats(),
        fetchCars({}),
        fetchUsers(),
        fetchAdminBookings(),
      ]);

      setStats(statsRes.data.stats);
      setCars(carsRes.data.cars);
      setUsers(usersRes.data.users);
      setBookings(bookingsRes.data.bookings);
    } catch (error) {
      toast.error('Failed to load admin dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const bookingChartData = useMemo(() => {
    const booked = bookings.filter((b) => b.status === 'booked').length;
    const cancelled = bookings.filter((b) => b.status === 'cancelled').length;
    const completed = bookings.filter((b) => b.status === 'completed').length;

    return [
      { status: 'Booked', count: booked },
      { status: 'Cancelled', count: cancelled },
      { status: 'Completed', count: completed },
    ];
  }, [bookings]);

  const bookingStatusPieData = useMemo(() => {
    const counts = bookings.reduce(
      (acc, booking) => {
        acc[booking.status] = (acc[booking.status] || 0) + 1;
        return acc;
      },
      { booked: 0, cancelled: 0, completed: 0 }
    );

    return [
      { name: 'Booked', value: counts.booked, color: STATUS_COLORS.booked },
      { name: 'Cancelled', value: counts.cancelled, color: STATUS_COLORS.cancelled },
      { name: 'Completed', value: counts.completed, color: STATUS_COLORS.completed },
    ];
  }, [bookings]);

  const monthlyRevenueData = useMemo(() => {
    const monthMap = {};

    bookings.forEach((booking) => {
      const date = new Date(booking.createdAt);
      if (Number.isNaN(date.getTime())) return;

      const monthLabel = date.toLocaleString('default', { month: 'short', year: '2-digit' });
      if (!monthMap[monthLabel]) {
        monthMap[monthLabel] = { month: monthLabel, revenue: 0, bookings: 0 };
      }

      monthMap[monthLabel].bookings += 1;
      if (booking.status !== 'cancelled') {
        monthMap[monthLabel].revenue += booking.totalPrice || 0;
      }
    });

    return Object.values(monthMap).sort((a, b) => {
      const [aMonth, aYear] = a.month.split(' ');
      const [bMonth, bYear] = b.month.split(' ');
      const ad = new Date(`${aMonth} 1, 20${aYear}`);
      const bd = new Date(`${bMonth} 1, 20${bYear}`);
      return ad - bd;
    });
  }, [bookings]);

  const bookingTypeData = useMemo(() => {
    const typeMap = bookings.reduce((acc, booking) => {
      const type = booking.car?.type || 'Other';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(typeMap)
      .map(([type, count]) => ({ type, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [bookings]);

  const activeBookings = useMemo(
    () => bookings.filter((booking) => booking.status === 'booked').length,
    [bookings]
  );

  const cancellationRate = useMemo(() => {
    if (!bookings.length) return 0;
    const cancelledCount = bookings.filter((booking) => booking.status === 'cancelled').length;
    return Math.round((cancelledCount / bookings.length) * 100);
  }, [bookings]);

  const resetCarForm = () => {
    setCarForm(emptyCarForm);
    setEditingCarId(null);
  };

  const handleCarSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      ...carForm,
      pricePerDay: Number(carForm.pricePerDay),
      seats: Number(carForm.seats),
    };

    try {
      if (editingCarId) {
        await updateCar(editingCarId, payload);
        toast.success('Car updated');
      } else {
        await createCar(payload);
        toast.success('Car added');
      }
      resetCarForm();
      loadAdminData();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save car');
    }
  };

  const handleEditCar = (car) => {
    setEditingCarId(car._id);
    setCarForm({
      title: car.title,
      brand: car.brand,
      type: car.type,
      pricePerDay: car.pricePerDay,
      fuelType: car.fuelType,
      transmission: car.transmission,
      seats: car.seats,
      imageUrl: car.imageUrl,
      isAvailable: car.isAvailable,
    });
  };

  const handleDeleteCar = async (id) => {
    try {
      await deleteCar(id);
      toast.success('Car deleted');
      loadAdminData();
    } catch (error) {
      toast.error('Failed to delete car');
    }
  };

  const handleRoleChange = async (id, role) => {
    try {
      await updateUserRole(id, role);
      toast.success('User role updated');
      loadAdminData();
    } catch (error) {
      toast.error('Failed to update role');
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await deleteUser(id);
      toast.success('User deleted');
      loadAdminData();
    } catch (error) {
      toast.error('Failed to delete user');
    }
  };

  const onConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (deleteTarget.entityType === 'car') {
      await handleDeleteCar(deleteTarget.id);
    }
    if (deleteTarget.entityType === 'user') {
      await handleDeleteUser(deleteTarget.id);
    }
    setDeleteTarget(null);
  };

  if (loading) return <Loader label="Loading admin dashboard..." />;

  return (
    <div className="space-y-8">
      <section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <article className="card p-5">
          <p className="text-sm text-slate-500">Total Cars</p>
          <h2 className="font-heading text-3xl text-slateNight">{stats?.totalCars || 0}</h2>
        </article>
        <article className="card p-5">
          <p className="text-sm text-slate-500">Total Bookings</p>
          <h2 className="font-heading text-3xl text-slateNight">{stats?.totalBookings || 0}</h2>
        </article>
        <article className="card p-5">
          <p className="text-sm text-slate-500">Total Users</p>
          <h2 className="font-heading text-3xl text-slateNight">{stats?.totalUsers || 0}</h2>
        </article>
        <article className="card p-5">
          <p className="text-sm text-slate-500">Revenue</p>
          <h2 className="font-heading text-3xl text-slateNight">${stats?.totalRevenue || 0}</h2>
        </article>
        <article className="card p-5">
          <p className="text-sm text-slate-500">Active Bookings</p>
          <h2 className="font-heading text-3xl text-slateNight">{activeBookings}</h2>
        </article>
        <article className="card p-5">
          <p className="text-sm text-slate-500">Cancellation Rate</p>
          <h2 className="font-heading text-3xl text-slateNight">{cancellationRate}%</h2>
        </article>
      </section>

      <section className="grid xl:grid-cols-2 gap-6">
        <div className="card p-5 sm:p-6">
          <h2 className="font-heading text-2xl text-slateNight mb-4">Booking Status Overview</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bookingChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#0284c7" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <h2 className="font-heading text-2xl text-slateNight mb-4">Status Distribution</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={bookingStatusPieData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={90}>
                  {bookingStatusPieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="grid xl:grid-cols-2 gap-6">
        <div className="card p-5 sm:p-6">
          <h2 className="font-heading text-2xl text-slateNight mb-4">Monthly Revenue Trend</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyRevenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="revenue" stroke="#0284c7" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="bookings" stroke="#22c55e" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 sm:p-6">
          <h2 className="font-heading text-2xl text-slateNight mb-4">Top Booked Car Types</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bookingTypeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#14b8a6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      <section className="grid xl:grid-cols-5 gap-6">
        <div className="card p-5 xl:col-span-2">
          <h2 className="font-heading text-2xl text-slateNight mb-4">
            {editingCarId ? 'Edit Car' : 'Add New Car'}
          </h2>
          <form className="space-y-3" onSubmit={handleCarSubmit}>
            <input className="input" placeholder="Title" value={carForm.title} onChange={(e) => setCarForm((prev) => ({ ...prev, title: e.target.value }))} required />
            <input className="input" placeholder="Brand" value={carForm.brand} onChange={(e) => setCarForm((prev) => ({ ...prev, brand: e.target.value }))} required />
            <input className="input" placeholder="Type" value={carForm.type} onChange={(e) => setCarForm((prev) => ({ ...prev, type: e.target.value }))} required />
            <input className="input" type="number" placeholder="Price per day" value={carForm.pricePerDay} onChange={(e) => setCarForm((prev) => ({ ...prev, pricePerDay: e.target.value }))} required />
            <input className="input" placeholder="Fuel type" value={carForm.fuelType} onChange={(e) => setCarForm((prev) => ({ ...prev, fuelType: e.target.value }))} required />
            <input className="input" placeholder="Transmission" value={carForm.transmission} onChange={(e) => setCarForm((prev) => ({ ...prev, transmission: e.target.value }))} required />
            <input className="input" type="number" placeholder="Seats" value={carForm.seats} onChange={(e) => setCarForm((prev) => ({ ...prev, seats: e.target.value }))} required />
            <input className="input" placeholder="Image URL" value={carForm.imageUrl} onChange={(e) => setCarForm((prev) => ({ ...prev, imageUrl: e.target.value }))} required />
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={carForm.isAvailable}
                onChange={(e) => setCarForm((prev) => ({ ...prev, isAvailable: e.target.checked }))}
              />
              Available for booking
            </label>

            <div className="flex gap-2">
              <button className="btn-primary" type="submit">
                {editingCarId ? 'Update Car' : 'Create Car'}
              </button>
              {editingCarId && (
                <button className="btn-secondary" type="button" onClick={resetCarForm}>
                  Cancel Edit
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card p-5 xl:col-span-3 overflow-x-auto">
          <h2 className="font-heading text-2xl text-slateNight mb-4">Manage Cars</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-slate-200">
                <th className="py-2">Car</th>
                <th className="py-2">Price</th>
                <th className="py-2">Status</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {cars.map((car) => (
                <tr key={car._id} className="border-b border-slate-100">
                  <td className="py-2">{car.title}</td>
                  <td className="py-2">${car.pricePerDay}</td>
                  <td className="py-2">{car.isAvailable ? 'Available' : 'Unavailable'}</td>
                  <td className="py-2 flex gap-2">
                    <button className="btn-secondary" onClick={() => handleEditCar(car)}>
                      Edit
                    </button>
                    <button
                      className="btn-secondary !bg-rose-100 !text-rose-700"
                      onClick={() =>
                        setDeleteTarget({ entityType: 'car', id: car._id, label: car.title })
                      }
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid xl:grid-cols-2 gap-6">
        <div className="card p-5 overflow-x-auto">
          <h2 className="font-heading text-2xl text-slateNight mb-4">Manage Users</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-slate-200">
                <th className="py-2">Name</th>
                <th className="py-2">Email</th>
                <th className="py-2">Role</th>
                <th className="py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user._id} className="border-b border-slate-100">
                  <td className="py-2">{user.name}</td>
                  <td className="py-2">{user.email}</td>
                  <td className="py-2">{user.role}</td>
                  <td className="py-2 flex gap-2">
                    <button
                      className="btn-secondary"
                      onClick={() => handleRoleChange(user._id, user.role === 'admin' ? 'user' : 'admin')}
                    >
                      Toggle Role
                    </button>
                    <button
                      className="btn-secondary !bg-rose-100 !text-rose-700"
                      onClick={() =>
                        setDeleteTarget({ entityType: 'user', id: user._id, label: user.email })
                      }
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="card p-5 overflow-x-auto">
          <h2 className="font-heading text-2xl text-slateNight mb-4">All Bookings</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b border-slate-200">
                <th className="py-2">User</th>
                <th className="py-2">Car</th>
                <th className="py-2">Status</th>
                <th className="py-2">Total</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((booking) => (
                <tr key={booking._id} className="border-b border-slate-100">
                  <td className="py-2">{booking.user?.name || 'N/A'}</td>
                  <td className="py-2">{booking.car?.title || 'N/A'}</td>
                  <td className="py-2">{booking.status}</td>
                  <td className="py-2">${booking.totalPrice}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <Modal
        open={Boolean(deleteTarget)}
        title="Confirm Delete"
        onClose={() => setDeleteTarget(null)}
        onConfirm={onConfirmDelete}
        confirmText="Delete"
      >
        Are you sure you want to delete <strong>{deleteTarget?.label}</strong>? This action cannot be undone.
      </Modal>
    </div>
  );
};

export default AdminDashboardPage;
