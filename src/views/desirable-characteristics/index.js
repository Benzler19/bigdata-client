import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Insert = React.lazy(() => import('./insert'))
const Update = React.lazy(() => import('./update'))
const Detail = React.lazy(() => import('./detail'))
const InsertBehavior = React.lazy(() => import('./insert-behavior'))
const UpdateBehavior = React.lazy(() => import('./update-behavior'))
// const Detail = React.lazy(() => import('./detail'))
const DesirableCharacteristics = ({ SESSION }) => {
  const { permission_view,permission_edit,permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_view === 1  ? <Route path={`/desirable-characteristics/detail/:code`} render={props => <Detail {...props} {...SESSION} />} /> : null}
      {permission_edit === 1  ? <Route path={`/desirable-characteristics/update/:code`} render={props => <Update {...props} {...SESSION} />} /> : null}
      {permission_add === 1  ? <Route path={`/desirable-characteristics/insert/:code`} render={props => <Insert {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/desirable-characteristics/view`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/desirable-characteristics/insert-behavior/:code`} render={props => <InsertBehavior {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/desirable-characteristics/update-behavior/:code`} render={props => <UpdateBehavior {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> : null}
    </Switch>
  )
}

export default DesirableCharacteristics