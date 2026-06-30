import { Link } from "react-router-dom";
import { FaHospitalSymbol } from "react-icons/fa";
import { motion } from "framer-motion";

function Navbar() {
  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      className="fixed top-0 left-0 w-full z-50 bg-white/80 backdrop-blur-lg shadow-md"
    >
      <div className="max-w-7xl mx-auto px-8 py-5 flex justify-between items-center">

        <div className="flex items-center gap-3">

          <div className="bg-red-600 p-3 rounded-2xl text-white">
            <FaHospitalSymbol className="text-2xl" />
          </div>

          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-red-600 to-rose-500 bg-clip-text text-transparent">
              MediCloud
            </h1>

            <p className="text-xs text-gray-500">
              Smart Healthcare Platform
            </p>
          </div>

        </div>

        <div className="flex gap-8 text-gray-700 font-medium">

          <Link to="/">Home</Link>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>

        </div>

      </div>
    </motion.nav>
  );
}

export default Navbar;