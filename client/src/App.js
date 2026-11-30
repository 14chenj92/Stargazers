import React, { Suspense, lazy, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import {
  ApolloClient,
  InMemoryCache,
  ApolloProvider,
  createHttpLink,
} from "@apollo/client";
import { setContext } from "@apollo/client/link/context";

import Star from "./pages/SeeStar";
import Signup from "./pages/Signup";
import Login from "./pages/Login";
import SingleStar from "./pages/SingleStar";
import Profile from "./pages/Profile";
import MoonPhases from "./pages/MoonPhases";
import Homepage from "./pages/Homepage";
import NotFound from "./pages/NotFound";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import Horoscopes from "./pages/Horoscopes";

import { Loading } from "./components/Status";

// Loaded on demand, because it brings the star catalog with it.
const StarCharts = lazy(() => import("./pages/StarCharts"));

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
  cache: new InMemoryCache({
    typePolicies: {
      // The server always returns the full comment list, so replace the cached one.
      Thought: { fields: { comments: { merge: false } } },
      User: { fields: { thoughts: { merge: false } } },
    },
  }),
});

const TITLES = {
  "/stars": "Star Talk",
  "/horoscopes": "Horoscopes",
  "/moonphases": "Moon Phases",
  "/starcharts": "Star Charts",
  "/login": "Log in",
  "/signup": "Sign up",
  "/me": "Your profile",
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
            <Route path="/me" element={<Profile />} />
            <Route path="/profiles/:username" element={<Profile />} />
            <Route path="/thoughts/:thoughtId" element={<SingleStar />} />
            <Route path="/stars" element={<Star />} />
            <Route path="/horoscopes" element={<Horoscopes />} />
            <Route path="/moonphases" element={<MoonPhases />} />
            <Route path="/starcharts" element={<StarCharts />} />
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
