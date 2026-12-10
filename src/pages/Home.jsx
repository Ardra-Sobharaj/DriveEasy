
import { Link } from "react-router-dom";

function Home() {
  return (
    <div className="home-page">
      <section className="hero">
        <div className="hero-content">
          <p className="eyebrow">YOUR JOURNEY, YOUR WAY</p>

          <h1>Find the perfect ride for every journey.</h1>

          <p>
            Explore comfortable, reliable and affordable vehicles.
            Book your next ride in just a few clicks.
          </p>

          <Link to="/vehicles" className="btn hero-btn">
            Explore Vehicles →
          </Link>
        </div>
      </section>

      <section className="features">
        <div className="feature">
          <span>🚘</span>
          <h3>Wide Vehicle Choice</h3>
          <p>Choose from cars for every kind of journey.</p>
        </div>

        <div className="feature">
          <span>💳</span>
          <h3>Clear Daily Pricing</h3>
          <p>See the rental price before you book.</p>
        </div>

        <div className="feature">
          <span>📅</span>
          <h3>Easy Booking</h3>
          <p>Submit your booking details online.</p>
        </div>
      </section>

      <section className="home-bottom">
        <div>
          <p className="eyebrow">READY TO HIT THE ROAD?</p>
          <h2>Your next journey starts here.</h2>
          <p>Find a vehicle that suits your plans and budget.</p>
        </div>

        <Link to="/vehicles" className="btn">
          Browse Vehicles
        </Link>
      </section>
    </div>
  );
}

export default Home;
