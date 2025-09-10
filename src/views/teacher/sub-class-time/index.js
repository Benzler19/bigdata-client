import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Insert = React.lazy(() => import('./insert'))
const Update = React.lazy(() => import('./update'))
const Detail = React.lazy(() => import('./detail'))
const CheckTime = React.lazy(() => import('./check_time'))
const Summary = React.lazy(() => import('./summary'))
// const Detail = React.lazy(() => import('./detail'))
const subClassTime = ({ SESSION }) => {
  const { permission_view,  permission_add, permission_edit } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_edit === 1  ? <Route path={`/sub-class-time/update/:code/:code1`} render={props => <Update {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/sub-class-time/detail/:code/:code1`} render={props => <Detail {...props} {...SESSION} />} /> : null}
      {permission_add === 1  ? <Route path={`/sub-class-time/insert/:code1/:code2`} render={props => <Insert {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/sub-class-time/summary/:code1/:code2`} render={props => <Summary {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/sub-class-time/view/:code`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/sub-class-time/check_time/:code1/:code2`} render={props => <CheckTime {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> : null}
    </Switch>
  )
}

export default subClassTime