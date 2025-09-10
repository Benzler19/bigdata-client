import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Insert = React.lazy(() => import('./insert'))
const Update = React.lazy(() => import('./update'))
// const Detail = React.lazy(() => import('./detail'))
const CommanBudYear = ({ SESSION }) => {
  const { permission_view,permission_edit,permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_edit === 1  ? <Route path={`/comman-bud-year/update/:code`} render={props => <Update {...props} {...SESSION} />} /> : null}
      {permission_add === 1  ? <Route path={`/comman-bud-year/insert`} render={props => <Insert {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/comman-bud-year/view`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> : null}
    </Switch>
  )
}

export default CommanBudYear