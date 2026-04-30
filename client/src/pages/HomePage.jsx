import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import CarCard from '../components/CarCard';
import Loader from '../components/Loader';
import { fetchCars } from '../services/carService';

const HomePage = () => {
  const [featuredCars, setFeaturedCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const { data } = await fetchCars({ available: true });
        setFeaturedCars(data.cars.slice(0, 3));
      } catch (error) {
        setFeaturedCars([]);
      } finally {
        setLoading(false);
      }
    };

    loadFeatured();
  }, []);

  return (
    <div className="space-y-14">
      <section className="card p-8 sm:p-12 relative overflow-hidden bg-gradient-to-br from-slate-900 to-cyan-900 text-white">
        <div className="absolute -top-14 -right-14 h-48 w-48 bg-mint/30 rounded-full blur-2xl" />
        <div className="relative z-10 max-w-2xl space-y-5">
          <p className="uppercase text-xs tracking-[0.24em] text-cyan-100">Premium mobility platform</p>
          <h1 className="font-heading text-4xl sm:text-5xl leading-tight">Rent your next drive in minutes, not days.</h1>
          <p className="text-cyan-100 text-lg">
            Discover reliable city cars, luxury sedans, and family SUVs with transparent pricing and real-time availability.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link className="btn-primary" to="/cars">
              Browse Cars
            </Link>
            <Link className="btn-secondary !bg-white !text-slate-900" to="/signup">
              Create Account
            </Link>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-heading text-2xl text-slateNight">Featured Cars</h2>
          <Link className="text-skyGlow font-semibold" to="/cars">
            View all
          </Link>
        </div>
        {loading ? (
          <Loader label="Loading featured cars..." />
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCars.map((car) => (
              <CarCard key={car._id} car={car} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;
