const { gql } = require('apollo-server-express');

const typeDefs = gql`
  type User {
    _id: ID
    username: String
    email: String
    readOnly: Boolean
  }

  type Auth {
    token: ID!
    user: User
  }

  type Query {
    me: User
  }

  type Mutation {
    addUser(username: String!, email: String!, password: String!): Auth
    "Opens the shared read-only account"
    demoLogin: Auth
    login(email: String!, password: String!): Auth
  }
`;

module.exports = typeDefs;
