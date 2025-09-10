import React, { Component } from "react";
import { Link, withRouter } from "react-router-dom";
// Inside your component function
import { Card, Chart, Dropdown, MultiSelect, Button } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
// import { Loading, DatePicker, DataTable } from "../../component/customComponent"
import { Col, FormGroup, Row } from "reactstrap";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  ReportThacherPowerRateModel,
  SchoolModel,
} from "../../models/base";
const thacher_power_rate_model = new ReportThacherPowerRateModel();
const school_model = new SchoolModel();
class ViewComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      school_table: "",
      graph: "bar",
      PowerData: [
        {
          id: 1,
          name: "อัตรากำลังเกิน",
        },
        {
          id: 2,
          name: "อัตรากำลังขาด",
        },
      ],
      check_power: "",
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let thacherPowerRateDate =
        await thacher_power_rate_model.getReportThacherPowerRateBy();
      let schoolData = await school_model.getSchoolBy();
      this.setState({
        thacherPowerRateDate: thacherPowerRateDate.data,
        schoolData: schoolData.data,
      });
    });

  _onSubmit = async (e) => {
    e.preventDefault();
    const thacherPowerRateObject = {
      school_table: this.state.school_table,
      check_power: this.state.check_power,
    };
    try {
      let thacherPowerRateDate =
        await thacher_power_rate_model.getReportThacherPowerRateBy(
          thacherPowerRateObject
        );
      this.setState(
        {
          thacherPowerRateDate: thacherPowerRateDate.data,
        },
        () => {
          this.updateChartData();
        }
      );
    } catch (error) {
      console.error("Error fetching school data:", error);
    }
  };

  handleTabClick = () => {
    // this.props.history.push(`/staff/view`);
  };

  updateChartData = () => {
    const { thacherPowerRateDate } = this.state;
    const yesrs = [
      ...new Set(thacherPowerRateDate?.map((item) => item.purchase_year)),
    ];
    let labels = [];
    let dataTotal = [];
    let colorShow = [];
    let colorData = ["#FF0000", "#008000"];
    thacherPowerRateDate?.map((e, index) => {
      labels.push(e.school_name);
      if (e.total_power < 0) {
        colorShow.push(colorData[1]);
        dataTotal.push(Math.floor(Math.abs(e.total_power)));
      } else if (e.total_power > 0) {
        colorShow.push(colorData[0]);
        dataTotal.push(Math.floor(Math.abs(e.total_power)));
      }
    });
    const maxTotalAmount = Math.max(...dataTotal);
    const adjustedMaxTotalAmount = Math.ceil(maxTotalAmount * 1.2);
    const maxTotalClassroom = Math.max(...dataTotal);
    const adjustedMaxTotalClassroom = Math.ceil(maxTotalClassroom * 1.2);
    const dataObj = {
      labels: labels,
      datasets: [
        {
          label: "อัตรากำลังครู",
          backgroundColor: colorShow,
          data: dataTotal,
          maxBarThickness: 20,
          borderRadius: 5,
          borderWidth: 0,
        },
      ],
    };
    const options = {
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
                  return value.toFixed(0); // แสดงเป็นเลขจำนวนเต็ม
                } else {
                  return ''; // ไม่แสดงค่าที่เป็น 0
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
    };

    return (
      <div>
        <h5>รายงานอัตรากำลังครู</h5>
        <div style={{ textAlign: "center" }}>
          <span
            style={{
              width: "200px",
              backgroundColor: "#008000",
              color: "#008000",
              textAlign: "center",
            }}
          >
            sssssss
          </span>{" "}
          อัตรากำลังเกิน{"   "}
          <span
            style={{
              width: "200px",
              backgroundColor: "#FF0000",
              color: "#FF0000",
              textAlign: "center",
            }}
          >
            sssssss
          </span>{" "}
          อัตรากำลังขาด
        </div>
        <Chart
          type={this.state.graph}
          data={dataObj}
          options={options}
          onClick={this.handleTabClick}
        />
      </div>
    );
  };

  generatePDF = () => {
    const chartContainer = document.getElementById("chart-container");

    html2canvas(chartContainer).then((canvas) => {
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF();
      const width = pdf.internal.pageSize.getWidth();
      const height = (canvas.height * width) / canvas.width;

      const marginX = 20;
      const marginY = 20;

      const totalPages = Math.ceil(
        height / (pdf.internal.pageSize.getHeight() - 2 * marginY)
      );

      let startY = marginY;
      let remainingHeight = height;

      const pageHeight = Math.min(
        remainingHeight,
        pdf.internal.pageSize.getHeight() - 2 * marginY
      );
      pdf.addImage(
        imgData,
        "PNG",
        marginX,
        startY,
        width - 2 * marginX,
        pageHeight
      );

      startY += pageHeight + 2 * marginY;
      remainingHeight -= pageHeight;

      pdf.save("report.pdf");
    });
  };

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
            รายงานอัตรากำลังครู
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
                    value={this.state.school_table}
                    onChange={(e) => {
                      this.setState({
                        school_table: e.value,
                      });
                      // this.checkAssetSchool(e.value)
                    }}
                    options={this.state.schoolData}
                    optionLabel="school_name"
                    optionValue="school_table_uuid"
                    placeholder="เลือกโรงเรียน"
                    className="p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    filter
                  />
                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0"}
                    value={this.state.check_power}
                    options={this.state.PowerData}
                    onChange={(e) => {
                      this.setState({
                        check_power: e.value,
                      });
                    }}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="อัตรากำลัง"
                    showClear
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
    );
  }
}

export default withRouter(ViewComponent);
