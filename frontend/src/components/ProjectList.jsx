import React from 'react';
import './ProjectList.css';

function ProjectList({ projects, onLoadProject, currentProjectId }) {
  if (!projects || projects.length === 0) {
    return null;
  }

  return (
    <div className="project-list">
      <h3>Recent Projects</h3>
      <div className="projects-container">
        {projects.map((project) => (
          <div
            key={project.id}
            className={`project-item ${project.id === currentProjectId ? 'active' : ''}`}
            onClick={() => onLoadProject(project.id)}
          >
            <div className="project-title">{project.title}</div>
            <div className="project-date">
              {new Date(project.created_at).toLocaleDateString()}
            </div>
            <div className="project-status">
              {project.status === 'complete' ? '✓' : '⏳'}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProjectList;
