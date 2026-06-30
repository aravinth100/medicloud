import { useState } from "react";

function BookingModal({ closeModal }) {

  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    setSuccess(true);

    setTimeout(() => {
      closeModal();
    }, 2000);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">

      <div className="bg-white p-10 rounded-[40px] w-[600px] shadow-2xl">

        {!success ? (

          <>
            <div className="flex justify-between items-center">

              <h1 className="text-4xl font-bold text-slate-100">
                Book Appointment
              </h1>

              <button
                onClick={closeModal}
                className="text-4xl text-gray-500 hover:text-red-500"
              >
                ×
              </button>

            </div>

            <form
              onSubmit={handleSubmit}
              className="mt-10 space-y-5"
            >

              <input
                type="text"
                placeholder="Patient Name"
                required
                className="w-full p-5 rounded-2xl bg-slate-800 outline-none"
              />

              <select
                required
                className="w-full p-5 rounded-2xl bg-slate-800 outline-none"
              >

                <option value="">
                  Select Doctor
                </option>

                <option>
                  Dr. Sarah Wilson
                </option>

                <option>
                  Dr. David Lee
                </option>

              </select>

              <div className="grid grid-cols-2 gap-5">

                <input
                  type="date"
                  required
                  className="p-5 rounded-2xl bg-slate-800 outline-none"
                />

                <input
                  type="time"
                  required
                  className="p-5 rounded-2xl bg-slate-800 outline-none"
                />

              </div>

              <textarea
                rows="4"
                placeholder="Symptoms..."
                className="w-full p-5 rounded-2xl bg-slate-800 outline-none resize-none"
              ></textarea>

              <button
                type="submit"
                className="w-full bg-gradient-to-r from-red-700 to-red-500 text-white py-5 rounded-2xl text-lg font-semibold hover:scale-105 transition"
              >

                Confirm Appointment

              </button>

            </form>
          </>

        ) : (

          <div className="text-center py-10">

            <div className="text-7xl">
              ✅
            </div>

            <h2 className="text-4xl font-bold text-slate-100 mt-6">
              Appointment Confirmed
            </h2>

            <p className="text-gray-500 mt-4 text-lg">
              Your appointment has been booked successfully.
            </p>

          </div>

        )}

      </div>

    </div>
  );
}

export default BookingModal;