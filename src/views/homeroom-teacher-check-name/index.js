import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Insert = React.lazy(() => import('./insert'))
// const Detail = React.lazy(() => import('./detail'))
const subClassTime = ({ SESSION }) => {
  const { permission_view,  permission_add, permission_update } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_add === 1  ? <Route path={`/homeroom-teacher-check-name/insert/:code`} render={props => <Insert {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/homeroom-teacher-check-name/view/:code`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/homeroom-teacher-check-name/teacher-view/:code`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> : null}
    </Switch>
  )
}

export default subClassTime