import React from 'react';

export default function Footer() {
  return (
    <footer className="game-footer">
      <div className="footer-content">
        <div className="footer-section">
          <h4>About This Project</h4>
          <p>
            An interactive data visualization exploring how regenerative Miyawaki forests
            can offset global CO₂ emissions. Built with real research data from 2025–2026 studies.
          </p>
        </div>

        <div className="footer-section">
          <h4>White Papers & Research</h4>
          <ul>
            <li>
              <a href="#" target="_blank" rel="noopener noreferrer">
                Scaling Miyawaki Forests: Carbon Sequestration Across Climatic Zones
              </a>
            </li>
            <li>
              <a href="#" target="_blank" rel="noopener noreferrer">
                Urban Miyawaki Forest Siting: Geospatial Simulation for Emission Offset
              </a>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Key References</h4>
          <ul>
            <li>Miyawaki, A. — Restoration of Urban Green Environments</li>
            <li>South India Carbon Sequestration Study, 2025</li>
            <li>IPCC AR6 — Global Emission Trajectories</li>
            <li>
              <a href="https://www.iforest.sisef.org/" target="_blank" rel="noopener noreferrer">
                iForest Journal (SISEF)
              </a>
            </li>
          </ul>
        </div>

        <div className="footer-section">
          <h4>Author</h4>
          <p>
            Built by <strong>Jesse Jinna Ruiz</strong> — Independent researcher exploring the intersection
            of data science, ecological modeling, and regenerative forestry.
          </p>
          <p className="footer-links">
            <a href="https://github.com/jessejinnaruiz" target="_blank" rel="noopener noreferrer">GitHub</a>
            <span className="footer-sep">·</span>
            <a href="https://www.linkedin.com/in/jesse-jinna-ruiz/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} Regenerative Forest Project. Data sources available in research documentation.</p>
      </div>
    </footer>
  );
}
