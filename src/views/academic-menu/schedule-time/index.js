import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Manage = React.lazy(() => import('./manage'))
const Detail = React.lazy(() => import('./detail'))

const ScheduleTime = ({ SESSION }) => {
  const { permission_view,permission_edit,permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_view === 1   ?<Route path={`/schedule-time/detail`} render={props => <Detail {...props} {...SESSION} />} />:null} 
      {permission_add === 1  || permission_edit === 1 ?<Route path={`/schedule-time/manage`} render={props => <Manage {...props} {...SESSION} />} />:null} 
      {permission_view === 1  ?<Route path={`/schedule-time/view`} render={props => <View {...props} {...SESSION} />} /> :null}
      <Route path={`/`} render={props => <View {...props} {...SESSION} />} />
    </Switch>
  )
}

export default ScheduleTime