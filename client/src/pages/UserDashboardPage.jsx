import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Loader from '../components/Loader';
import { cancelBooking, fetchMyBookings } from '../services/bookingService';

const UserDashboardPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBookings = async () => {
    setLoading(true);
    try {
      const { data } = await fetchMyBookings();
      setBookings(data.bookings);
    } catch (error) {
      toast.error('Failed to load bookings');
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBookings();
  }, []);

  const onCancel = async (bookingId) => {
    try {
      await cancelBooking(bookingId);
      toast.success('Booking cancelled');
      loadBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    }
  };

  if (loading) return <Loader label="Loading your dashboard..." />;

  return (
    <section className="space-y-5">
      <h1 className="font-heading text-3xl text-slateNight">My Booking History</h1>

      {!bookings.length ? (
        <div className="card p-8 text-center text-slate-500">No bookings yet.</div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <article key={booking._id} className="card p-4 sm:p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h2 className="font-heading text-xl text-slateNight">{booking.car?.title || 'Deleted car'}</h2>
                <p className="text-sm text-slate-500">
                  {new Date(booking.startDate).toLocaleDateString()} - {new Date(booking.endDate).toLocaleDateString()}
                </p>
                <p className="text-sm mt-1">Total: ${booking.totalPrice}</p>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    booking.status === 'booked'
                      ? 'bg-emerald-100 text-emerald-700'
                      : booking.status === 'cancelled'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {booking.status}
                </span>
                {booking.status === 'booked' && (
                  <button className="btn-secondary" onClick={() => onCancel(booking._id)}>
                    Cancel
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default UserDashboardPage;
