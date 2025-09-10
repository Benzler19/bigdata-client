import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Insert = React.lazy(() => import('./insert'))
const Update = React.lazy(() => import('./update'))
const Detail = React.lazy(() => import('./detail'))
const CheckTime = React.lazy(() => import('./check-status'))
// const Detail = React.lazy(() => import('./detail'))
const Training = ({ SESSION }) => {
  const { permission_view,  permission_add, permission_update } = SESSION.PERMISSION
  return (
    <Switch>
     {permission_update === 1  ? <Route path={`/result-record/update/:code/:code1`} render={props => <Update {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/result-record/detail/:code/:code1`} render={props => <Detail {...props} {...SESSION} />} /> : null}
      {permission_add === 1  ? <Route path={`/result-record/insert/:code`} render={props => <Insert {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/result-record/view/:code`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/result-record/check-status/:code`} render={props => <CheckTime {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> : null}
    </Switch>
  )
}

export default Training