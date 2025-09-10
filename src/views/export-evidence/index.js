import React from 'react'
import { Route, Switch } from 'react-router-dom'

// const View = React.lazy(() => import('./view'))
const PP1 = React.lazy(() => import('./pp1'))
const PP2 = React.lazy(() => import('./pp2'))
const PP3 = React.lazy(() => import('./pp3'))
const PP5 = React.lazy(() => import('./pp5'))
const PP6 = React.lazy(() => import('./pp6'))
const PP7 = React.lazy(() => import('./pp7'))
const PP8 = React.lazy(() => import('./pp8'))
const PP9 = React.lazy(() => import('./pp9'))
const PP4 = React.lazy(() => import('./pp4'))


const ExportEvidence = ({ SESSION }) => {
  const { permission_view, permission_edit, permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_view === 1  ? <Route path={`/export-evidence/pp1`} render={props => <PP1 {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/export-evidence/pp2`} render={props => <PP2 {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/export-evidence/pp3`} render={props => <PP3 {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/export-evidence/pp5`} render={props => <PP5 {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/export-evidence/pp6`} render={props => <PP6 {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/export-evidence/pp7`} render={props => <PP7 {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/export-evidence/pp8`} render={props => <PP8 {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/export-evidence/pp9`} render={props => <PP9 {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/export-evidence/pp4`} render={props => <PP4 {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/`} render={props => <PP1 {...props} {...SESSION} />} /> : null}
     
    </Switch>
  )
}

export default ExportEvidence