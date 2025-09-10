import { Schedule } from '@mui/icons-material'
import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Detail = React.lazy(() => import('./detail'))

const RoomUsageSchedule = ({ SESSION }) => {
  const { permission_view,permission_edit,permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_view === 1  ?<Route path={`/room-usage-schedule/detail/:code`} render={props => <Detail {...props} {...SESSION} />} /> :null} 
      {permission_view === 1  ?<Route path={`/room-usage-schedule/view`} render={props => <View {...props} {...SESSION} />} /> :null}
      {permission_view === 1  ?<Route path={`/`} render={props => <View {...props} {...SESSION} />} />:null}
    </Switch>
  )
}

export default RoomUsageSchedule