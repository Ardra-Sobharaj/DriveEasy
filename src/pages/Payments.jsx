
import { useEffect, useState } from "react";
import { supabase } from "../supabase";

function Payments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchPayments();
  }, []);

  async function fetchPayments() {
    setLoading(true);
    setError("");

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError || !user) {
      setError("Please log in to view your payments.");
      setLoading(false);
      return;
    }

    const { data, error: paymentError } = await supabase
      .from("bookings")
      .select(`
        id,
        total_price,
        payment_status,
        payment_method,
        status,
        created_at,
        vehicles(name)
      `)
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (paymentError) {
      setError(paymentError.message);
    } else {
      setPayments(data || []);
    }

    setLoading(false);
  }

  const totalAmount = payments.reduce(
    (sum, payment) => sum + Number(payment.total_price || 0),
    0
  );

  const paidAmount = payments
    .filter((payment) => payment.payment_status === "Paid")
    .reduce(
      (sum, payment) => sum + Number(payment.total_price || 0),
      0
    );

  return (
    <div className="payments-page">

      <section className="payments-hero">
        <p>DRIVEEASY ACCOUNT</p>
        <h1>Payment Management</h1>
        <span>
          Manage your rental charges and payment records.
        </span>
      </section>

      <div className="payment-stats">

        <div className="payment-stat-card">
          <span>Total Bookings</span>
          <h2>{payments.length}</h2>
        </div>

        <div className="payment-stat-card">
          <span>Total Rental Amount</span>
          <h2>₹{totalAmount.toLocaleString("en-IN")}</h2>
        </div>

        <div className="payment-stat-card">
          <span>Paid Amount</span>
          <h2>₹{paidAmount.toLocaleString("en-IN")}</h2>
        </div>

      </div>

      <section className="payments-container">

        <div className="payments-section-heading">
          <div>
            <h2>My Payments</h2>
            <p>Your recent vehicle rental transactions</p>
          </div>

          <button onClick={fetchPayments} className="payment-refresh">
            ↻ Refresh
          </button>
        </div>

        {loading && (
          <p className="payment-message">Loading payments...</p>
        )}

        {error && (
          <p className="payment-error">{error}</p>
        )}

        {!loading && !error && payments.length === 0 && (
          <div className="payment-empty">
            <h3>No payments yet</h3>
            <p>Your rental payment records will appear here.</p>
          </div>
        )}

        <div className="payment-list">
          {!loading && payments.map((payment) => (
            <div className="payment-card" key={payment.id}>

              <div className="payment-card-top">
                <div className="payment-vehicle-icon">🚘</div>

                <div className="payment-vehicle-details">
                  <h3>{payment.vehicles?.name || "Vehicle"}</h3>
                  <p>Booking ID: #{payment.id}</p>
                </div>

                <span className={
                  payment.payment_status === "Paid"
                    ? "payment-status paid"
                    : "payment-status unpaid"
                }>
                  {payment.payment_status || "Unpaid"}
                </span>
              </div>

              <div className="payment-card-details">

                <div>
                  <span>Rental Amount</span>
                  <strong>
                    ₹{Number(payment.total_price || 0).toLocaleString("en-IN")}
                  </strong>
                </div>

                <div>
                  <span>Payment Method</span>
                  <strong>
                    {payment.payment_method || "Not selected"}
                  </strong>
                </div>

                <div>
                  <span>Booking Status</span>
                  <strong>{payment.status}</strong>
                </div>

              </div>

              <div className="payment-card-footer">
                <span>
                  {payment.created_at
                    ? new Date(payment.created_at).toLocaleDateString("en-IN")
                    : ""}
                </span>
                <span>DriveEasy Rental</span>
              </div>

            </div>
          ))}
        </div>

      </section>
    </div>
  );
}

export default Payments;
