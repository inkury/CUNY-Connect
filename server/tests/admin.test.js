const assert = require('node:assert/strict');
const { test, afterEach } = require('node:test');
const mongoose = require('mongoose');
const Club = require('../models/Club');
const User = require('../models/User');
const router = require('../routes/admin');

function handler(method, routePath) {
  const layer = router.stack.find(entry => entry.route?.path === routePath && entry.route.methods[method]);
  return layer.route.stack.at(-1).handle;
}

function response() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = JSON.parse(JSON.stringify(value)); return this; },
  };
}

const pending = handler('get', '/clubs/pending');
const approve = handler('patch', '/clubs/:id/approve');
const originals = {
  clubFind: Club.find,
  clubFindById: Club.findById,
  userUpdateMany: User.updateMany,
};

afterEach(() => {
  Club.find = originals.clubFind;
  Club.findById = originals.clubFindById;
  User.updateMany = originals.userUpdateMany;
});

test('pending clubs are listed oldest first', async () => {
  const clubs = [{ name: 'Oldest' }, { name: 'Newest' }];
  Club.find = filter => {
    assert.deepEqual(filter, { approved: false });
    return {
      sort(order) {
        assert.deepEqual(order, { createdAt: 1 });
        return Promise.resolve(clubs);
      },
    };
  };

  const res = response();
  await pending({}, res);
  assert.deepEqual(res.body, clubs);
});

test('approval marks the club approved and promotes student officers', async () => {
  const clubId = new mongoose.Types.ObjectId();
  const officerId = new mongoose.Types.ObjectId();
  const club = {
    _id: clubId,
    officers: [officerId],
    approved: false,
    async save() {},
  };
  Club.findById = async id => {
    assert.equal(id, clubId.toString());
    return club;
  };
  User.updateMany = async (filter, update) => {
    assert.deepEqual(filter, { _id: { $in: [officerId] }, role: 'student' });
    assert.deepEqual(update, { $set: { role: 'officer' } });
  };

  const res = response();
  await approve({ params: { id: clubId.toString() } }, res);

  assert.equal(club.approved, true);
  assert.deepEqual(res.body, {
    _id: clubId.toString(),
    officers: [officerId.toString()],
    approved: true,
  });
});

test('approval returns 404 for invalid or missing club ids', async () => {
  Club.findById = async () => null;
  User.updateMany = async () => assert.fail('officers should not be updated');

  for (const id of ['invalid', new mongoose.Types.ObjectId().toString()]) {
    const res = response();
    await approve({ params: { id } }, res);
    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, { message: 'Club not found' });
  }
});

test('all admin routes require an admin', () => {
  assert.equal(router.stack[0].handle.name, 'protect');
  const requireAdmin = router.stack[1].handle;
  const forbidden = response();
  requireAdmin({ user: { role: 'student' } }, forbidden, () => assert.fail('student should be rejected'));
  assert.equal(forbidden.statusCode, 403);

  let continued = false;
  requireAdmin({ user: { role: 'admin' } }, response(), () => { continued = true; });
  assert.equal(continued, true);
});
