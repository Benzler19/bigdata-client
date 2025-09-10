import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Detail = React.lazy(() => import('./detail'))
const Update = React.lazy(() => import('./update'))
const Insert = React.lazy(() => import('./insert'))
const subClassTime = ({ SESSION }) => {
  const { permission_view,  permission_add,permission_edit } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_add === 1  ? <Route path={`/religion/insert`} render={props => <Insert {...props} {...SESSION} />} /> : null}
      {permission_edit === 1  ? <Route path={`/religion/update/:code`} render={props => <Update {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/religion/detail/:code`} render={props => <Detail {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> : null}
    </Switch>
  )
}

export default subClassTime