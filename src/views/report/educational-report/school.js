import React, { Component } from "react"
import { Card, ProgressBar } from "primereact"
import { Link } from "react-router-dom"
import { Breadcrumbs, Typography } from "@mui/material"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import { Row, Col } from "reactstrap"
import GROBAL from "../../../GLOBAL"
import { Map, GoogleApiWrapper, Marker } from "google-maps-react"
import Chart from "react-apexcharts"
import { StyledMap } from "./component/styled.component"
import { SchoolModel } from "../../../models"
import { Loading } from "../../../component/customComponent"
const school_model = new SchoolModel()
class School extends Component {
  constructor(props) {
    super(props)
    this.state = {
      school_name_selected: "",
      options: {
        plotOptions: {
          radialBar: {
            hollow: {
              margin: 15,
              size: "70%",
            },
            dataLabels: {
              showOn: "always",
              name: {
                show: false,
              },
              value: {
                color: "#111",
                fontSize: "15px",
                show: true,
              },
            },
          },
        },
        stroke: {
          lineCap: "round",
        },
      },
      options1: {
        chart: {
          height: 280,
          type: "radialBar",
        },
        plotOptions: {
          radialBar: {
            startAngle: -90,
            endAngle: 90,
            track: {
              startAngle: -90,
              endAngle: 90,
            },
            dataLabels: {
              name: {
                show: false,
              },
              value: {
                background: "#27B3AA",
                show: false,
              },
            },
          },
        },
      },
      loading: true,
      series: [25.5],
      school: [],
    }
  }

  componentDidMount() {
    this.fetchData()
  }
  fetchData = () => {
    this.setState({ loading: true }, async () => {
      const school = await school_model.getSchoolBy({ report_case: 1 })
      let { school_name } = school.data[0] || {}
      let {
        student_select,
        student_max,
        building_select,
        building_max,
        classroom_select,
        classroom_max,
        staff_select,
        staff_max,
        school_budget_max,
        construct_budget,
        public_utilities_budget,
        pur_plan_budget,
        school_budget_select,
      } = school.data[0][0] || {}
      this.setState({
        school_name,
        student_select,
        student_max,
        building_select,
        building_max,
        classroom_select,
        classroom_max,
        staff_select,
        staff_max,
        school_budget_max,
        school_budget_select,
        construct_budget,
        public_utilities_budget,
        pur_plan_budget,
        calculate_graph: [(parseFloat(school_budget_select) / parseFloat(school_budget_max)) * 100],
        school: school.data,
        loading: false,
      })
    })
  }
  breadcrumbs = () => (
    <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
      <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
        หน้าหลัก
      </Link>
      <Typography component="div" style={{ fontWeight: "bold" }}>
        รายงานข้อมูลโรงเรียน
      </Typography>
    </Breadcrumbs>
  )
  bar = (value, value_max, url) => (
    <ProgressBar
      value={(value / value_max) * 100}
      className="h-1rem mb-2"
      showValue={false}
      onClick={() => this.props.history.push(url)}
      pt={{
        value: { style: { background: "#339AEF" } },
      }}
    />
  )
  label = (label1, value, label2) => (
    <div className="flex justify-content-between mb-2">
      <label className=" mb-2">{label1}</label>
      <label className="mb-2 ">{value + " " + label2}</label>
    </div>
  )
  chart_short = (value, label, idx,url) => {
    let format_value = isNaN(value) ? [0] : [parseInt(value)]
    return (
      <div key={idx} className="w-full" >
        <Chart options={this.state.options} series={format_value} type="radialBar" height={130}  />
        <label className="w-full text-center" onClick={()=> this.props.history.push(url)}>{label}</label>
      </div>
    )
  }
  onSchoolSelected = (school_id) => {
    this.setState({ loading: true }, async () => {
      let school_selected = await school_model.getSchoolById({ school_table_uuid: school_id, report_case: 1 })
      let {
        student_select,
        building_select,
        classroom_select,
        staff_select,
        school_budget_select,
        construct_budget,
        public_utilities_budget,
        pur_plan_budget,
      } = school_selected.data[0][0] || {}
      this.setState({
        student_select,
        building_select,
        classroom_select,
        staff_select,
        school_budget_select,
        construct_budget,
        public_utilities_budget,
        pur_plan_budget,
        loading: false,
      })
    })
  }
  map = (school_data) => (
    <StyledMap>
      <Map google={this.props.google} zoom={10} initialCenter={{ lat: 14.9788739, lng: 102.0846441 }} center={{ lat: 14.9788739, lng: 102.0846441 }}>
        {school_data?.map((item, index) => (
          <Marker
            key={index}
            onClick={() => this.onSchoolSelected(item.school_table_uuid)}
            position={{ lat: item.latitude, lng: item.longitude }}
            label={item.school_name}
          />
        ))}
      </Map>
    </StyledMap>
  )
  render() {
    return (
      <div>
        <Loading show={this.state.loading} />
        {this.breadcrumbs()}
        <Card
          title={
            <label className="text-3xl font-light">
              {this.state.school_name_selected != "" ? this.state.school_name_selected : "โรงเรียนทั้งหมด"}
            </label>
          }
          subTitle={<hr className="text-colour" />}
        >
          <Row>
            <Col md={3}>
              {this.label("อาคารเรียน", this.state.building_select, "อาคาร")}
              {this.bar(this.state.building_select, this.state.building_max, "/building")}
              {this.label("ห้องเรียน", this.state.classroom_select, "ห้อง")}
              {this.bar(this.state.classroom_select, this.state.classroom_max, "/classroom")}
              {this.label("ครู/บุคลากร", this.state.staff_select, "คน")}
              {this.bar(this.state.staff_select, this.state.staff_max, "/staff")}
              {this.label("นักเรียน", this.state.student_select, "คน")}
              {this.bar(this.state.student_select, this.state.student_max, "/student")}
            </Col>
            <Col md={9}> {this.map(this.state.school)}</Col>
          </Row>
        </Card>
        <Card className="mt-2" title={<label className="text-3xl font-light">งบประมาณ</label>}>
          <Row>
            <Col md={12}>
              <div className="flex justify-content-center m-auto">
                <Chart
                  className="w-full"
                  options={this.state.options1}
                  series={isNaN(this.state.calculate_graph) ? [0] : [this.state.calculate_graph]}
                  type="radialBar"
                  height={300}
                  onClick ={()=> this.props.history.push('/school-budget')}
                />
              </div>
              <label className="w-full text-center text-xl">
                {this.state.school_budget_select == "" || this.state.school_budget_select == undefined
                  ? "ไม่พบข้อมูล"
                  : parseInt(this.state.school_budget_select).toLocaleString()}
              </label>
              <div className="flex justify-content-between m-auto">
                {[
                  { series: parseInt(this.state.construct_budget), label: "การเรียนการสอน" ,url :'/report/school_budget'},
                  { series: parseInt(this.state.construct_budget), label: "ห้องเรียน/อาคาร",url :'/report/school_budget' },
                  { series: parseInt(this.state.public_utilities_budget), label: "ค่าน้ำ/ค่าไฟ", url :'/report/school_budget'},
                  { series: parseInt(this.state.pur_plan_budget), label: "อื่นๆ",url :'/report/school_budget' },
                ].map((value, idx) => this.chart_short(value.series / parseFloat(this.state.school_budget_select * 100), value.label, idx,value.url))}
              </div>
            </Col>
          </Row>
        </Card>
      </div>
    )
  }
}
export default GoogleApiWrapper({
  apiKey: GROBAL.API.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
})(School)
