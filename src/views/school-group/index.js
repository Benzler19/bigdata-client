import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Insert = React.lazy(() => import('./insert'))
const Update = React.lazy(() => import('./update'))
const Detail = React.lazy(() => import('./detail'))
const School = ({ SESSION }) => {
  const { permission_view, permission_edit, permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_view === 1 || true ?  <Route path={`/school-group/detail/:code`} render={props => <Detail {...props} {...SESSION} />} /> : null}
      {permission_edit === 1 || true ? <Route path={`/school-group/update/:code`} render={props => <Update {...props} {...SESSION} />} /> : null}
      {permission_add === 1 || true ? <Route path={`/school-group/insert`} render={props => <Insert {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true ? <Route path={`/school-group/view`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true ? <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> : null}
    </Switch>
  )
}

export default School