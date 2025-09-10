import React from "react";
import { Route, Switch } from "react-router-dom";

const Personel = React.lazy(() => import("./personel"));
const Gpa = React.lazy(() => import("./gpa"));
const Curriculum = React.lazy(() => import("./curriculum"));
const StudentNeedHelp = React.lazy(() => import("./student-need-help"));
const Student = React.lazy(() => import("./student"));
const Talen = React.lazy(() => import("./talen"));
const Announcement = React.lazy(() => import("./announcement"));
const Parcel = React.lazy(() => import("./parcel"));
const ConstructionInfo = React.lazy(() => import("./construction-info"));
const ProcurementPlan = React.lazy(() => import("./procurement-plan"));
const BudgetAllocation = React.lazy(() => import("./budget-allocation"));
const AccumulatedPay = React.lazy(() => import("./accumulated-pay"));
const Train = React.lazy(() => import("./train"));
const AwardBureau = React.lazy(() => import("./award-bureau"));
const AwardSchool = React.lazy(() => import("./award-school"));
const AwardStudent = React.lazy(() => import("./award-student"));
const EventSchool = React.lazy(() => import("./event-school"));
const Purplan = React.lazy(() => import("./pur-plan"));
const TempleList = React.lazy(() => import("./temple-list"));
const CulturalInformation = React.lazy(() => import("./cultural-information"));
const EduDevPlan = React.lazy(() => import("./edu-dev-plan"));
const CommanBudYear = React.lazy(() => import("./comman-bud-year"));
const AssetEdu = React.lazy(() => import("./asset-edu"));
const LearningRes = React.lazy(() => import("./learning-res"));
const Classroom = React.lazy(() => import("./classroom"));
const PublicUtilities = React.lazy(() => import("./public-utilities"));
const StudentOffice = React.lazy(() => import("./student-office"));
const Onet = React.lazy(() => import("./onet"));
const AnnounceOfBec = React.lazy(() => import("./announce-of-bec"));
const Insurance = React.lazy(() => import("./insurance"));
const SchoolBudget = React.lazy(() => import("./school-budget"));
const EduDevPlanAll = React.lazy(() => import("./edu-dev-plan-all"));
const Asset = React.lazy(() => import("./asset"));
const Scholarship =  React.lazy(() => import("./student-scholarship"));
// const EduOfficeReward = React.lazy(() => import('./award-bureau'))
const LessonLearned = (SESSION) => {
  const { permission_view, permission_edit, permission_add } = SESSION.PERMISSION;
  return (
    <Switch>
      {permission_view === 1 ? (<Route path={`/report/views-report/personel`} render={(props) => <Personel {...props} {...SESSION} />} />) : null}
      {permission_view === 1 ? (<Route path={`/report/views-report/gpa`} render={(props) => <Gpa {...props} {...SESSION} />} />) : null}
      {permission_view === 1 ? (<Route path={`/report/views-report/curriculum`} render={(props) => <Curriculum {...props} {...SESSION} />} />) : null}
      {permission_view === 1 ? (<Route path={`/report/views-report/student-need-help`} render={(props) => <StudentNeedHelp {...props} {...SESSION} />}/>) : null}
      {/* {permission_view === 1  ?  <Route path={`/report/views-report/student/:code`} render={props => <Student {...props} />} /> : null} */}
      {permission_view === 1 ? (<Route path={`/report/views-report/student`} render={(props) => <Student {...props} {...SESSION} />} />) : null}
      {/* {permission_view === 1  ?  <Route path={`/report/views-report/talen/:code/:label`} render={props => <Talen {...props} />} /> : null} */}
      {permission_view === 1 ? (<Route path={`/report/views-report/talen`} render={(props) => <Talen {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/announcement`} render={(props) => <Announcement {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/parcel`} render={(props) => <Parcel {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/construction-info`}  render={(props) => <ConstructionInfo {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route  path={`/report/views-report/procurement-plan`}  render={(props) => <ProcurementPlan {...props} {...SESSION} />} />  ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/budget-allocation`} render={(props) => <BudgetAllocation {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/accumulated-pay`} render={(props) => <AccumulatedPay {...props} {...SESSION} />}/>) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/train`} render={(props) => <Train {...props} {...SESSION} />} />) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/award-bureau`} render={(props) => <AwardBureau {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route  path={`/report/views-report/award-school`} render={(props) => <AwardSchool {...props} {...SESSION} />}  /> ) : null}
      {permission_view === 1 ? ( <Route  path={`/report/views-report/award-student`} render={(props) => <AwardStudent {...props} {...SESSION} />}  /> ) : null}
      {permission_view === 1 ? ( <Route  path={`/report/views-report/event-school`}  render={(props) => <EventSchool {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route  path={`/report/views-report/pur-plan`}  render={(props) => <Purplan {...props} {...SESSION} />}  /> ) : null}
      {/* {permission_view === 1  ?  <Route path={`/report/views-report/temple-list/:code/:label`} render={props => <TempleList {...props} />} /> : null} */}
      {permission_view === 1 ? ( <Route path={`/report/views-report/temple-list`}  render={(props) => <TempleList {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/cultural-information`} render={(props) => <CulturalInformation {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/edu-dev-plan`} render={(props) => <EduDevPlan {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/comman-bud-year`} render={(props) => <CommanBudYear {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/asset-edu`} render={(props) => <AssetEdu {...props} {...SESSION} />} />) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/learning-res`}  render={(props) => <LearningRes {...props} {...SESSION} />} /> ) : null}
      {/* {permission_view === 1  ?  <Route path={`/report/views-report/classroom/:code`} render={props => <Classroom {...props} />} /> : null} */}
      {permission_view === 1 ? ( <Route  path={`/report/views-report/classroom`}  render={(props) => <Classroom {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route  path={`/report/views-report/public-utilities/:code/:label`} render={(props) => <PublicUtilities {...props} />} /> ) : null}
      {/* {permission_view === 1  ?  <Route path={`/report/views-report/public-utilities/:code/:label`} render={props => <PublicUtilities {...props}{...SESSION} />} /> : null} */}
      {permission_view === 1 ? ( <Route  path={`/report/views-report/student-office`} render={(props) => <StudentOffice {...props} {...SESSION} />}/>) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/onet`} render={(props) => <Onet {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/announce-of-bec`} render={(props) => <AnnounceOfBec {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/insurance`} render={(props) => <Insurance {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/school-budget`} render={(props) => <SchoolBudget {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/edu-dev-plan-all`} render={(props) => <EduDevPlanAll {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/asset`} render={(props) => <Asset {...props} {...SESSION} />} /> ) : null}
      {permission_view === 1 ? ( <Route path={`/report/views-report/student-scholarship`} render={(props) => <Scholarship {...props} {...SESSION} />} /> ) : null}
    </Switch>
  );
};

export default LessonLearned;
