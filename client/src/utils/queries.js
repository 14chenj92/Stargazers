import { gql } from '@apollo/client';

export const ENTRY_FIELDS = gql`
  fragment EntryFields on Entry {
    _id
    constellation
    observedAt
    place
    latitude
    longitude
    conditions
    equipment
    notes
    sky {
      altitude
      direction
      visibility
      moonPhase
      moonFraction
      moonIllumination
    }
  }
`;

export const MY_ENTRIES = gql`
  query myEntries($limit: Int, $offset: Int) {
    myEntries(limit: $limit, offset: $offset) {
      ...EntryFields
    }
  }
  ${ENTRY_FIELDS}
`;

export const LOG_STATS = gql`
  query logStats {
    logStats {
      total
      found
      mostSeen {
        constellation
        count
      }
      byMonth {
        month
        count
      }
    }
  }
`;

export const SKY_CHECK = gql`
  query skyCheck($constellation: String!, $observedAt: String!, $latitude: Float!, $longitude: Float!) {
    skyCheck(constellation: $constellation, observedAt: $observedAt, latitude: $latitude, longitude: $longitude) {
      altitude
      direction
      visibility
      moonPhase
      moonIllumination
    }
  }
`;
