import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
// const Insert = React.lazy(() => import('./insert'))
// const Update = React.lazy(() => import('./update'))
const Detail = React.lazy(() => import('./detail-student'))
// const DetailGrade = React.lazy(() => import('./detail-grade'))
// const Detail = React.lazy(() => import('./detail'))
const Award = ({ SESSION }) => {
  const { permission_view,permission_edit,permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_view === 1  ? <Route path={`/grade/score/detail-student/:code`} render={props => <Detail {...props} {...SESSION} />} /> : null}
      {/* {permission_view === 1  ? <Route path={`/grade/score/detail-grade/:code/:code1`} render={props => <DetailGrade {...props} {...SESSION} />} /> : null} */}
      {/* {permission_edit === 1  ? <Route path={`/grade/score/update/:code`} render={props => <Update {...props} {...SESSION} />} /> : null}
      {permission_add === 1  ? <Route path={`/grade/score/insert/:code`} render={props => <Insert {...props} {...SESSION} />} /> : null} */}
      {permission_view === 1  ? <Route path={`/grade/score/view`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> : null}
    </Switch>
  )
}

export default Award