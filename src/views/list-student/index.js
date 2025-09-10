import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Detail = React.lazy(() => import('./detail'))
// const Detail = React.lazy(() => import('./detail'))
const subClassTime = ({ SESSION }) => {
  const { permission_view,  permission_add, permission_update } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_add === 1  ? <Route path={`/list-student/detail/:code`} render={props => <Detail {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/list-student/view/:code`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> : null}
    </Switch>
  )
}

export default subClassTime