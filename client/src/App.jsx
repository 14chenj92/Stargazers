import React, { Suspense, lazy, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  createHttpLink,
} from "@apollo/client";
import { setContext } from "@apollo/client/link/context";

import Signup from "./pages/Signup";
import Login from "./pages/Login";
import MoonPhases from "./pages/MoonPhases";
import Homepage from "./pages/Homepage";
import NotFound from "./pages/NotFound";
import Demo from "./pages/Demo";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Horoscopes from "./pages/Horoscopes";

import { Loading } from "./components/Status";

// Loaded on demand, because they bring the star catalog with them.
const StarCharts = lazy(() => import("./pages/StarCharts"));
const SkyLog = lazy(() => import("./pages/SkyLog"));

// Construct our main GraphQL API endpoint
const httpLink = createHttpLink({
  uri: "/graphql",
});

// Construct request middleware that will attach the JWT token to every request as an `authorization` header
const authLink = setContext((_, { headers }) => {
  // get the authentication token from local storage if it exists
  const token = localStorage.getItem("id_token");
  // return the headers to the context so httpLink can read them
  return {
    headers: {
      ...headers,
      authorization: token ? `Bearer ${token}` : "",
    },
  };
});

const client = new ApolloClient({
  // Set up our client to execute the `authLink` middleware prior to making the request to our GraphQL API
  link: authLink.concat(httpLink),
  cache: new InMemoryCache(),
});

const TITLES = {
  "/horoscopes": "Horoscopes",
  "/moonphases": "Moon Phases",
  "/starcharts": "Star Charts",
  "/login": "Log in",
  "/signup": "Sign up",
  "/demo": "Demo",
  "/log": "Sky Log",
};

function RouteEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    const title = TITLES[pathname];
    document.title = title ? `${title} | Stargazers` : "Stargazers";
  }, [pathname]);
  return null;
}

function App() {
  return (
    <ApolloProvider client={client}>
      <Router>
        <RouteEffects />
        <Navbar />
        <div className="container">
          <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Homepage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/log" element={<SkyLog />} />
            <Route path="/stars" element={<Navigate to="/log" replace />} />
            <Route path="/horoscopes" element={<Horoscopes />} />
            <Route path="/moonphases" element={<MoonPhases />} />
            <Route path="/starcharts" element={<StarCharts />} />
            <Route path="/demo" element={<Demo />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
          </Suspense>
        </div>
        <Footer />
      </Router>
    </ApolloProvider>
  );
}

export default App;
