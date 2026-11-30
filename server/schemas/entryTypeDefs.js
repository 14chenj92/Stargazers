const { gql } = require('apollo-server-express');

module.exports = gql`
  enum Conditions {
    CLEAR
    HAZY
    CLOUDY
  }

  enum Equipment {
    EYE
    BINOCULARS
    TELESCOPE
  }

  enum Visibility {
    UP
    LOW
    DAYLIGHT
    BELOW_HORIZON
  }

  type Sky {
    altitude: Int!
    direction: String!
    visibility: Visibility!
    moonPhase: String!
    moonFraction: Float!
    moonIllumination: Int!
  }

  type Entry {
    _id: ID!
    constellation: String!
    observedAt: String!
    place: String!
    latitude: Float!
    longitude: Float!
    conditions: Conditions!
    equipment: Equipment!
    notes: String!
    sky: Sky!
  }

  input EntryInput {
    constellation: String!
    "ISO 8601 with a time zone, such as 2026-11-30T05:00:00Z"
    observedAt: String!
    place: String!
    latitude: Float!
    longitude: Float!
    conditions: Conditions!
    equipment: Equipment!
    notes: String
  }

  type ConstellationCount {
    constellation: String!
    count: Int!
  }

  type MonthCount {
    "Year and month, such as 2026-11"
    month: String!
    count: Int!
  }

  type LogStats {
    total: Int!
    "Constellations logged at least once when they could have been seen"
    found: [String!]!
    mostSeen: ConstellationCount
    byMonth: [MonthCount!]!
  }

  extend type Query {
    myEntries(limit: Int = 50, offset: Int = 0): [Entry!]!
    logStats: LogStats!
    skyCheck(constellation: String!, observedAt: String!, latitude: Float!, longitude: Float!): Sky!
  }

  extend type Mutation {
    addEntry(input: EntryInput!): Entry!
    updateEntry(id: ID!, input: EntryInput!): Entry!
    removeEntry(id: ID!): Entry!
  }
`;
