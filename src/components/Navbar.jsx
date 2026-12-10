
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../supabase";

function Navbar({ user }) {
  const navigate = useNavigate();

  async function handleLogout() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    navigate("/login");
  }

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        🚘 DriveEasy
      </Link>

      <div className="navbar-links">
        <Link to="/">Home</Link>
        <Link to="/vehicles">Vehicles</Link>

        {user ? (
          <>
            <Link to="/booking">Book Vehicle</Link>
            <Link to="/history">Booking History</Link>
            <Link to="/payments">Payments</Link>

            <button
              className="logout-btn"
              onClick={handleLogout}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
