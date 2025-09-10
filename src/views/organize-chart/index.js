import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Insert = React.lazy(() => import('./insert'))
const Detail = React.lazy(() => import('./detail'))

const Chart = ({ SESSION }) => {
  const { permission_view,permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_add === 1  ? <Route path={`/organize-chart/insert/:code`} render={props => <Insert {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/organize-chart/view`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/organize-chart/detail/:code`} render={props => <Detail {...props} {...SESSION} />} /> : null}
      <Route path={`/`} render={props => <Detail {...props} {...SESSION} />} />
    </Switch>
  )
}

export default Chart