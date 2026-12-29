import React from 'react';
import myphoto from '../assets/Arvind.jpg';
import './About.css';

const About = () => {
  return (
    <div className="about-page">
      <div className="container mt-4">
        <h2 className="text-center mb-4">About Us</h2>

        {/* App Description */}
        <div className="mb-5">
          <h3>App Description</h3>
          <p>
            QuickQuant is designed to help students improve their speed and accuracy while solving quantitative math and reasoning problems. Here’s how we do it:
          </p>
          <ul>
            <li><strong>Speed Enhancement:</strong> Practice with timed quizzes to improve your problem-solving speed.</li>
            <li><strong>Concept Mastery:</strong> Learn and master key concepts with interactive learning modules.</li>
            <li><strong>Performance Tracking:</strong> Get detailed feedback and track your progress over time.</li>
          </ul>
        </div>

        {/* Vision Statement */}
        <div className="mb-5">
          <h3>Our Vision</h3>
          <p>
            At QuickQuant, we believe that every student has the potential to excel in quantitative math and reasoning, regardless of their background. Our mission is to help students overcome their fear of math and prepare effectively for competitive exams like SSC, Railway, and Banking. We especially focus on non-math stream students, providing them with the tools and confidence they need to succeed.
          </p>
        </div>

        {/* Future Features */}
        <div className="mb-5">
          <h3>What’s Coming Next?</h3>
          <p>
            We’re constantly working to make QuickQuant even better. Here are some exciting features we’re planning to add:
          </p>
          <ul>
            <li><strong>Reasoning and Quantitative Question-Solving:</strong> Chapter-wise practice with new methodologies.</li>
            <li><strong>PYQs (Previous Year Questions):</strong> Practice with real exam questions.</li>
            <li><strong>Tricks and Tips:</strong> Learn shortcuts and strategies to solve problems faster.</li>
            <li><strong>Formula Sheets:</strong> Quick reference guides for key concepts.</li>
            <li><strong>Interactive Learning:</strong> AI-powered personalized learning experiences.</li>
          </ul>
        </div>

        {/* Developer Introduction */}
        <div className="mb-5 text-center">
          <h3>Meet the Developer</h3>
          <div className="developer-intro">
            <img src={myphoto} alt="Arvind Kumar Patel" className="developer-photo" />
            <h4>Arvind Kumar Patel</h4>
            <p className="developer-role">Developer and Learner</p>
            <p>
              I am a passionate developer with a strong interest in creating educational tools that make learning fun and effective. With a background in computer science and a love for teaching, I aim to bridge the gap between technology and education.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default About;