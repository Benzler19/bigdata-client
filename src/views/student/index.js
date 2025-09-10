import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Insert = React.lazy(() => import('./insert'))
const Test = React.lazy(() => import('./test'))
const Update = React.lazy(() => import('./update'))
const Detail = React.lazy(() => import('./detail'))

const Student = ({ SESSION }) => {
  const { permission_view,permission_edit,permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_view === 1  ? <Route path={`/student/detail/:code`} render={props => <Detail {...props} {...SESSION} />} /> : null}
      {permission_add === 1  ? <Route path={`/student/update/:code`} render={props => <Update {...props} {...SESSION} /> } /> : null}
      {permission_add === 1  ? <Route path={`/student/insert`} render={props => <Insert {...props} {...SESSION} />} /> : null}
      {permission_add === 1  ? <Route path={`/student/test`} render={props => <Test {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/student/view`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> : null}
    </Switch>
  )
}

export default Student