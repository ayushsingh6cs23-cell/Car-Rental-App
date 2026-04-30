import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { createBooking } from '../services/bookingService';

const BookingPage = () => {
  const { carId } = useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [loading, setLoading] = useState(false);

  const minDate = useMemo(() => new Date().toISOString().split('T')[0], []);

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please login to book a car');
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      await createBooking({ carId, startDate, endDate });
      toast.success('Booking created successfully');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create booking');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="max-w-xl mx-auto card p-6 sm:p-8">
      <h1 className="font-heading text-2xl text-slateNight mb-5">Book Your Car</h1>

      <form className="space-y-4" onSubmit={onSubmit}>
        <div>
          <label className="text-sm text-slate-600">Start Date</label>
          <input
            type="date"
            className="input mt-1"
            min={minDate}
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="text-sm text-slate-600">End Date</label>
          <input
            type="date"
            className="input mt-1"
            min={startDate || minDate}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            required
          />
        </div>

        <button className="btn-primary w-full" disabled={loading}>
          {loading ? 'Creating Booking...' : 'Confirm Booking'}
        </button>
      </form>
    </section>
  );
};

export default BookingPage;
