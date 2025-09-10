import React, { Component } from "react"
import { Link, withRouter } from "react-router-dom"
// Inside your component function
import { Card, Chart, Dropdown, MultiSelect, Button } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
// import { Loading, DatePicker, DataTable } from "../../component/customComponent"
import { Col, FormGroup, Row } from "reactstrap"
import html2canvas from "html2canvas"
import jsPDF from "jspdf"
import { ReportEduDevPlanModel, TitleModel } from "../../../models/base"
const edu_dev_plan_model = new ReportEduDevPlanModel()
const title_model = new TitleModel()
class ViewComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      checkYearData: [],
      checkTypeData: [],
      itemYaerContract: [],
      checkYear: [],
      graph: "bar",
      yearNow: new Date().getFullYear() + 543,
    }
  }

  async componentDidMount() {
    this._fetchData()
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let titleData = await title_model.getTitleBy()
      let i = this.state.yearNow - 10
      for (i; i <= this.state.yearNow; i++) {
        this.state.itemYaerContract.push({
          id: i,
          name: "ปี " + i,
        })
        this.state.checkYear.push(i)
      }
      let eduDevPlanData = await edu_dev_plan_model.getReportEduDevPlanBy({
        checkYearData: this.state.checkYear,
      })
      this.setState({
        eduDevPlanData: eduDevPlanData.data,
        eNumEduDevPlanType: titleData.eNum.enum_edu_dev_plan_type,
      })
    })

  _onSubmit = async (e) => {
    e.preventDefault()
    const CommanBudYearObject = {
      checkYearData: this.state.checkYearData,
      checkTypeData: this.state.checkTypeData,
    }
    if (this.state.checkYearData == "") {
      CommanBudYearObject.yearNow = this.state.yearNow
    }
    try {
      let eduDevPlanData = await edu_dev_plan_model.getReportEduDevPlanBy(
        CommanBudYearObject
      )
      this.setState(
        {
          eduDevPlanData: eduDevPlanData.data,
        },
        () => {
          this.updateChartData()
        }
      )
    } catch (error) {
      console.error("Error fetching school data:", error)
    }
  }

  updateChartData = () => {
    const { eduDevPlanData } = this.state
    const yesrs = [
      ...new Set(eduDevPlanData?.map((item) => item.edu_dev_plan_year)),
    ]
    let labels = []
    let dataTotal = []
    let colorShow = []
    let colorData = [
      "#800000",
      "#FF0000",
      "#800080",
      "#FF00FF",
      "#008000",
      "#00FF00",
      "#808000",
      "#FFFF00",
      "#000080",
      "#0000FF",
      "#008080",
    ]
    let uuids = []
    eduDevPlanData?.map((e, index) => {
      labels.push(e.edu_dev_plan_year)
      dataTotal.push(e.total_year)
      colorShow.push(colorData[index])
      uuids.push(e.uuids)
    })
    const maxTotalAmount = Math.max(...dataTotal)
    const adjustedMaxTotalAmount = Math.ceil(maxTotalAmount * 1.2)
    const maxTotalClassroom = Math.max(...dataTotal)
    const adjustedMaxTotalClassroom = Math.ceil(maxTotalClassroom * 1.2)
    const dataObj = {
      labels: labels,
      datasets: [
        {
          backgroundColor: colorShow,
          data: dataTotal,
          maxBarThickness: 20,
          borderRadius: 5,
          borderWidth: 0,
        },
      ],
    }
    const options = {
      onClick: (evt, element) => {
        if (element.length > 0) {
          const datasetIndex = element[0].datasetIndex
          const dataIndex = element[0].index
          const clickedData = uuids[dataIndex]
          const eduDevPlanYear = labels[dataIndex]
          // this.props.history.push(
          //   `/report/views-report/edu-dev-plan/${clickedData}/${eduDevPlanYear}`
          // )
          this.props.history.push("/report/views-report/edu-dev-plan", {
            receivedData: clickedData,
            label: eduDevPlanYear,
          })
        }
      },
      plugins: {
        legend: {
          display: false, // Hide the legend (dataset label)
        },
      },
      indexAxis: "y",
      maintainAspectRatio: false,
      aspectRatio: 1,
      scales: {
        x: {
          min: 0,
          max:
            adjustedMaxTotalAmount < adjustedMaxTotalClassroom
              ? adjustedMaxTotalClassroom
              : adjustedMaxTotalAmount,
          ticks: {
            font: {
              weight: 500,
            },
            stepSize: 1,
            callback: (value, index, values) => {
              if (value > 0) {
                return `${value.toFixed(0)} แผน`; 
              } else {
                return ''; 
              }
            },
          },
          grid: {
            display: false,
            drawBorder: false,
          },
        },
        y: {
          ticks: {
            color: "black",
          },
          grid: {
            color: "#dee2e6",
            drawBorder: false,
          },
        },
      },
    }

    return (
      <div>
        <h5>รายงานข้อมูลแผนพัฒนาการศึกษา</h5>
        <Chart
          type={this.state.graph}
          data={dataObj}
          options={options}
          // onClick={this.handleTabClick}
        />
      </div>
    )
  }

  generatePDF = () => {
    const chartContainer = document.getElementById("chart-container")

    html2canvas(chartContainer).then((canvas) => {
      const imgData = canvas.toDataURL("image/png")
      const pdf = new jsPDF()
      const width = pdf.internal.pageSize.getWidth()
      const height = (canvas.height * width) / canvas.width

      const marginX = 20
      const marginY = 20

      const totalPages = Math.ceil(
        height / (pdf.internal.pageSize.getHeight() - 2 * marginY)
      )

      let startY = marginY
      let remainingHeight = height

      const pageHeight = Math.min(
        remainingHeight,
        pdf.internal.pageSize.getHeight() - 2 * marginY
      )
      pdf.addImage(
        imgData,
        "PNG",
        marginX,
        startY,
        width - 2 * marginX,
        pageHeight
      )

      startY += pageHeight + 2 * marginY
      remainingHeight -= pageHeight

      pdf.save("report.pdf")
    })
  }

  render() {
    return (
      <>
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          aria-label="breadcrumb"
        >
          <Link
            style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
            to="/"
          >
            หน้าหลัก
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายงานข้อมูลแผนพัฒนาการศึกษา
          </Typography>
        </Breadcrumbs>
        <Card title="" className={"mt-1"}>
          <Row>
            <Col md={6}></Col>
            <Col md={4}>
              <span className="p-buttonset">
                <Button
                  type="button"
                  icon="pi pi-download"
                  className="p-button-link"
                  label="Download PDF"
                  variant="outlined"
                  onClick={() => this.generatePDF()}
                />
              </span>
            </Col>
            <Col md={2}></Col>
            <Col md={9}>
              <FormGroup>
                <div id="chart-container">{this.updateChartData()}</div>
              </FormGroup>
            </Col>
            <Col md={3}>
              <form onSubmit={this._onSubmit}>
                <Card>
                  <MultiSelect
                    value={this.state.checkTypeData}
                    onChange={(e) => {
                      this.setState({
                        checkTypeData: e.value,
                      })
                      // this.checkAssetSchool(e.value)
                    }}
                    options={this.state.eNumEduDevPlanType}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="ประเภท"
                    className="p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    filter
                  />
                  <MultiSelect
                    value={this.state.checkYearData}
                    onChange={(e) => {
                      this.setState({
                        checkYearData: e.value,
                      })
                      // this.checkAssetSchool(e.value)
                    }}
                    options={this.state.itemYaerContract}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="ปี"
                    className="p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    filter
                  />
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      marginTop: "1rem",
                    }}
                  >
                    <Button type="" severity="info" label="ค้นหา" />
                  </div>
                </Card>
              </form>
            </Col>
          </Row>
        </Card>
      </>
    )
  }
}

export default withRouter(ViewComponent)
