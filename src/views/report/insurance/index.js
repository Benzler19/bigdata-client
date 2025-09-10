import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Insert = React.lazy(() => import('./insert'))
const Update = React.lazy(() => import('./update'))
const Detail = React.lazy(() => import('./detail'))

const Insurance = props => {
  const { permission_view, permission_edit, permission_add } = props.PERMISSION;
  return (
    <Switch>
     {permission_view === 1  ?  <Route path={`/report/insurance/insert`} render={props => <Insert {...props} />} /> : null}
      {permission_edit === 1  ? <Route path={`/report/insurance/update/:code`} render={props => <Update {...props}  />} /> : null}
      {permission_add === 1  ?  <Route path={`/report/insurance/detail/:code`} render={props => <Detail {...props}  />} /> : null}
      {permission_view === 1  ?  <Route path={`/report/insurance/view`} render={props => <View {...props}  />} /> : null}
      {permission_view === 1  ?  <Route path={`/report/insurance/`} render={props => <View {...props} />} /> : null}
    </Switch>
  )
}

export default Insurance
