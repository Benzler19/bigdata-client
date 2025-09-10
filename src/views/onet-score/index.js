import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Insert = React.lazy(() => import('./insert'))
// const Detail = React.lazy(() => import('./detail'))
const onetScore = ({ SESSION }) => {
  const { permission_view,  permission_add, permission_update } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_add === 1  ? <Route path={`/onet-score/insert/:code`} render={props => <Insert {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/onet-score/view/:code`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> : null}
    </Switch>
  )
}

export default onetScore