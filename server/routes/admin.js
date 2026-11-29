/*
  Admin routes for CUNY-Connect.
  This file lets admins see clubs waiting for approval and approve them.
  Owner: Person 2
*/
const express = require('express');
const mongoose = require('mongoose');
const Club = require('../models/Club');
const User = require('../models/User');
const { protect, requireRole } = require('../middleware/auth');

const router = express.Router();

router.use(protect, requireRole('admin'));

router.get('/clubs/pending', async (req, res) => {
  const clubs = await Club.find({ approved: false }).sort({ createdAt: 1 });
  return res.json(clubs);
});

router.patch('/clubs/:id/approve', async (req, res) => {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(404).json({ message: 'Club not found' });
  }

  const club = await Club.findById(req.params.id);
  if (!club) return res.status(404).json({ message: 'Club not found' });

  club.approved = true;
  await club.save();
  await User.updateMany(
    { _id: { $in: club.officers }, role: 'student' },
    { $set: { role: 'officer' } },
  );

  return res.json(club);
});

module.exports = router;
