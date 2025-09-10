import React from 'react'
import { Route, Switch } from 'react-router-dom'

const View = React.lazy(() => import('./view'))
const Insert = React.lazy(() => import('./insert'))
const Update = React.lazy(() => import('./update'))
const Detail = React.lazy(() => import('./detail'))
const InserGpa = React.lazy(() => import('./insert-gpa'))
const DetailGpa = React.lazy(() => import('./detail-gpa'))
const UpdateGpa = React.lazy(() => import('./update-gpa'))
// const Detail = React.lazy(() => import('./detail'))
const Asset = ({ SESSION }) => {
  const { permission_view, permission_edit, permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_view === 1  ? <Route path={`/onet-gpa/detail/:code`} render={props => <Detail {...props} {...SESSION} />} /> : null}
      {permission_edit === 1  ? <Route path={`/onet-gpa/update/:code`} render={props => <Update {...props} {...SESSION} />} /> : null}
      {permission_add === 1  ? <Route path={`/onet-gpa/insert`} render={props => <Insert {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/onet-gpa/view`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/onet-gpa/insert-gpa`} render={props => <InserGpa {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/onet-gpa/detail-gpa/:code`} render={props => <DetailGpa {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/onet-gpa/update-gpa/:code`} render={props => <UpdateGpa {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ? <Route path={`/`} render={props => <View {...props} {...SESSION} />} /> : null}
    </Switch>
  )
}

export default Asset