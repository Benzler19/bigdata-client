import React from 'react'
import { Route, Switch } from 'react-router-dom'
const StudentOffice = React.lazy(() => import('./studentOffice'))
const AwardBureau = React.lazy(() => import('./award-bureau'))
const TempleList = React.lazy(() => import('./temple-list'))
const CommanBudYear = React.lazy(() => import('./comman-bud-year'))
const EduDevPlan = React.lazy(() => import('./edu-dev-plan'))
const Performance = React.lazy(() => import('./performance'))
const AssetEdu = React.lazy(() => import('./asset-edu'))
const Religion = React.lazy(() => import('./religion'))
const CulturalInformation = React.lazy(() => import('./cultural-information'))
const AcaCenBasic = React.lazy(() => import('./aca-cen-basic'))
const School = React.lazy(() => import('./school'))
const Asset = React.lazy(() => import('./asset'))
const BureauReport = React.lazy(() => import('./bureau-report'))
const QualityAssurance = React.lazy(() => import('./quality-assurance'))

const Report = ({ SESSION }) => {
  const { permission_view } = SESSION.PERMISSION
  return (
    <Switch>
      {permission_view === 1 || true?<Route path={`/educational-report/asset`} render={props => <Asset {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true? <Route path={`/educational-report/school`} render={props => <School {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true? <Route path={`/educational-report/cultural-information`} render={props => <CulturalInformation {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true? <Route path={`/educational-report/religion`} render={props => <Religion {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true? <Route path={`/educational-report/asset-edu`} render={props => <AssetEdu {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true? <Route path={`/educational-report/performance`} render={props => <Performance {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true? <Route path={`/educational-report/edu-dev-plan`} render={props => <EduDevPlan {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true? <Route path={`/educational-report/comman-bud-year`} render={props => <CommanBudYear {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true? <Route path={`/educational-report/temple-list`} render={props => <TempleList {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true? <Route path={`/educational-report/award-bureau`} render={props => <AwardBureau {...props} {...SESSION} />} /> : null}
      {permission_view === 1 || true? <Route path={`/educational-report/studentOffice`} render={props => <StudentOffice {...props} {...SESSION} />} />: null}
      {permission_view === 1 || true? <Route path={`/educational-report/aca-cen-basic`} render={props => <AcaCenBasic {...props} {...SESSION} />} />: null}
      {permission_view === 1 || true? <Route path={`/educational-report/bureau-report`} render={props => <BureauReport {...props} {...SESSION} />} />: null}
      {permission_view === 1 || true? <Route path={`/educational-report/quality-assurance`} render={props => <QualityAssurance {...props} {...SESSION} />} />: null}
      {permission_view === 1 || true? <Route path={`/`} render={props => <StudentOffice {...props} {...SESSION} />} />: null}
    </Switch>
  )
}

export default Report