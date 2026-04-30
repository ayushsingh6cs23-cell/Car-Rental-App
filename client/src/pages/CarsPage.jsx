import { useEffect, useMemo, useState } from 'react';
import CarCard from '../components/CarCard';
import Loader from '../components/Loader';
import { fetchCars } from '../services/carService';

const defaultFilters = {
  search: '',
  type: '',
  minPrice: '',
  maxPrice: '',
  available: 'true',
};

const CarsPage = () => {
  const [cars, setCars] = useState([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [debouncedFilters, setDebouncedFilters] = useState(defaultFilters);
  const [loading, setLoading] = useState(true);

  const queryParams = useMemo(
    () => Object.fromEntries(Object.entries(debouncedFilters).filter(([, value]) => value !== '')),
    [debouncedFilters]
  );

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedFilters(filters);
    }, 300);

    return () => clearTimeout(timeout);
  }, [filters]);

  const loadCars = async () => {
    setLoading(true);
    try {
      const { data } = await fetchCars(queryParams);
      setCars(data.cars);
    } catch (error) {
      setCars([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCars();
  }, [queryParams]);

  return (
    <div className="space-y-6">
      <section className="card p-4 sm:p-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            className="input"
            placeholder="Search by title, brand..."
            value={filters.search}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
          />
          <input
            className="input"
            placeholder="Type (SUV, Sedan...)"
            value={filters.type}
            onChange={(e) => setFilters((prev) => ({ ...prev, type: e.target.value }))}
          />
          <input
            className="input"
            type="number"
            placeholder="Min Price"
            value={filters.minPrice}
            onChange={(e) => setFilters((prev) => ({ ...prev, minPrice: e.target.value }))}
          />
          <input
            className="input"
            type="number"
            placeholder="Max Price"
            value={filters.maxPrice}
            onChange={(e) => setFilters((prev) => ({ ...prev, maxPrice: e.target.value }))}
          />
          <select
            className="input"
            value={filters.available}
            onChange={(e) => setFilters((prev) => ({ ...prev, available: e.target.value }))}
          >
            <option value="">All</option>
            <option value="true">Available</option>
            <option value="false">Unavailable</option>
          </select>
        </div>
      </section>

      {loading ? (
        <Loader label="Loading cars..." />
      ) : cars.length ? (
        <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {cars.map((car) => (
            <CarCard key={car._id} car={car} />
          ))}
        </section>
      ) : (
        <div className="card p-8 text-center text-slate-500">No cars found for selected filters.</div>
      )}
    </div>
  );
};

export default CarsPage;
