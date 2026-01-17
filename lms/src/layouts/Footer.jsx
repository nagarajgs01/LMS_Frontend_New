import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="footerContainer">
    <div className="footer-container">
      {/* Left Section */}
      <div className="footer-brand">
        <h2>COURSISTANT</h2>
        <div className="footer-logo">
            <Link to="/"  onClick={() => window.scrollTo(0, 0)}>
              <img src="/assets/coursistant_logo.png" alt="Logo" className="footer-logo-img" />
            </Link>
        </div>
        {/* <div className="privacy-link">
          <a href="/privacy">Privacy Policy & Terms of Use</a>
        </div> */}
      </div>

      {/* Navigation Sections */}
      <div className="footer-links">
        <div className="footer-column">
          <h3>Company</h3>
          <ul>
            <li><a href="/privacy">Privacy Policy & Terms of Use</a></li>
            <li><a href="/aboutus">About Us</a></li>
            <li><a href="/contact">Contact Us</a></li>
          </ul>
        </div>

        <div className="footer-column">
          <h3>Products</h3>
          <ul>
            <li><a href="/product/learn">CAT Learn</a></li>
            <li><a href="/product/skill">CAT Skill</a></li>
            <li><a href="/product/career">CAT Career</a></li>
          </ul>
        </div>
      </div>
    </div>
  </footer>
  );
};

export default Footer;
