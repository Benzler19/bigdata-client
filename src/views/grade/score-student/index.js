import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Student = React.lazy(() => import('./student'))
const Detail = React.lazy(() => import('./detail'))
const ScoreStudent = ({ SESSION }) => {
  const { permission_view,permission_edit,permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_view === 1 || true  ? <Route path={`/score-student/student/:code`} render={props => <Student {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true  ? <Route path={`/score-student/detail/:code`} render={props => <Detail {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true  ? <Route path={`/score-student/view`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true ? <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> : null}
    </Switch>
  )
}

export default ScoreStudent