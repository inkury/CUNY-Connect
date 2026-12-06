/*
  Club routes for CUNY-Connect.
  This file handles listing clubs, showing a club's profile, requesting a new club, and editing a club.
  Owner: Person 2
*/
const express = require('express');
const mongoose = require('mongoose');
const Club = require('../models/Club');
const Event = require('../models/Event');
const { CAMPUSES } = require('../constants');
const { protect, isClubOfficer } = require('../middleware/auth');

const router = express.Router();
const clubFields = ['name', 'campus', 'description'];
const populatedOfficers = '_id name campus';
const populatedHostClub = '_id name campus';

function validateClubFields(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Request body must be an object' };
  }

  const unknownField = Object.keys(body).find(field => !clubFields.includes(field));
  if (unknownField) return { error: `Unknown club field: ${unknownField}` };

  const values = {};
  for (const field of clubFields) {
    if (!Object.hasOwn(body, field)) continue;
    const value = body[field];
    if (typeof value !== 'string') {
      return { error: `${field} must be a string` };
    }
    if (field === 'name' && value.trim() === '') {
      return { error: 'name is required' };
    }
    if (field === 'campus' && !CAMPUSES.includes(value)) {
      return { error: 'campus must be a valid campus' };
    }
    values[field] = field === 'name' ? value.trim() : value;
  }

  if (!partial && clubFields.some(field => !Object.hasOwn(values, field))) {
    return { error: 'name, campus, and description are required' };
  }
  if (partial && Object.keys(values).length === 0) {
    return { error: 'At least one club field is required' };
  }

  return { values };
}

router.get('/', async (req, res) => {
  const filter = { approved: true };
  if (req.query.campus !== undefined) {
    if (typeof req.query.campus !== 'string') {
      return res.status(400).json({ message: 'campus must be a string' });
    }
    if (!CAMPUSES.includes(req.query.campus)) {
      return res.status(400).json({ message: 'campus must be a valid campus' });
    }
    filter.campus = req.query.campus;
  }

  const clubs = await Club.find(filter).sort({ name: 1 });
  return res.json(clubs);
});

router.get('/:id', async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(404).json({ message: 'Club not found' });
  }

  const club = await Club.findById(req.params.id).populate('officers', populatedOfficers);
  if (!club) return res.status(404).json({ message: 'Club not found' });

  const upcomingEvents = await Event.find({
    hostClub: club._id,
    dateTime: { $gte: new Date() },
    status: { $ne: 'draft' },
  })
    .sort({ dateTime: 1 })
    .populate('hostClub', populatedHostClub);

  return res.json({ ...club.toJSON(), upcomingEvents });
});

// Any logged-in student can request a club; its creator is immediately recorded as an officer.
router.post('/', protect, async (req, res) => {
  const { values, error } = validateClubFields(req.body);
  if (error) return res.status(400).json({ message: error });

  const club = await Club.create({
    ...values,
    officers: [req.user._id],
    approved: false,
  });
  return res.status(201).json(club);
});

router.patch('/:id', protect, async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(404).json({ message: 'Club not found' });
  }

  const { values, error } = validateClubFields(req.body, { partial: true });
  if (error) return res.status(400).json({ message: error });

  const club = await Club.findById(req.params.id);
  if (!club) return res.status(404).json({ message: 'Club not found' });
  if (!await isClubOfficer(req.user, req.params.id)) {
    return res.status(403).json({ message: 'Only a club officer can manage this club' });
  }

  club.set(values);
  await club.save();
  return res.json(club);
});

module.exports = router;
