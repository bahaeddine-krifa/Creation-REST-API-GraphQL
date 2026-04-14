const express = require('express');
const { buildSchema } = require('graphql');
const { createHandler } = require('graphql-http/lib/use/express');
const fs = require('fs');
const path = require('path');

const userResolver = require('./src/resolvers/userResolver');
const deviceResolver = require('./src/resolvers/deviceResolver');
const userRoutes = require('./src/routes/userRoutes');
const deviceRoutes = require('./src/routes/deviceRoutes');

const app = express();
const PORT = 5000;

// Chargement du schéma
const schema = buildSchema(
  fs.readFileSync(path.join(__dirname, 'schema.gql'), 'utf8')
);

// Combine les résolveurs GraphQL
const rootValue = { ...userResolver, ...deviceResolver };

// Middleware JSON
app.use(express.json());

// Routes REST
app.use('/users', userRoutes);
app.use('/devices', deviceRoutes);

// Endpoint GraphQL
app.all('/graphql', createHandler({ schema, rootValue }));

// Page d'accueil informative
app.get('/', (req, res) => {
  res.json({
    message: 'TP6 - API REST & GraphQL avec RxDB',
    rest: { users: '/users', devices: '/devices' },
    graphql: '/graphql'
  });
});

// Démarrage
app.listen(PORT, () => {
  console.log(`🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`🔗 REST: http://localhost:${PORT}/users | http://localhost:${PORT}/devices`);
  console.log(`🔗 GraphQL: http://localhost:${PORT}/graphql`);
});