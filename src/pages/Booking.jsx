
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "../supabase";

function Booking() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const vehicleId = searchParams.get("vehicle");
  const today = new Date().toLocaleDateString("en-CA");

  const [vehicle, setVehicle] = useState(null);
  const [form, setForm] = useState({
    customer_name: "",
    email: "",
    phone: "",
    pickup_date: "",
    pickup_time: "",
    return_date: "",
    return_time: "",
    pickup_location: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    async function fetchVehicle() {
      if (!vehicleId) return;

      const { data, error } = await supabase
        .from("vehicles")
        .select("*")
        .eq("id", Number(vehicleId))
        .single();

      if (error) {
        setError("Could not load vehicle details.");
      } else {
        setVehicle(data);
      }
    }

    fetchVehicle();
  }, [vehicleId]);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  function getRentalDays() {
    if (!form.pickup_date || !form.return_date) return 0;

    const pickup = new Date(`${form.pickup_date}T00:00:00`);
    const returning = new Date(`${form.return_date}T00:00:00`);

    return Math.ceil(
      (returning - pickup) / (1000 * 60 * 60 * 24)
    );
  }

  const rentalDays = getRentalDays();

  const totalPrice =
    vehicle && rentalDays > 0
      ? Number(vehicle.price_per_day) * rentalDays
      : 0;

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    // Phone number must contain exactly 10 digits
    if (!/^[0-9]{10}$/.test(form.phone)) {
      setError("Phone number must contain exactly 10 digits.");
      return;
    }

    if (!vehicleId || !vehicle) {
      setError("Please select a valid vehicle.");
      return;
    }

    if (form.pickup_date < today) {
      setError("Pickup date cannot be in the past.");
      return;
    }

    const pickup = new Date(
      `${form.pickup_date}T${form.pickup_time}`
    );

    const returning = new Date(
      `${form.return_date}T${form.return_time}`
    );

    if (returning <= pickup) {
      setError("Return date and time must be after pickup.");
      return;
    }

    if (totalPrice <= 0) {
      setError("Please select valid rental dates.");
      return;
    }

    setLoading(true);

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        setError("Please log in before booking.");
        navigate("/login");
        return;
      }

      const { data: existingBookings, error: availabilityError } =
        await supabase
          .from("bookings")
          .select("id, pickup_date, return_date, status")
          .eq("vehicle_id", Number(vehicleId))
          .in("status", ["Pending", "Confirmed"])
          .lte("pickup_date", form.return_date)
          .gte("return_date", form.pickup_date);

      if (availabilityError) {
        throw availabilityError;
      }

      if (existingBookings && existingBookings.length > 0) {
        setError(
          "This vehicle is already booked for those dates. Please choose different dates."
        );
        return;
      }

      const { error: bookingError } = await supabase
        .from("bookings")
        .insert({
          user_id: user.id,
          customer_name: form.customer_name,
          email: form.email,
          phone: form.phone,
          vehicle_id: Number(vehicleId),
          pickup_date: form.pickup_date,
          pickup_time: form.pickup_time,
          return_date: form.return_date,
          return_time: form.return_time,
          pickup_location: form.pickup_location,
          total_price: totalPrice,
          payment_status: "Unpaid",
          payment_method: null,
          payment_reference: null,
          status: "Pending",
        });

      if (bookingError) {
        throw bookingError;
      }

      alert(
        `Booking submitted successfully!\nEstimated rental cost: ₹${totalPrice.toLocaleString("en-IN")}\nPayment status: Unpaid`
      );

      navigate("/history");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="booking-page">
      <section className="booking-banner">
        <p className="eyebrow">RESERVE YOUR RIDE</p>
        <h1>Let's plan your next journey.</h1>
        <p>Choose your vehicle, dates and preferred timings.</p>
      </section>

      <div className="booking-layout">
        <form className="booking-form" onSubmit={handleSubmit}>
          <h2>Booking Details</h2>

          {vehicle && (
            <div className="price-summary">
              <h3>{vehicle.name}</h3>
              <p>
                Daily rental rate: ₹
                {Number(vehicle.price_per_day).toLocaleString("en-IN")}
              </p>
            </div>
          )}

          <label>Full Name</label>
          <input
            type="text"
            name="customer_name"
            placeholder="Enter your full name"
            value={form.customer_name}
            onChange={handleChange}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            name="phone"
            placeholder="Enter exactly 10 digits"
            value={form.phone}
            onChange={(e) => {
              const digits = e.target.value
                .replace(/[^0-9]/g, "")
                .slice(0, 10);

              setForm((previousForm) => ({
                ...previousForm,
                phone: digits,
              }));
            }}
            inputMode="numeric"
            pattern="[0-9]{10}"
            minLength={10}
            maxLength={10}
            title="Phone number must contain exactly 10 digits"
            required
          />

          <div className="date-time-grid">
            <div>
              <label>Pickup Date</label>
              <input
                type="date"
                name="pickup_date"
                value={form.pickup_date}
                onChange={handleChange}
                min={today}
                required
              />
            </div>

            <div>
              <label>Pickup Time</label>
              <input
                type="time"
                name="pickup_time"
                value={form.pickup_time}
                onChange={handleChange}
                required
              />
            </div>

            <div>
              <label>Return Date</label>
              <input
                type="date"
                name="return_date"
                value={form.return_date}
                onChange={handleChange}
                min={form.pickup_date || today}
                required
              />
            </div>

            <div>
              <label>Return Time</label>
              <input
                type="time"
                name="return_time"
                value={form.return_time}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <label>Pickup Location</label>
          <input
            type="text"
            name="pickup_location"
            placeholder="Enter pickup location"
            value={form.pickup_location}
            onChange={handleChange}
            required
          />

          <div className="price-summary">
            <h3>Payment Summary</h3>
            <p>Rental days: {rentalDays}</p>
            <p>
              Price per day: ₹
              {vehicle
                ? Number(vehicle.price_per_day).toLocaleString("en-IN")
                : "0"}
            </p>
            <h2>
              Total: ₹{totalPrice.toLocaleString("en-IN")}
            </h2>
            <p>Payment status: Unpaid</p>
            <small>
              This is an estimate. No payment is collected yet.
            </small>
          </div>

          {error && (
            <p className="error-message">{error}</p>
          )}

          <button
            type="submit"
            className="btn"
            disabled={loading || !vehicle}
          >
            {loading ? "Submitting..." : "Confirm Booking →"}
          </button>
        </form>

        <aside className="booking-side">
          <div className="booking-side-image"></div>
          <h3>Your journey starts here!</h3>
          <p>
            Reserve your vehicle and review your rental cost
            before payment.
          </p>
          <div className="booking-benefit">
            ✓ Vehicle availability checking
          </div>
          <div className="booking-benefit">
            ✓ Automatic rental cost calculation
          </div>
          <div className="booking-benefit">
            ✓ Payment status tracking
          </div>
        </aside>
      </div>
    </div>
  );
}

export default Booking;
