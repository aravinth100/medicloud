import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      // Optional as patient can upload reports on their own
    },
    title: {
      type: String,
      required: [true, 'Report title is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['Lab Result', 'Radiology', 'Prescription', 'Discharge Summary', 'Other'],
      default: 'Other',
    },
    fileUrl: {
      type: String,
      required: [true, 'File URL is required'],
    },
    fileType: {
      type: String,
      enum: ['pdf', 'png', 'jpg', 'jpeg'],
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Report = mongoose.model('Report', reportSchema);
export default Report;
