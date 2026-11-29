const assert = require('node:assert/strict');
const { test, after } = require('node:test');
const mongoose = require('mongoose');
const Club = require('../models/Club');
const Event = require('../models/Event');
const router = require('../routes/clubs');

function handler(method, routePath) {
  const layer = router.stack.find(entry => entry.route?.path === routePath && entry.route.methods[method]);
  return layer.route.stack.at(-1).handle;
}

const list = handler('get', '/');
const detail = handler('get', '/:id');
const create = handler('post', '/');
const update = handler('patch', '/:id');
const originals = {
  clubFind: Club.find,
  clubFindById: Club.findById,
  clubCreate: Club.create,
  eventFind: Event.find,
};

after(() => {
  Club.find = originals.clubFind;
  Club.findById = originals.clubFindById;
  Club.create = originals.clubCreate;
  Event.find = originals.eventFind;
});

function response() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = JSON.parse(JSON.stringify(value)); return this; },
  };
}

function editableClub(clubId, officers = []) {
  return {
    _id: clubId,
    name: 'Tech Club',
    campus: 'Hunter',
    description: 'Original description',
    officers,
    set(values) { Object.assign(this, values); },
    async save() {},
    toJSON() {
      return {
        _id: this._id,
        name: this.name,
        campus: this.campus,
        description: this.description,
        officers: this.officers,
      };
    },
  };
}

test('list returns approved clubs, sorted by name, and supports campus filtering', async () => {
  const clubs = [{ name: 'Tech Club' }];
  Club.find = filter => {
    assert.deepEqual(filter, { approved: true, campus: 'Hunter' });
    return {
      sort(order) {
        assert.deepEqual(order, { name: 1 });
        return Promise.resolve(clubs);
      },
    };
  };

  const res = response();
  await list({ query: { campus: 'Hunter' } }, res);
  assert.deepEqual(res.body, clubs);
});

test('list rejects invalid campus filters', async () => {
  for (const campus of [['Hunter'], 'Not a campus']) {
    const res = response();
    await list({ query: { campus } }, res);
    assert.equal(res.statusCode, 400);
  }
});

test('detail includes populated officers and only upcoming events in date order', async () => {
  const clubId = new mongoose.Types.ObjectId();
  const officers = [{ _id: new mongoose.Types.ObjectId(), name: 'Officer', campus: 'Hunter' }];
  const club = editableClub(clubId, officers);
  const events = [{ title: 'Upcoming event' }];

  Club.findById = id => {
    assert.equal(id, clubId.toString());
    return {
      populate(path, projection) {
        assert.equal(path, 'officers');
        assert.equal(projection, '_id name campus');
        return Promise.resolve(club);
      },
      select: async () => ({ officers }),
    };
  };
  Event.find = filter => {
    assert.equal(filter.hostClub, clubId);
    assert.ok(filter.dateTime.$gte instanceof Date);
    return {
      sort(order) {
        assert.deepEqual(order, { dateTime: 1 });
        return {
          populate(path, projection) {
            assert.equal(path, 'hostClub');
            assert.equal(projection, '_id name campus');
            return Promise.resolve(events);
          },
        };
      },
    };
  };

  const res = response();
  await detail({ params: { id: clubId.toString() } }, res);
  assert.deepEqual(res.body, {
    ...JSON.parse(JSON.stringify(club.toJSON())),
    upcomingEvents: events,
  });
});

test('detail returns 404 for invalid or missing club ids', async () => {
  Club.findById = () => ({
    populate: async () => null,
    select: async () => null,
  });
  for (const id of ['invalid', new mongoose.Types.ObjectId().toString()]) {
    const res = response();
    await detail({ params: { id } }, res);
    assert.equal(res.statusCode, 404);
    assert.deepEqual(res.body, { message: 'Club not found' });
  }
});

test('creation saves an unapproved club with its creator as officer', async () => {
  const userId = new mongoose.Types.ObjectId();
  Club.create = async values => {
    assert.deepEqual(values, {
      name: 'Tech Club',
      campus: 'Hunter',
      description: 'Build things',
      officers: [userId],
      approved: false,
    });
    return { ...values, _id: new mongoose.Types.ObjectId() };
  };

  const res = response();
  await create({
    user: { _id: userId },
    body: { name: ' Tech Club ', campus: 'Hunter', description: 'Build things' },
  }, res);
  assert.equal(res.statusCode, 201);
  assert.equal(res.body.name, 'Tech Club');
  assert.equal(res.body.approved, false);
  assert.deepEqual(res.body.officers, [userId.toString()]);
});

test('officer can patch club fields without requiring a global officer role', async () => {
  const userId = new mongoose.Types.ObjectId();
  const clubId = new mongoose.Types.ObjectId();
  const club = editableClub(clubId, [userId]);
  let lookupCount = 0;
  Club.findById = () => {
    lookupCount += 1;
    if (lookupCount === 1) return Promise.resolve(club);
    return {
      select: async fields => {
        assert.equal(fields, 'officers');
        return club;
      },
    };
  };

  const res = response();
  await update({
    params: { id: clubId.toString() },
    user: { _id: userId, role: 'student' },
    body: { name: 'Updated Club', description: 'Updated description' },
  }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.name, 'Updated Club');
  assert.equal(res.body.campus, 'Hunter');
  assert.equal(res.body.description, 'Updated description');
});

test('non-officers cannot patch clubs and invalid fields are rejected', async () => {
  const userId = new mongoose.Types.ObjectId();
  const clubId = new mongoose.Types.ObjectId();
  const club = editableClub(clubId, []);
  let lookupCount = 0;
  Club.findById = () => {
    lookupCount += 1;
    if (lookupCount === 1) return Promise.resolve(club);
    return { select: async () => club };
  };

  const forbidden = response();
  await update({
    params: { id: clubId.toString() },
    user: { _id: userId, role: 'officer' },
    body: { name: 'Updated Club' },
  }, forbidden);
  assert.equal(forbidden.statusCode, 403);

  for (const body of [{ approved: true }, { campus: 'Not a campus' }, {}]) {
    const invalid = response();
    await update({ params: { id: clubId.toString() }, user: { _id: userId }, body }, invalid);
    assert.equal(invalid.statusCode, 400);
  }
});
