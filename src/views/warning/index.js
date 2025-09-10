import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))

const Warning = ({ SESSION }) => {
  const { permission_view,permission_edit,permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      <Route path={`/warning/view`} render={props => <View {...props} {...SESSION} />} /> 
       <Route path={`/`} render={props => <View {...props} {...SESSION} />} />
    </Switch>
  )
}

export default Warning