import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Loader from '../components/Loader';
import { fetchCarById } from '../services/carService';

const CarDetailsPage = () => {
  const { id } = useParams();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadCar = async () => {
      try {
        const { data } = await fetchCarById(id);
        setCar(data.car);
      } catch (error) {
        setCar(null);
      } finally {
        setLoading(false);
      }
    };

    loadCar();
  }, [id]);

  if (loading) return <Loader label="Loading car details..." />;
  if (!car) return <div className="card p-8 text-center">Car not found.</div>;

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <img src={car.imageUrl} alt={car.title} className="w-full rounded-2xl object-cover h-[360px] card" />

      <section className="card p-6 space-y-5">
        <div>
          <h1 className="font-heading text-3xl text-slateNight">{car.title}</h1>
          <p className="text-slate-500">{car.brand}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <p><strong>Type:</strong> {car.type}</p>
          <p><strong>Fuel:</strong> {car.fuelType}</p>
          <p><strong>Transmission:</strong> {car.transmission}</p>
          <p><strong>Seats:</strong> {car.seats}</p>
          <p><strong>Status:</strong> {car.isAvailable ? 'Available' : 'Unavailable'}</p>
          <p><strong>Rate:</strong> ${car.pricePerDay}/day</p>
        </div>

        <Link className="btn-primary inline-block" to={`/booking/${car._id}`}>
          Book This Car
        </Link>
      </section>
    </div>
  );
};

export default CarDetailsPage;
