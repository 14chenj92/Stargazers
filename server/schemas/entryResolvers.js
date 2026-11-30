const { AuthenticationError, ForbiddenError, UserInputError } = require('apollo-server-express');
const { isValidObjectId, Types } = require('mongoose');
const { Entry, User } = require('../models');
const { isConstellation, skyFor } = require('../utils/sky');

const MAX_PAGE = 100;
const EARLIEST = Date.UTC(1900, 0, 1);
const CLOCK_SLACK = 10 * 60 * 1000;

const requireUser = ({ user }) => {
  if (!user) throw new AuthenticationError('You need to be logged in!');
  return user._id;
};

// Looks the account up rather than trusting the token, so deleted and
// read-only (demo) accounts can't write.
const requireWriter = async (context) => {
  const id = requireUser(context);
  const account = await User.findById(id);
  if (!account) throw new AuthenticationError('You need to be logged in!');
  if (account.readOnly) {
    throw new ForbiddenError('The demo account is read-only. Sign up to keep your own log.');
  }
  return id;
};

const parseTime = (text) => {
  const hasZone = /T.*(Z|[+-]\d\d:\d\d)$/.test(text);
  const time = Date.parse(text);
  if (!hasZone || Number.isNaN(time)) throw new UserInputError('Enter a valid date and time.');
  if (time > Date.now() + CLOCK_SLACK) throw new UserInputError("You can't log something you haven't seen yet.");
  if (time < EARLIEST) throw new UserInputError('That date is too far in the past.');
  return time;
};

const checkPlace = ({ constellation, latitude, longitude }) => {
  if (!isConstellation(constellation)) throw new UserInputError('Choose one of the 88 constellations.');
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) throw new UserInputError('That location is off the map.');
};

// Lists every field, so nothing else in the input can reach the database.
const toDocument = (input) => {
  checkPlace(input);
  const time = parseTime(input.observedAt);
  const place = input.place.trim();
  const notes = (input.notes || '').trim();
  if (!place || place.length > 80) throw new UserInputError('Place must be 1 to 80 characters.');
  if (notes.length > 500) throw new UserInputError('Notes can be up to 500 characters.');
  const { constellation, latitude, longitude, conditions, equipment } = input;
  return {
    constellation, latitude, longitude, conditions, equipment, place, notes,
    observedAt: new Date(time),
    sky: skyFor(constellation, time, latitude, longitude),
  };
};

// The same answer whether an entry is missing or someone else's, so ids can't be probed.
const found = (entry) => {
  if (!entry) throw new UserInputError('That entry was not found.');
  return entry;
};

const ownedBy = (user, id) => {
  if (!isValidObjectId(id)) return found(null);
  return { _id: id, user };
};

const stats = async (user) => {
  const [result] = await Entry.aggregate([
    { $match: { user: new Types.ObjectId(user) } },
    {
      $facet: {
        constellations: [
          {
            $group: {
              _id: '$constellation',
              count: { $sum: 1 },
              // True if any sighting was possible: above the horizon, in a dark sky.
              seen: { $max: { $in: ['$sky.visibility', ['UP', 'LOW']] } },
            },
          },
          { $sort: { count: -1, _id: 1 } },
        ],
        months: [
          { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$observedAt' } }, count: { $sum: 1 } } },
          { $sort: { _id: 1 } },
        ],
      },
    },
  ]);
  const counts = result.constellations.map(({ _id, count }) => ({ constellation: _id, count }));
  return {
    total: counts.reduce((sum, { count }) => sum + count, 0),
    found: result.constellations.filter(({ seen }) => seen).map(({ _id }) => _id).sort(),
    mostSeen: counts[0] || null,
    byMonth: result.months.map(({ _id, count }) => ({ month: _id, count })),
  };
};

module.exports = {
  Entry: {
    observedAt: ({ observedAt }) => observedAt.toISOString(),
  },

  Query: {
    myEntries: async (parent, { limit, offset }, context) =>
      Entry.find({ user: requireUser(context) })
        .sort({ observedAt: -1, _id: -1 })
        .skip(Math.max(0, offset))
        .limit(Math.min(MAX_PAGE, Math.max(1, limit))),

    logStats: async (parent, args, context) => stats(requireUser(context)),

    skyCheck: (parent, args) => {
      checkPlace(args);
      return skyFor(args.constellation, parseTime(args.observedAt), args.latitude, args.longitude);
    },
  },

  Mutation: {
    addEntry: async (parent, { input }, context) => {
      const user = await requireWriter(context);
      return Entry.create({ ...toDocument(input), user });
    },

    updateEntry: async (parent, { id, input }, context) => {
      const user = await requireWriter(context);
      return found(await Entry.findOneAndUpdate(
        ownedBy(user, id),
        { $set: toDocument(input) },
        { new: true, runValidators: true }
      ));
    },

    removeEntry: async (parent, { id }, context) => {
      const user = await requireWriter(context);
      return found(await Entry.findOneAndDelete(ownedBy(user, id)));
    },
  },
};
