import React, { useState, useEffect } from 'react'
import { useParams, useOutletContext } from 'react-router-dom'
import { getProject, updateProject, deleteProject } from '../services/project'
import Button from '../components/Button'
import styles from './ProjectDetail.module.css'
import usePageTitle from '../hooks/usePageTitle'
import { useNavigate } from 'react-router-dom' // for redirecting after deletion
import { FaceSmileIcon } from '@heroicons/react/16/solid'
import { getScreenshot, getMetadata} from '../utils/api' // gives us the two functions
import { createInspiration, getInspirationsByProject } from '../services/inspiration'

const ProjectDetail = () => {
  const [project, setProject] = useState(null)
  const { setPageTitle } = useOutletContext()
  const [inspirations, setInspirations] = useState([]); // stores inspirations for us
  const { id } = useParams()
  // new states for project details, loading state
  const [isEditing, setIsEditing] = useState(false)
  const [isAddingInspiration, setIsAddingInspriation] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    const fetchProject = async () => {
      const projectData = await getProject(id)
      setProject(projectData)
      if (projectData) {
        setName(projectData.name)
        setDescription(projectData.description)
        const projectInspirations = await getInspirationsByProject(projectData.id)
        setInspirations(projectInspirations)
        setPageTitle(projectData?.name || 'Project Details')
      }
    }
    fetchProject()
  }, [id])

  if (!project) {
    return <div>Loading...</div>
  }

  const handleAddInspiration = async () => {
    let url = prompt('Enter inspiration URL:')
    if (!url) return

    // if (!/^https?:\/\//i.test(url)) { // test url formatting
    //   url = 'http://' + url
    // }

    try {
      const note = prompt('Enter a note for this inspiration (optional):')

      // const [screenshot, metadata] = await Promise.all([
      //   getScreenshot(url),
      //   getMetadata(url),
      // ])

      // mock responses for testing
      const screenshot = 'https://screenshotof.com/youtube.com/2025-10?s=2048'
      const metadata = { title: 'Mock Site', description: 'This is a mock site', url }

      // Create inspiration object
      const newInspiration = {
        projectId: project.id,
        url,
        screenshot,
        websiteMetadata: metadata,
        note,
      }

      const savedInspiration = await createInspiration(newInspiration)
      setInspirations((prev) => [...prev, savedInspiration])
    } catch (error) {
      console.error('Failed to add inspiration:', error)
      alert('Could not fetch screenshot or metadata. Try a different URL.')
    }
  }

  return (
    <div className={styles.container}>
      {isEditing ? ( // render inputs if we are in edit mode
        <>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={styles.input} // NEW: added input styling
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={styles.textarea} // NEW: added textarea styling
          />
          <p>    </p>
          <Button
            onClick={async () => {
              const updated = await updateProject(project.id, { name, description })
              setProject(updated) // update local project state
              setIsEditing(false) // exit edit mode
              setPageTitle(updated.name)
            }}
          >
            Save
          </Button>
          <Button
            onClick={() => {
              setIsEditing(false)
              setName(project.name)
              setDescription(project.description)
            }} // clear the name from inputs back to original
          >
            Cancel
          </Button>
        </>
      ) : (
        <>
          <h1 className={styles.heading}>{project.name}</h1>
          <p className={styles.description}>{project.description}</p> {/* EXISTING: shows project description */}
        </>
      )}

      <div className={styles.section}>
        <h2 className={styles.subheading}>Project Details</h2>
        <p>
          <strong>Created:</strong>{' '}
          {new Date(project.createdAt).toLocaleDateString()}
        </p>
        <p>
          <strong>Last Updated:</strong>{' '}
          {new Date(project.updatedAt).toLocaleDateString()}
        </p>
      </div>

      <div className={styles.section}>
        <h2 className={styles.subheading}>Inspirations</h2>
        {inspirations.length > 0 ? (
          <ul className={styles.inspirationList}>
            {inspirations.map((inspiration) => (
              <li key={inspiration.id} className={styles.inspirationItem}>
                <p><strong>Title:</strong> {inspiration.websiteMetadata?.title || 'No title'}</p>
                <p><strong>URL:</strong> 
                  <a href={inspiration.url} target="_blank" rel="noopener noreferrer">
                    {inspiration.url}
                  </a>
                </p>
                {inspiration.note && <p><strong>Note:</strong> {inspiration.note}</p>}
                {inspiration.screenshot && (
                  <img
                    src={inspiration.screenshot}
                    alt={inspiration.websiteMetadata?.title || 'Screenshot'}
                    className={styles.screenshot}
                  />
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p>No inspirations added yet.</p>
        )}
      </div>

      <div className={styles.buttonContainer}>
        <Button
          className={styles.addInspirationButton}
          onClick={() => handleAddInspiration()} // we can trigger an inline edit mode
        >
          Add Inspiration
        </Button>
        <Button
          className={styles.editButton}
          onClick={() => setIsEditing(true)} // we can trigger an inline edit mode
        >
          Edit Project
        </Button>
        <Button
          className={styles.deleteButton}
          onClick={async () => {
            const confirmDelete = window.confirm('Are you sure you want to delete this project?')
            if (!confirmDelete) return

            await deleteProject(project.id) // delete from IndexedDB
            navigate('/projects')           // redirect back to projects list
          }}
        >
          Delete Project
        </Button>
      </div>
    </div>
  )
}

export default ProjectDetail

// button to add inspiration 
// allow user to input a website url - popup that i used with name // sanitize the url to ensure valid
// find a way to display screenshot after getting back form the api.js
// implement preview feature = 
// note, has a screenshot, has a metadata,( need to store both in indexedDB)
