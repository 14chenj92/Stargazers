import { gql } from '@apollo/client';
import { ENTRY_FIELDS } from './queries';

export const LOGIN_USER = gql`
  mutation login($email: String!, $password: String!) {
    login(email: $email, password: $password) {
      token
      user {
        _id
        username
      }
    }
  }
`;

export const ADD_USER = gql`
  mutation addUser($username: String!, $email: String!, $password: String!) {
    addUser(username: $username, email: $email, password: $password) {
      token
      user {
        _id
        username
      }
    }
  }
`;

export const ADD_ENTRY = gql`
  mutation addEntry($input: EntryInput!) {
    addEntry(input: $input) {
      ...EntryFields
    }
  }
  ${ENTRY_FIELDS}
`;

export const UPDATE_ENTRY = gql`
  mutation updateEntry($id: ID!, $input: EntryInput!) {
    updateEntry(id: $id, input: $input) {
      ...EntryFields
    }
  }
  ${ENTRY_FIELDS}
`;

export const REMOVE_ENTRY = gql`
  mutation removeEntry($id: ID!) {
    removeEntry(id: $id) {
      _id
    }
  }
`;

export const DEMO_LOGIN = gql`
  mutation demoLogin {
    demoLogin {
      token
    }
  }
`;
