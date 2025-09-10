import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Insert = React.lazy(() => import('./insert'))
const Update = React.lazy(() => import('./update'))
const Detail = React.lazy(() => import('./detail'))

const InsuranceSms = props => {
  const { permission_view, permission_edit, permission_add } = props.PERMISSION;
  return (
    <Switch>
      {permission_view === 1  ?  <Route path={`/report/insurance-sms/insert`} render={props => <Insert {...props} />} /> : null}
      {permission_edit === 1  ? <Route path={`/report/insurance-sms/update/:code`} render={props => <Update {...props}  />} /> : null}
      {permission_add === 1  ?  <Route path={`/report/insurance-sms/detail/:code`} render={props => <Detail {...props}  />} /> : null}
      {permission_view === 1  ?  <Route path={`/report/insurance-sms/view`} render={props => <View {...props}  />} /> : null}
      {permission_view === 1  ?  <Route path={`/report/insurance-sms/`} render={props => <View {...props} />} /> : null}
    </Switch>
  )
}

export default InsuranceSms
