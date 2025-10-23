import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getAllProjects, createProject } from '../services/project'
import Button from '../components/Button'

const Projects = () => {
  const [projects, setProjects] = useState([])

  useEffect(() => {
    const fetchProjects = async () => {
      const allProjects = await getAllProjects()
      setProjects(allProjects)
    }
    fetchProjects()
  }, [])

  // const handleCreateProject = async () => {
  //   const newProject = await createProject({
  //     name: 'New Project', // default name
  //     description: 'A new project description', // default description
  //   })
  //   setProjects([...projects, newProject])
  // }

  const handleCreateProject = async () => { // in order to get custom name, need prompt, logic is as follows
    const name = prompt('Enter project name:')
    const description = prompt('Enter project description:')
    if (!name) return // cancel if empty
    const newProject = await createProject({ name, description })
    setProjects([...projects, newProject])  
  }

  return (
    <div>
      <Button onClick={handleCreateProject}>Create New Project</Button>
      {projects.map((project) => ( // has a dic with some padding and border, the key 
        <div key={project.id} className="p-4 border-b border-gray-200">
          <Link to={`/projects/${project.id}`} className="block">
            <h2 className="text-lg font-semibold">{project.name}</h2>
            <small>{project.id}</small>
            <p className="text-sm text-gray-600">{project.description}</p>
          </Link>
        </div>
      ))}
    </div>
  )
}

export default Projects
