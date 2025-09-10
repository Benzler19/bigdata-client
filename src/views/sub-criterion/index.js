import React from 'react'
import { Route, Switch } from 'react-router-dom'

const Insert = React.lazy(() => import('./insert'))
const Update = React.lazy(() => import('./update'))
const Detail = React.lazy(() => import('./detail'))
// const Detail = React.lazy(() => import('./detail'))
const Room = ({ SESSION }) => {
  const { permission_view,permission_edit,permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_view === 1  ? <Route path={`/sub-criterion/detail/:code`} render={props => <Detail {...props} {...SESSION} />} /> : null}
      {permission_edit === 1  ? <Route path={`/sub-criterion/update/:code`} render={props => <Update {...props} {...SESSION} />} /> : null}
      {permission_add === 1  ? <Route path={`/sub-criterion/insert/:code`} render={props => <Insert {...props} {...SESSION} />} /> : null}
    </Switch>
  )
}

export default Room