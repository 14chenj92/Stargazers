const typeDefs = require('./typeDefs');
const resolvers = require('./resolvers');
const entryTypeDefs = require('./entryTypeDefs');
const entryResolvers = require('./entryResolvers');

module.exports = {
  typeDefs: [typeDefs, entryTypeDefs],
  resolvers: [resolvers, entryResolvers],
};
