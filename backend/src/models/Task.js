const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  status: { type: String, enum: ['TODO', 'DONE'], default: 'TODO', required: true },
  linkedFile: {
    data: { type: Buffer },
    contentType: { type: String, enum: ['application/pdf'] },
    fileName: { type: String, trim: true },
  },
  createdOn: { type: Date, required: true, default: Date.now },
  deadline: { type: Date, required: true },
}, { timestamps: false });

module.exports = mongoose.model('Task', taskSchema);
