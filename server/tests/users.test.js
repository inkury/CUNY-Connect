/*
  Tests for the saved, following, and dashboard routes in routes/users.js.
  These tests call the route handlers directly with fake requests, and they replace the model
  methods with stubs, so they run without a database.
  Owner: Person 4
  TODO: Nothing for now. Add tests here if more user routes are added.
*/
const assert = require("node:assert/strict");
const { test, afterEach } = require("node:test");
const mongoose = require("mongoose");
const User = require("../models/User");
const Event = require("../models/Event");
const Club = require("../models/Club");
const router = require("../routes/users");

const userId = new mongoose.Types.ObjectId();
const eventId = new mongoose.Types.ObjectId().toString();
const originalFindOne = Event.findOne;
const originalCount = User.countDocuments;
const originalAggregate = User.aggregate;
const originalUpdate = User.findByIdAndUpdate;
const originalClubExists = Club.exists;
const originalClubFind = Club.find;
const originalEventFind = Event.find;
const clubId = new mongoose.Types.ObjectId().toString();

afterEach(() => {
  Event.findOne = originalFindOne;
  User.countDocuments = originalCount;
  User.aggregate = originalAggregate;
  User.findByIdAndUpdate = originalUpdate;
  Club.exists = originalClubExists;
  Club.find = originalClubFind;
  Event.find = originalEventFind;
});

/**
 * Finds the handler for a route in the users router.
 *
 * @param {string} method The HTTP method, such as "post".
 * @param {string} routePath The route path, such as "/me/saved/:eventId".
 * @returns {function} The route's last handler.
 */
function handler(method, routePath) {
  const layer = router.stack.find((entry) => entry.route?.path === routePath && entry.route.methods[method]);
  return layer.route.stack.at(-1).handle;
}

/**
 * Builds a fake response object that records the status code and JSON body.
 *
 * @returns {object} The fake response.
 */
function response() {
  return {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = JSON.parse(JSON.stringify(value)); return this; },
  };
}

const save = handler("post", "/me/saved/:eventId");
const unsave = handler("delete", "/me/saved/:eventId");

/**
 * Builds a stub for Event.findOne that resolves to the given event after select, like a mongoose query.
 *
 * @param {object|null} event The event to find, or null when it does not exist.
 * @returns {function} The stub.
 */
function findEvent(event) {
  return (filter) => {
    assert.deepEqual(filter, { _id: eventId, status: { $ne: "draft" } });
    return { select: async () => event };
  };
}

test("saving an event adds it with $addToSet and returns the updated list", async () => {
  Event.findOne = findEvent({ _id: eventId, capacity: null });
  User.findByIdAndUpdate = async (id, update) => {
    assert.equal(id, userId);
    assert.deepEqual(update, { $addToSet: { savedEvents: eventId } });
    return { savedEvents: [eventId] };
  };
  const res = response();
  await save({ params: { eventId }, user: { _id: userId } }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { savedEvents: [eventId] });
});

test("saving an event that does not exist or is a draft returns 404 and changes nothing", async () => {
  Event.findOne = findEvent(null);
  User.findByIdAndUpdate = async () => assert.fail("user should not be updated");
  const res = response();
  await save({ params: { eventId }, user: { _id: userId } }, res);
  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.body, { message: "Event not found" });
});

test("a bad event id returns 400 on both save and unsave", async () => {
  for (const route of [save, unsave]) {
    const res = response();
    await route({ params: { eventId: "not-an-id" }, user: { _id: userId } }, res);
    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, { message: "Invalid event id" });
  }
});

test("saving a full event returns 409, but a student who already RSVP'd is not counted against it", async () => {
  Event.findOne = findEvent({ _id: eventId, capacity: 2 });
  User.findByIdAndUpdate = async () => assert.fail("user should not be updated");
  User.countDocuments = async (filter) => {
    assert.deepEqual(filter, { savedEvents: eventId, _id: { $ne: userId } });
    return 2;
  };
  const full = response();
  await save({ params: { eventId }, user: { _id: userId } }, full);
  assert.equal(full.statusCode, 409);
  assert.deepEqual(full.body, { message: "This event is full." });

  User.countDocuments = async () => 1;
  User.findByIdAndUpdate = async () => ({ savedEvents: [eventId] });
  const roomLeft = response();
  await save({ params: { eventId }, user: { _id: userId } }, roomLeft);
  assert.equal(roomLeft.statusCode, 200);
});

test("unsaving an event removes it with $pull and returns the updated list", async () => {
  User.findByIdAndUpdate = async (id, update) => {
    assert.deepEqual(update, { $pull: { savedEvents: eventId } });
    return { savedEvents: [] };
  };
  const res = response();
  await unsave({ params: { eventId }, user: { _id: userId } }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { savedEvents: [] });
});

test("every user route requires a login", () => {
  // The users router runs protect before any route, so no saved route can be reached without a token.
  assert.equal(router.stack[0].handle.name, "protect");
});

const follow = handler("post", "/me/following/:clubId");
const unfollow = handler("delete", "/me/following/:clubId");
const dashboard = handler("get", "/me/dashboard");

test("following an approved club adds it with $addToSet and returns the updated list", async () => {
  Club.exists = async (filter) => {
    assert.deepEqual(filter, { _id: clubId, approved: true });
    return { _id: clubId };
  };
  User.findByIdAndUpdate = async (id, update) => {
    assert.deepEqual(update, { $addToSet: { followedClubs: clubId } });
    return { followedClubs: [clubId] };
  };
  const res = response();
  await follow({ params: { clubId }, user: { _id: userId } }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { followedClubs: [clubId] });
});

test("following a missing or unapproved club returns 404 and changes nothing", async () => {
  Club.exists = async () => null;
  User.findByIdAndUpdate = async () => assert.fail("user should not be updated");
  const res = response();
  await follow({ params: { clubId }, user: { _id: userId } }, res);
  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.body, { message: "Club not found" });
});

test("a bad club id returns 400 on both follow and unfollow", async () => {
  for (const route of [follow, unfollow]) {
    const res = response();
    await route({ params: { clubId: "not-an-id" }, user: { _id: userId } }, res);
    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, { message: "Invalid club id" });
  }
});

test("unfollowing a club removes it with $pull and returns the updated list", async () => {
  User.findByIdAndUpdate = async (id, update) => {
    assert.deepEqual(update, { $pull: { followedClubs: clubId } });
    return { followedClubs: [] };
  };
  const res = response();
  await unfollow({ params: { clubId }, user: { _id: userId } }, res);
  assert.deepEqual(res.body, { followedClubs: [] });
});

test("the dashboard returns upcoming saved events, events from followed clubs, and the followed clubs", async () => {
  const savedEvent = { _id: eventId, title: "Saved" };
  const followedEvent = { _id: "e2", title: "From a followed club" };
  const club = { _id: clubId, name: "Computer Science Club", campus: "Hunter" };
  const before = Date.now();

  // Each stub mimics a mongoose query, which is chained with sort and populate before it resolves.
  Event.find = (filter) => {
    assert.ok(filter.dateTime.$gte.getTime() >= before);
    assert.deepEqual(filter.status, { $ne: "draft" });
    const result = filter._id ? [savedEvent] : [followedEvent];
    if (filter._id) assert.deepEqual(filter._id, { $in: [eventId] });
    else assert.deepEqual(filter.hostClub, { $in: [clubId] });
    return {
      sort(order) { assert.deepEqual(order, { dateTime: 1 }); return this; },
      populate(field, fields) {
        assert.equal(field, "hostClub");
        assert.equal(fields, "_id name campus");
        return Promise.resolve(result);
      },
    };
  };
  Club.find = (filter) => {
    assert.deepEqual(filter, { _id: { $in: [clubId] } });
    return { select: async () => [club] };
  };

  const res = response();
  await dashboard({ user: { _id: userId, savedEvents: [eventId], followedClubs: [clubId] } }, res);
  assert.deepEqual(res.body, { savedEvents: [savedEvent], followedEvents: [followedEvent], followedClubs: [club] });
});

const myClubs = handler("get", "/me/clubs");

test("my clubs returns each club the user runs with its own upcoming events and their RSVP counts", async () => {
  const clubA = { _id: "c1", name: "A Club", campus: "Hunter", description: "", approved: true };
  const clubB = { _id: "c2", name: "B Club", campus: "Baruch", description: "", approved: false };
  const before = Date.now();

  // Each club stub has toJSON like a real mongoose document, so the route can copy its fields.
  Club.find = (filter) => {
    assert.deepEqual(filter, { officers: userId });
    return {
      sort(order) { assert.deepEqual(order, { name: 1 }); return this; },
      select: async () => [clubA, clubB].map((club) => ({ ...club, toJSON: () => club })),
    };
  };
  // Drafts are not filtered out here, because officers need to see and finish them.
  Event.find = (filter) => {
    assert.deepEqual(filter.hostClub, { $in: ["c1", "c2"] });
    assert.ok(filter.dateTime.$gte.getTime() >= before);
    assert.equal(filter.status, undefined);
    return {
      sort() { return this; },
      populate: async () => [
        { _id: "e1", title: "First", status: "published", hostClub: { _id: "c1" } },
        { _id: "e2", title: "Second", status: "draft", hostClub: { _id: "c1" } },
      ].map((event) => ({ ...event, toJSON: () => event })),
    };
  };
  User.aggregate = async (pipeline) => {
    assert.deepEqual(pipeline[0], { $match: { savedEvents: { $in: ["e1", "e2"] } } });
    return [{ _id: "e1", count: 3 }];
  };

  const res = response();
  await myClubs({ user: { _id: userId } }, res);
  assert.equal(res.body.length, 2);
  assert.deepEqual(res.body[0].upcomingEvents.map((event) => event._id), ["e1", "e2"]);
  // An event nobody has RSVP'd to gets a count of 0 instead of no count at all.
  assert.deepEqual(res.body[0].upcomingEvents.map((event) => event.rsvpCount), [3, 0]);
  // A pending club with no events still shows up, with an empty list.
  assert.equal(res.body[1].approved, false);
  assert.deepEqual(res.body[1].upcomingEvents, []);
});
