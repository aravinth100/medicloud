import Report from '../models/Report.js';
import User from '../models/User.js';
import fs from 'fs';
import path from 'path';
import { sendNotification } from '../utils/sendNotification.js';

// @desc    Upload medical report
// @route   POST /api/reports
// @access  Private
export const uploadReport = async (req, res, next) => {
  try {
    const { title, category, patientId } = req.body;
    
    if (!req.file) {
      res.statusCode = 400;
      throw new Error('Please upload a file');
    }

    // Determine patient ID (if patient: upload for self. If doctor: upload for target patientId)
    let finalPatientId;
    let finalDoctorId = null;

    if (req.user.role === 'patient') {
      finalPatientId = req.user.id;
    } else {
      if (!patientId) {
        res.statusCode = 400;
        throw new Error('Patient ID is required for doctor uploads');
      }
      finalPatientId = patientId;
      finalDoctorId = req.user.id;
    }

    // Check if patient exists
    const patientExists = await User.findById(finalPatientId);
    if (!patientExists || patientExists.role !== 'patient') {
      res.statusCode = 404;
      throw new Error('Patient not found');
    }

    const fileUrl = `/uploads/reports/${req.file.filename}`;
    const fileExtension = path.extname(req.file.originalname).replace('.', '').toLowerCase();

    const report = await Report.create({
      patientId: finalPatientId,
      doctorId: finalDoctorId,
      title,
      category: category || 'Other',
      fileUrl,
      fileType: fileExtension,
    });

    const io = req.app.get('socketio');
    
    // Send notification if doctor uploaded for patient
    if (req.user.role === 'doctor') {
      await sendNotification(io, {
        userId: finalPatientId,
        title: 'New Medical Report Uploaded',
        message: `Dr. ${req.user.firstName} ${req.user.lastName} has uploaded a new report: "${title}".`,
      });
    }

    res.status(201).json({
      success: true,
      message: 'Report uploaded successfully',
      data: report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reports
// @route   GET /api/reports
// @access  Private
export const getReports = async (req, res, next) => {
  try {
    let query = {};

    if (req.user.role === 'patient') {
      query.patientId = req.user.id;
    } else {
      // Doctor can filter by patientId to view that patient's reports
      const { patientId } = req.query;
      if (patientId) {
        query.patientId = patientId;
      } else {
        // If no patientId specified, return reports where this doctor uploaded
        query.doctorId = req.user.id;
      }
    }

    const reports = await Report.find(query)
      .populate('patientId', 'firstName lastName email profileImage')
      .populate('doctorId', 'firstName lastName specialization')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reports.length,
      data: reports,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Download report file
// @route   GET /api/reports/:id/download
// @access  Private
export const downloadReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      res.statusCode = 404;
      throw new Error('Report not found');
    }

    // Verify authorized user (patient or doctor uploaded it or patient's doctor)
    const isPatient = report.patientId.toString() === req.user.id;
    const isDoctor = report.doctorId && report.doctorId.toString() === req.user.id;
    
    if (!isPatient && !isDoctor && req.user.role !== 'doctor') {
      res.statusCode = 403;
      throw new Error('Not authorized to access this report');
    }

    // Construct full file path on local server
    const relativePath = report.fileUrl; // e.g. /uploads/reports/xyz.pdf
    const absolutePath = path.resolve(relativePath.substring(1)); // remove starting slash

    if (!fs.existsSync(absolutePath)) {
      res.statusCode = 404;
      throw new Error('Physical file not found on server');
    }

    res.download(absolutePath, `${report.title}.${report.fileType}`);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete report
// @route   DELETE /api/reports/:id
// @access  Private
export const deleteReport = async (req, res, next) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      res.statusCode = 404;
      throw new Error('Report not found');
    }

    // Auth verification (must be owner/uploader)
    const isPatient = report.patientId.toString() === req.user.id;
    const isDoctor = report.doctorId && report.doctorId.toString() === req.user.id;

    if (!isPatient && !isDoctor) {
      res.statusCode = 403;
      throw new Error('Not authorized to delete this report');
    }

    // Delete local file
    const absolutePath = path.resolve(report.fileUrl.substring(1));
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }

    await report.deleteOne();

    res.json({
      success: true,
      message: 'Report deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
