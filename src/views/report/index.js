import React from 'react'
import { Route, Switch } from 'react-router-dom'
// import InsuranceSms from './insurance-sms';
const View = React.lazy(() => import('./view'))
const Detail = React.lazy(() => import('./detail'))
const Vertical = React.lazy(() => import('./vertical'))
const Personel = React.lazy(() => import('./personel'))
const Schedule = React.lazy(() => import('./schedule'))
const Student = React.lazy(() => import('./student'))
const Parcel = React.lazy(() => import('./parcel'))
const Budget = React.lazy(() => import('./budget'))
const Insurance = React.lazy(() => import('./insurance'))
const Train = React.lazy(() => import('./train'))
const Development = React.lazy(() => import('./development'))
const AwardSchool = React.lazy(() => import('./award-school'))
const AccumulatedPay = React.lazy(() => import('./accumulated-pay'))
const Announcement = React.lazy(() => import('./announcement'))
const ConstructionInfo = React.lazy(() => import('./construction-info'))
const ProcurementPlan = React.lazy(() => import('./procurement-plan'))
const Graduate = React.lazy(() => import('./graduate'))
const FurtherStudy = React.lazy(() => import('./further-study'))
const BudgetAllocation = React.lazy(() => import('./budget-allocation'))
const UtilityBills = React.lazy(() => import('./utility-bills'))
const InsuranceSms = React.lazy(() => import('./insurance-sms'))
const Onet = React.lazy(() => import('./onet'))
const Talen = React.lazy(() => import('./talen'))
const PublicUtilities = React.lazy(() => import('./public-utilities'))
const Curriculum = React.lazy(() => import('./curriculum')) 
const LearningRes = React.lazy(() => import('./learning-res'))
const PurPlan = React.lazy(() => import('./pur-plan'))
const Gpa = React.lazy(() => import('./gpa'))
const ThacherPowerRate = React.lazy(() => import('./thacher-power-rate'))
const StudentNeedHelp = React.lazy(() => import('./student-need-help'))
const LessonLearned = React.lazy(() => import('./lesson-learned'))
const ViewsReport = React.lazy(() => import('./views-report'))
const EducationalReport = React.lazy(() => import('./educational-report'))
const NewInsurance = React.lazy(() => import('./new-insurance'))
const Report = ({ SESSION }) => {
  const { permission_view,permission_edit,permission_add } = SESSION.PERMISSION
  return (
    <Switch>
      <Route path={`/report/new-insurance`} render={props => <NewInsurance {...props} {...SESSION} />} /> 
      <Route path={`/report/personel`} render={props => <Personel {...props} {...SESSION} />} /> 
      <Route path={`/report/schedule`} render={props => <Schedule {...props} {...SESSION} />} /> 
      <Route path={`/report/student`} render={props => <Student {...props} {...SESSION} />} /> 
      <Route path={`/report/parcel`} render={props => <Parcel {...props} {...SESSION} />} /> 
      <Route path={`/report/budget`} render={props => <Budget {...props} {...SESSION} />} /> 
      <Route path={`/report/insurance`} render={props => <Insurance {...props} {...SESSION} />} /> 
      <Route path={`/report/train`} render={props => <Train {...props} {...SESSION} />} /> 
      <Route path={`/report/development`} render={props => <Development {...props} {...SESSION} />} /> 
      <Route path={`/report/award-school`} render={props => <AwardSchool {...props} {...SESSION} />} /> 
      <Route path={`/report/detail`} render={props => <Detail {...props} {...SESSION} />} /> 
      <Route path={`/report/view`} render={props => <View {...props} {...SESSION} />} /> 
      <Route path={`/report/vertical`} render={props => <Vertical {...props} {...SESSION} />} /> 
      <Route path={`/report/accumulated-pay`} render={props => <AccumulatedPay {...props} {...SESSION} />} /> 
      <Route path={`/report/announcement`} render={props => <Announcement {...props} {...SESSION} />} /> 
      <Route path={`/report/construction-info`} render={props => <ConstructionInfo {...props} {...SESSION} />} /> 
      <Route path={`/report/procurement-plan`} render={props => <ProcurementPlan {...props} {...SESSION} />} /> 
      <Route path={`/report/graduate`} render={props => <Graduate {...props} {...SESSION} />} /> 
      <Route path={`/report/further-study`} render={props => <FurtherStudy {...props} {...SESSION} />} /> 
      <Route path={`/report/budget-allocation`} render={props => <BudgetAllocation {...props} {...SESSION} />} /> 
      <Route path={`/report/utility-bills`} render={props => <UtilityBills {...props} {...SESSION} />} /> 
      <Route path={`/report/insurance-sms`} render={props => <InsuranceSms {...props} {...SESSION}/>} /> 
      <Route path={`/report/onet`} render={props => <Onet {...props} {...SESSION}/>} /> 
      <Route path={`/report/talen`} render={props => <Talen {...props} {...SESSION}/>} /> 
      <Route path={`/report/public-utilities`} render={props => <PublicUtilities {...props} {...SESSION}/>} /> 
      <Route path={`/report/curriculum`} render={props => <Curriculum {...props} {...SESSION}/>} /> 
      <Route path={`/report/learning-res`} render={props => <LearningRes {...props} {...SESSION}/>} /> 
      <Route path={`/report/pur-plan`} render={props => <PurPlan {...props} {...SESSION}/>} /> 
      <Route path={`/report/gpa`} render={props => <Gpa {...props} {...SESSION}/>} /> 
      <Route path={`/report/thacher-power-rate`} render={props => <ThacherPowerRate {...props} {...SESSION}/>} /> 
      <Route path={`/report/student-need-help`} render={props => <StudentNeedHelp {...props} {...SESSION}/>} /> 
      <Route path={`/report/lesson-learned`} render={props => <LessonLearned {...props} {...SESSION}/>} /> 
      <Route path={`/report/views-report`} render={props => <ViewsReport {...props} {...SESSION}/>} /> 
      <Route path={`/report/educational-report`} render={props => <EducationalReport {...props} {...SESSION}/>} /> 
      <Route path={`/`} render={props => <View {...props} {...SESSION} />} />
      {permission_view === 1  ?<Route path={`/report/personel`} render={props => <Personel {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/schedule`} render={props => <Schedule {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/student`} render={props => <Student {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/parcel`} render={props => <Parcel {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/budget`} render={props => <Budget {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/insurance`} render={props => <Insurance {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/train`} render={props => <Train {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/development`} render={props => <Development {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/award-school`} render={props => <AwardSchool {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/detail`} render={props => <Detail {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/view`} render={props => <View {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/vertical`} render={props => <Vertical {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/accumulated-pay`} render={props => <AccumulatedPay {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/announcement`} render={props => <Announcement {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/construction-info`} render={props => <ConstructionInfo {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/procurement-plan`} render={props => <ProcurementPlan {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/graduate`} render={props => <Graduate {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/further-study`} render={props => <FurtherStudy {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/budget-allocation`} render={props => <BudgetAllocation {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/utility-bills`} render={props => <UtilityBills {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/insurance-sms`} render={props => <InsuranceSms {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/onet`} render={props => <Onet {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/talen`} render={props => <Talen {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/public-utilities`} render={props => <PublicUtilities {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/curriculum`} render={props => <Curriculum {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/learning-res`} render={props => <LearningRes {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/pur-plan`} render={props => <PurPlan {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/gpa`} render={props => <Gpa {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/thacher-power-rate`} render={props => <ThacherPowerRate {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/student-need-help`} render={props => <StudentNeedHelp {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/lesson-learned`} render={props => <LessonLearned {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/views-report`} render={props => <ViewsReport {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/report/educational-report`} render={props => <EducationalReport {...props} {...SESSION} />} /> : null}
      {permission_view === 1  ?<Route path={`/`} render={props => <View {...props} {...SESSION} />} />: null}
    </Switch>
  )
}

export default Report