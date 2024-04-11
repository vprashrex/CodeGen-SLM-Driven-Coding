import React, { useState } from "react";
import { Container, Row, Col } from "react-bootstrap";
import contactImg from "../assets/img/contact-img.svg";
import 'animate.css';
import TrackVisibility from 'react-on-screen';
import axios from "axios";
export const Contact = () => {
  const formInitialDetails = {
    username: '',
    password: '',
    email: '',
  }
  const [formDetails, setFormDetails] = useState(formInitialDetails);
  const [buttonText, setButtonText] = useState('Sign Up');
  const [status, setStatus] = useState({});

  const onFormUpdate = (category, value) => {
      setFormDetails({
        ...formDetails,
        [category]: value
      })
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setButtonText("Sending...");

    const response = await axios.post(
      "http://localhost:5000/signup",
      JSON.stringify(formDetails).includes("formData")
      ?formDetails.formData
      : formDetails,
      {
        withCredentials: true
      }
    );

    setButtonText("Send");
    let result = await response.json();
    setFormDetails(formInitialDetails);
    window.location.assign("http://localhost:3000/");
    if (result.code === 200) {
      setStatus({ success: true, message: 'Message sent successfully'});
      
    } else {
      setStatus({ success: false, message: result.error});
    }
  };

  return (
    <section className="contact" id="connect">
      <Container>
        <Row className="align-items-center">
          <Col size={12} md={6}>
            <TrackVisibility>
              {({ isVisible }) =>
                <img className={isVisible ? "animate__animated animate__zoomIn" : ""} src={contactImg} alt="Contact Us"/>
              }
            </TrackVisibility>
          </Col>
          <Col size={12} md={6}>
            <TrackVisibility>
              {({ isVisible }) =>
                <div className={isVisible ? "animate__animated animate__fadeIn" : ""}>
                <h2>Sign Up</h2>
                <form onSubmit={handleSubmit}>
                  <Row>
                    <Col size={12} sm={8} className="px-1">
                      <input type="text" value={formDetails.username} placeholder="Username" onChange={(e) => onFormUpdate('username', e.target.value)} />
                    </Col>
                    <Col size={12} sm={8} className="px-1">
                      <input type="password" value={formDetails.password} placeholder="Password" onChange={(e) => onFormUpdate('password', e.target.value)}/>
                    </Col>
                    <Col size={12} sm={8} className="px-1">
                      <input type="email" value={formDetails.email} placeholder="Email Address" onChange={(e) => onFormUpdate('email', e.target.value)} />
                    </Col>
                    <Col size={12} sm={8} className="px-1" >
                      <button type="submit"><span>{buttonText}</span></button>
                    </Col>
                    {
                      status.message &&
                      <Col>
                        <p className={status.success === false ? "danger" : "success"}>{status.message}</p>
                      </Col>
                    }
                  </Row>
                </form>
                
              </div>
              }
            </TrackVisibility>
          </Col>
        </Row>
      </Container>
    </section>

  )
}
