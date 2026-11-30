import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Navbar, Nav, Container, Modal, Tab } from 'react-bootstrap';
import AuthForm from './AuthForm';
import starIcon from '../images/staricon.svg';
import MoonIcon from './MoonIcon';
import { bayAreaTonight, moonAt } from '../utils/moon';
import Auth from '../utils/auth';
import '../styles/Nav.css';

const LINKS = [
  ['/moonphases', 'Moon Phases'],
  ['/starcharts', 'Star Charts'],
  ['/horoscopes', 'Horoscopes'],
  ['/stars', 'Star Talk'],
];

const AppNavbar = () => {
  const [showModal, setShowModal] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const { pathname, state } = useLocation();
  const close = () => setExpanded(false);
  const moon = moonAt(bayAreaTonight());
  const onAuthPage = pathname === '/login' || pathname === '/signup';
  const destination = onAuthPage ? state?.from || '/' : pathname;

  return (
    <>
      <Navbar className="site-nav" variant="dark" expand="lg" expanded={expanded} onToggle={setExpanded}>
        <Container>
          <Navbar.Brand as={Link} to="/" onClick={close}>
            <img className="star-icon" src={starIcon} alt="" />
            <span className="brand-name">Stargazers</span>
          </Navbar.Brand>
          {pathname !== '/' && (
            <span className="nav-moon" title="Tonight over the Bay Area">
              <MoonIcon phase={moon.phase} /> {moon.name}
            </span>
          )}
          <Navbar.Toggle aria-controls="navbar" />
          <Navbar.Collapse id="navbar">
            <Nav className="ms-auto">
              {LINKS.map(([to, label]) => (
                <NavLink key={to} className="nav-link" to={to} onClick={close}>{label}</NavLink>
              ))}
              {Auth.loggedIn() ? (
                <>
                  <NavLink className="nav-link nav-user" to="/me" onClick={close}>{Auth.getProfile().data.username}'s Profile</NavLink>
                  <button type="button" className="nav-link nav-button" onClick={() => Auth.logout()}>Log out</button>
                </>
              ) : (
                <button type="button" className="sg-btn" onClick={() => { close(); setShowModal(true); }}>
                  Log in / Sign up
                </button>
              )}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
      <Modal show={showModal} onHide={() => setShowModal(false)} aria-label="Log in or sign up">
        <Tab.Container id="auth-tabs" defaultActiveKey="login">
          <Modal.Header closeButton closeVariant="white">
            <Nav variant="pills">
              <Nav.Item><Nav.Link as="button" type="button" eventKey="login">Log in</Nav.Link></Nav.Item>
              <Nav.Item><Nav.Link as="button" type="button" eventKey="signup">Sign up</Nav.Link></Nav.Item>
            </Nav>
          </Modal.Header>
          <Modal.Body>
            <Tab.Content>
              {['login', 'signup'].map((mode) => (
                <Tab.Pane key={mode} eventKey={mode}>
                  <AuthForm mode={mode} idPrefix={`modal-${mode}`} destination={destination} />
                </Tab.Pane>
              ))}
            </Tab.Content>
          </Modal.Body>
        </Tab.Container>
      </Modal>
    </>
  );
};

export default AppNavbar;
