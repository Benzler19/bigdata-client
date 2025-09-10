import React from "react";
import { Route, Switch } from "react-router-dom";

const View = React.lazy(() => import("./view"));
const Views = React.lazy(() => import("./view-staff"));
const Detail = React.lazy(() => import('./detail'))
const Update = React.lazy(() => import('./update'))
const Teacher = ({ SESSION }) => {
  const { permission_view, permission_edit, permission_add, permission_update } = SESSION.PERMISSION;
  return (
    <Switch>
      <Route path={`/desired-characteristics/update/:code1/:code2/:code3/:code4/:code5`} render={props => <Update {...props} {...SESSION} />} />
      <Route path={`/desired-characteristics/detail/:code1/:code2/:code3/:code4/:code5`} render={props => <Detail {...props} {...SESSION} />} />
      {permission_view === 1 ? <Route path={`/desired-characteristics/view-staff`} render={(props) => <Views {...props} {...SESSION} />} /> : null}
      {permission_view === 1 ? <Route path={`/desired-characteristics/view/:code`} render={(props) => <View {...props} {...SESSION} />} /> : null}
      <Route path={`/`} render={(props) => <View {...props} {...SESSION} />} />
    </Switch>
  );
};

export default Teacher;
