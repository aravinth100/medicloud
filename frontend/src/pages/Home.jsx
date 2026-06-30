import Navbar from "../components/common/Navbar";
import {
  FaUserMd,
  FaHeartbeat,
  FaNotesMedical
} from "react-icons/fa";

import { motion } from "framer-motion";

function Home() {
  return (
    <div className="bg-slate-950 min-h-screen">

      <Navbar />

      {/* HERO SECTION */}

      <section className="pt-40 px-8">

        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">

          <motion.div
            initial={{ opacity: 0, x: -80 }}
            animate={{ opacity: 1, x: 0 }}
          >

            <h1 className="text-6xl font-bold leading-tight text-slate-100">

              Healthcare
              <span className="text-red-600">
                {" "}Made Smart
              </span>

            </h1>

            <p className="mt-8 text-xl text-gray-600 leading-relaxed">

              MediCloud helps patients and doctors manage
              appointments, reports, and prescriptions securely
              with cloud technology.

            </p>

            <div className="flex gap-5 mt-10">

              <button className="bg-red-600 text-white px-8 py-4 rounded-2xl shadow-lg hover:scale-105 hover:bg-red-700 transition">
                Get Started
              </button>

              <button className="border-2 border-red-600 text-red-600 px-8 py-4 rounded-2xl hover:bg-red-600 hover:text-white transition">
                Learn More
              </button>

            </div>

          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
          >

            <img
              src="https://images.unsplash.com/photo-1584515933487-779824d29309"
              alt="doctor"
              className="rounded-[40px] shadow-2xl"
            />

          </motion.div>

        </div>

      </section>

      {/* FEATURE CARDS */}

      <section className="max-w-7xl mx-auto py-24 px-8">

        <div className="grid md:grid-cols-3 gap-8">

          <div className="bg-white p-10 rounded-[30px] shadow-xl card-hover">

            <FaUserMd className="text-5xl text-red-600" />

            <h2 className="text-3xl font-bold mt-6 text-slate-100">
              Expert Doctors
            </h2>

            <p className="mt-4 text-gray-600">
              Connect with experienced healthcare professionals.
            </p>

          </div>

          <div className="bg-white p-10 rounded-[30px] shadow-xl card-hover">

            <FaHeartbeat className="text-5xl text-red-600" />

            <h2 className="text-3xl font-bold mt-6 text-slate-100">
              Health Monitoring
            </h2>

            <p className="mt-4 text-gray-600">
              Track appointments, reports and prescriptions.
            </p>

          </div>

          <div className="bg-white p-10 rounded-[30px] shadow-xl card-hover">

            <FaNotesMedical className="text-5xl text-green-500" />

            <h2 className="text-3xl font-bold mt-6 text-slate-100">
              Cloud Records
            </h2>

            <p className="mt-4 text-gray-600">
              Securely store medical records in the cloud.
            </p>

          </div>

        </div>

      </section>

    </div>
  );
}

export default Home;