require('dotenv').config();
const mongoose = require('mongoose');
const Task = require('../src/models/Task');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskManager');
  await Task.findOneAndUpdate(
    { title: 'Study TypeScript' },
    { $setOnInsert: { title: 'Study TypeScript', description: 'Read the documentation and make notes.', status: 'TODO', createdOn: new Date('2024-08-16T00:00:00.000Z'), deadline: new Date('2024-08-19T00:00:00.000Z') } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
  console.log('Sample task is ready.');
  await mongoose.disconnect();
}

seed().catch(async (error) => { console.error(error); await mongoose.disconnect(); process.exit(1); });
