/*
  Event model for CUNY-Connect.
  This file defines the schema for an event hosted by a club.
  Each event will have a title, a date and time, a location, a campus, a category
  such as academic, social, or career, the club hosting it, and a description.
  An event can also have an end time and a capacity, and it stays a draft that only its officers see until it is published.
  Owner: Person 2
*/
const mongoose = require('mongoose');
const { CAMPUSES, CATEGORIES } = require('../constants');

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: String,
  dateTime: { type: Date, required: true, index: true },
  endDateTime: { type: Date, default: null },
  location: String,
  campus: { type: String, enum: CAMPUSES, index: true },
  category: { type: String, enum: CATEGORIES, index: true },
  hostClub: { type: mongoose.Schema.Types.ObjectId, ref: 'Club', required: true },
  capacity: { type: Number, min: 1, default: null },
  // Events made before drafts existed have no status, so the routes treat anything that is not a draft as published.
  status: { type: String, enum: ['published', 'draft'], default: 'published', index: true },
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);
