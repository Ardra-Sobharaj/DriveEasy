
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../supabase";

const categories = [
  "All",
  "Cars",
  "Electric Cars",
  "Scooters",
  "Electric Scooters",
];

// Model-specific image links
const vehiclePhotos = {
  "Honda Activa 6G":
    "https://www.drivespark.com/images/2020-01/honda-activa-6g-7.jpg",

  "TVS Jupiter 125":
    "https://cdn.bikedekho.com/processedimages/tvs/jupiter-125/source/jupiter-12569fb24756aaf9.jpg",

  "Suzuki Access 125":
    "https://cdn.suzukimotorcycle.co.in/public-live/uploads/color-images/original/RideConnect_Edition_Matte_Blue_Side_R01_P02-min_61b9ca622bf58.jpg",

  "Hyundai i20":
    "https://cdn-s3.autocarindia.com/legacy/cdni/ExtraImages/20250519031920_2025_Hyundai_i20_prices.jpg",

  "Honda City":
    "https://static-cdn.cars24.com/prod/new-car-cms/Honda/City/2024/04/01/6e9094bf-62d5-42a8-86a3-3be88fa245fc-Honda_City_Radiant-Red-Metallic.png",

  "Hyundai Creta":
    "https://img-ik.cars.co.za/news-site-za/images/2024/08/2017-front-studio-creta.jpg?tr=w-800",

  "Maruti Ertiga":
    "https://www.varunmaruti.com/uploads/products/colors/ertiga-auburn-red.png",

  "Toyota Innova":
    "https://imagecdn.zigwheels.ae/large/gallery/color/40/430/toyota-innova-color-585723.jpg?tr=w-930",

  "Tata Nexon EV":
    "https://ik.imagekit.io/yktechnology/cars/tata/nexon-ev/gallery/nexon-ev-1.webp?tr=w-3840",

  "MG Comet EV":
    "https://i0.wp.com/emobilityplus.com/wp-content/uploads/2023/03/MG_Comet-EV_04.jpg?fit=1024%2C626&quality=89&ssl=1",

  "Ather 450X":
    "https://cdn-s3.autocarindia.com/legacy/cdni/News/20250103030649_Untitled%282%29.jpg?c=0&w=700",

  "TVS iQube":
    "https://cdn.bikedekho.com/processedimages/tvs/iqube-electric/source/iqube-electric6a18216e2c432.jpg",
};

function getCategory(vehicle) {
  const type = (vehicle.type || "").toLowerCase();

  if (type.includes("electric") && type.includes("scooter")) {
    return "Electric Scooters";
  }

  if (type.includes("scooter")) {
    return "Scooters";
  }

  if (type.includes("electric")) {
    return "Electric Cars";
  }

  return "Cars";
}

function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getVehicles();
  }, []);

  async function getVehicles() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("vehicles")
      .select("*")
      .order("id");

    if (error) {
      console.error("Supabase error:", error);
      setError(error.message);
      setVehicles([]);
    } else {
      console.log("Vehicles loaded:", data);
      setVehicles(data || []);
    }

    setLoading(false);
  }

  const filteredVehicles = vehicles.filter((vehicle) => {
    const matchesSearch =
      `${vehicle.name} ${vehicle.type}`
        .toLowerCase()
        .includes(search.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" ||
      getCategory(vehicle) === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="vehicles-page">

      <section className="vehicles-heading">
        <p className="eyebrow">CHOOSE YOUR RIDE</p>

        <h1>Explore Our Vehicles</h1>

        <p>
          Find cars, electric vehicles and scooters
          for your next journey.
        </p>

        <input
          className="search-box"
          type="text"
          placeholder="Search by vehicle name or type..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="category-filters">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={
                selectedCategory === category
                  ? "category-btn active"
                  : "category-btn"
              }
              onClick={() => setSelectedCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </section>

      <section className="vehicle-grid">

        {loading && <p>Loading vehicles...</p>}

        {error && (
          <div className="error-message">
            <p>Unable to load vehicles: {error}</p>

            <button className="btn" onClick={getVehicles}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && filteredVehicles.length === 0 && (
          <p>No vehicles found in this category.</p>
        )}

        {!loading &&
          !error &&
          filteredVehicles.map((vehicle) => (
            <article className="vehicle-card" key={vehicle.id}>

              <img
                className="vehicle-image"
                src={
                  vehiclePhotos[vehicle.name] ||
                  vehicle.image_url ||
                  "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900"
                }
                alt={vehicle.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src =
                    "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=900";
                }}
              />

              <div className="vehicle-info">

                <span className="vehicle-type">
                  {vehicle.type}
                </span>

                <h2>{vehicle.name}</h2>

                <div className="vehicle-details">
                  <span>
                    👥 {vehicle.seats} Seats
                  </span>

                  <span>
                    ⚙️ {vehicle.transmission}
                  </span>
                </div>

                <div className="vehicle-footer">

                  <p className="vehicle-price">
                    ₹{Number(vehicle.price_per_day).toLocaleString("en-IN")}
                    <small> / day</small>
                  </p>

                  <Link
                    to={`/booking?vehicle=${vehicle.id}`}
                    className="btn"
                  >
                    Book Now
                  </Link>

                </div>
              </div>
            </article>
          ))}

      </section>
    </div>
  );
}

export default Vehicles;


