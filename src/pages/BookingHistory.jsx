
import { useEffect, useState } from "react";
import { supabase } from "../supabase";

function BookingHistory() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchBookings();
  }, []);

  async function fetchBookings() {
    setLoading(true);
    setError("");

    const { data: { user }, error: userError } =
      await supabase.auth.getUser();

    if (userError || !user) {
      setError("Please log in to view your bookings.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
      setBookings([]);
    } else {
      setBookings(data || []);
    }

    setLoading(false);
  }

  return (
    <div className="history-page">
      <section className="history-heading">
        <p className="eyebrow">YOUR DRIVE EASY ACCOUNT</p>
        <h1>My Booking History</h1>
        <p>View your submitted vehicle booking requests.</p>
      </section>

      <section className="history-content">
        <div className="history-top">
          <h2>Recent Bookings</h2>
          <button className="btn" onClick={fetchBookings}>
            ↻ Refresh
          </button>
        </div>

        {loading && <p>Loading your bookings...</p>}

        {error && <p className="error-message">{error}</p>}

        {!loading && !error && bookings.length === 0 && (
          <div className="empty-history">
            <span>🚘</span>
            <h3>No bookings yet</h3>
            <p>Your submitted bookings will appear here.</p>
          </div>
        )}

        {!loading && !error && bookings.map((booking) => (
          <article className="history-card" key={booking.id}>
            <div className="history-card-top">
              <h3>Booking #{booking.id}</h3>
              <span className="status-badge">
                {booking.status || "Pending"}
              </span>
            </div>

            <p><strong>Customer:</strong> {booking.customer_name}</p>
            <p><strong>Email:</strong> {booking.email}</p>
            <p><strong>Phone:</strong> {booking.phone}</p>
            <p><strong>Vehicle ID:</strong> {booking.vehicle_id}</p>

            <div className="booking-time-details">
              <div>
                <h4>🟢 Pickup</h4>
                <p>{booking.pickup_date}</p>
                <p>{booking.pickup_time || "Not available"}</p>
              </div>

              <div>
                <h4>🔴 Return</h4>
                <p>{booking.return_date}</p>
                <p>{booking.return_time || "Not available"}</p>
              </div>
            </div>

            <p>
              <strong>Pickup Location:</strong>{" "}
              {booking.pickup_location}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}

export default BookingHistory;
