const { Schema, model } = require('mongoose');

// One observation in someone's sky log. The fields under `sky` are worked out by the
// server from the constellation, time and place, never taken from the client.
const entrySchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  constellation: { type: String, required: true },
  observedAt: { type: Date, required: true },
  place: { type: String, required: true, trim: true, maxlength: 80 },
  latitude: { type: Number, required: true, min: -90, max: 90 },
  longitude: { type: Number, required: true, min: -180, max: 180 },
  conditions: { type: String, enum: ['CLEAR', 'HAZY', 'CLOUDY'], required: true },
  equipment: { type: String, enum: ['EYE', 'BINOCULARS', 'TELESCOPE'], required: true },
  notes: { type: String, trim: true, maxlength: 500, default: '' },
  sky: {
    altitude: Number,
    direction: String,
    visibility: String,
    moonPhase: String,
    moonFraction: Number,
    moonIllumination: Number,
  },
});

// Every query is "this person's entries, newest first".
entrySchema.index({ user: 1, observedAt: -1 });

module.exports = model('Entry', entrySchema);
