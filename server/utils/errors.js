const { GraphQLError } = require('graphql');

// Apollo Server 3 shipped these classes; newer versions use GraphQLError with a code.
const withCode = (code) => (message) => new GraphQLError(message, { extensions: { code } });

module.exports = {
  AuthenticationError: withCode('UNAUTHENTICATED'),
  ForbiddenError: withCode('FORBIDDEN'),
  UserInputError: withCode('BAD_USER_INPUT'),
};
