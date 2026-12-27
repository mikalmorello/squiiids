import { createRoot } from 'react-dom/client'
import '@fontsource/jost/latin-500.css'
import '@fontsource/jost/latin-700.css'
import './styles.scss'
import App from './App.jsx'

const root = document.getElementById('root')
createRoot(root).render(<App page={root.dataset.page} />)
