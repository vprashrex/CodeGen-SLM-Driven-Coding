import React, { useState, useEffect } from "react";
import { Navbar, Nav, Container } from "react-bootstrap";
import logo from '../assets/img/llm_logo.svg';
import { HashLink } from 'react-router-hash-link';
import {
  BrowserRouter as Router
} from "react-router-dom";
import Form from "./Form";
import { createAvatar } from '@dicebear/core';
import { funEmoji } from '@dicebear/collection';
import { useAppContext } from "../context/AppContext";
import Dropdown from 'react-bootstrap/Dropdown';
import axios from "axios";


export const NavBar = () => {

  const [activeLink, setActiveLink] = useState('home');
  const [scrolled, setScrolled] = useState(false);
  const [showModal, setShowModal] = useState(false)
  const [showDropdown, setShowDropdown] = useState(false);
  const [avatarSvg, setAvatarSvg] = useState('');

  const { userData, isUserLoggedIn, setIsUserLoggedIn } = useAppContext();


  const logout = async () => {
    await axios.post(
      "http://localhost:5000/loggedout",
    );
    setIsUserLoggedIn(false);
  };

  useEffect(() => {
    const avatar = createAvatar(funEmoji , {
      seed: "Peanut"
    });
    const svg = avatar.toString();
    setAvatarSvg(svg);
  }, []);
  
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    }

    window.addEventListener("scroll", onScroll);

    return () => window.removeEventListener("scroll", onScroll);
  }, []);


  

  const onUpdateActiveLink = (value) => {
    setActiveLink(value);
  }

  return (
    <Router>
      <Navbar expand="md" className={scrolled ? "scrolled" : ""}>
        <Container>
          <Navbar.Brand href="/">
            <img src={logo} alt="Logo" 
              style={{
                transform: `scale(${scrolled ? 0.8 : 1})`, // Adjust the scale based on the scroll position
                transition: "transform 0.3s ease", // Add a smooth transition effect
              }}
            />

          </Navbar.Brand>
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto">
              <Nav.Link href="#home" className={activeLink === 'home' ? 'active navbar-link' : 'navbar-link'} onClick={() => onUpdateActiveLink('home')}>Home</Nav.Link>
              <Nav.Link href="#tech" className={activeLink === 'skills' ? 'active navbar-link' : 'navbar-link'} onClick={() => onUpdateActiveLink('skills')}>Tech</Nav.Link>
              <Nav.Link href="#projects" className={activeLink === 'projects' ? 'active navbar-link' : 'navbar-link'} onClick={() => onUpdateActiveLink('projects')}>More</Nav.Link>
            </Nav>

            <span className="navbar-text">
              <HashLink to='#connect'>
                <button className="vvd"><span>Sign up</span></button>
              </HashLink>

              {isUserLoggedIn ? (
                <div>

                  <Dropdown>
                    <Dropdown.Toggle variant="success" id="dropdown-basic" size="sm" style={{background:"transparent",border:"1px solid transparent"}}>
                      <img
                      className="userIcon"
                      style={{ position: "relative", width: "80px",marginLeft:"20px"}}
                      src={`data:image/svg+xml;utf8,${encodeURIComponent(avatarSvg)}`}
                      alt="Avatar"
                      onClick={(e) =>{
                        
                        setShowDropdown(true)
                      }
                    }
                    />
                    </Dropdown.Toggle>
              
                    <Dropdown.Menu>
                      <Dropdown.Item onClick={(e) => logout()}>Logout</Dropdown.Item>
                    </Dropdown.Menu>
                  </Dropdown>
                  
                  
                </div>
              ) : (
                <button onClick={() => setShowModal(true)} className="vvd sign-in" style={{ height: "40px", padding: "6px 20px 20px 20px", border: "1.5px solid #ffff" }}><span>Sign in</span></button>
              )}

              {showModal && <Form onClose={() => setShowModal(false)} />}
            </span>
            
            
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </Router>
  )
}
