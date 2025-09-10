import { Schedule, ViewSidebar } from '@mui/icons-material'
import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const ViewM = React.lazy(() => import('./view-measurement'))
const ViewS = React.lazy(() => import('./view-source'))
const Detail = React.lazy(() => import('./detail'))
const DetailS = React.lazy(() => import('./detail-source'))
const InsertS = React.lazy(() => import('./insert-source'))
const Insert = React.lazy(() => import('./insert'))

const RoomUsageSchedule = ({ SESSION }) => {
  const { permission_view,permission_edit,permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_view === 1  ?<Route path={`/measurement-central/insert/:code`} render={props => <Insert {...props} {...SESSION} />} /> :null} 
      {permission_view === 1  ?<Route path={`/measurement-central/insert-source/:code`} render={props => <InsertS {...props} {...SESSION} />} /> :null} 
      {permission_view === 1  ?<Route path={`/measurement-central/detail-source/:code`} render={props => <DetailS {...props} {...SESSION} />} /> :null } 
      {permission_view === 1  ?<Route path={`/measurement-central/detail/:code`} render={props => <Detail {...props} {...SESSION} />} /> :null } 
      {permission_view === 1  ?<Route path={`/measurement-central/view-measurement/:code`} render={props => <ViewM {...props} {...SESSION} />} /> :null}
      {permission_view === 1  ?<Route path={`/measurement-central/view-source/:code`} render={props => <ViewS {...props} {...SESSION} />} /> :null}
      {permission_view === 1  ?<Route path={`/measurement-central/view`} render={props => <View {...props} {...SESSION} />} /> :null}
      {permission_view === 1  ?<Route path={`/`} render={props => <View {...props} {...SESSION} />} />:null}
    </Switch>
  )
}

export default RoomUsageSchedule