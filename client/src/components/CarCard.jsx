import { Link } from 'react-router-dom';

const CarCard = ({ car }) => {
  return (
    <article className="card overflow-hidden">
      <img src={car.imageUrl} alt={car.title} className="h-52 w-full object-cover" />
      <div className="p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-heading text-lg text-slateNight">{car.title}</h3>
            <p className="text-sm text-slate-500">{car.brand}</p>
          </div>
          <span
            className={`text-xs px-2 py-1 rounded-full font-semibold ${
              car.isAvailable ? 'bg-green-100 text-green-700' : 'bg-rose-100 text-rose-700'
            }`}
          >
            {car.isAvailable ? 'Available' : 'Unavailable'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-sm text-slate-600">
          <p>{car.fuelType}</p>
          <p>{car.transmission}</p>
          <p>{car.seats} seats</p>
          <p>{car.type}</p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <p className="font-semibold text-slateNight">${car.pricePerDay}/day</p>
          <Link className="btn-primary" to={`/cars/${car._id}`}>
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
};

export default CarCard;
