import React, { Component } from "react";
import { Link, withRouter } from "react-router-dom";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import "react-big-calendar/lib/css/react-big-calendar.css";
import moment from "moment";
import "moment/locale/th"; // Import Thai locale
import { Card, Chart, Dropdown, Button, MultiSelect, InputText } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Col, FormGroup, Row } from "reactstrap";
import dateFormat from "../../../utils/date-format";
import { ReportPerformanceModel, TitleModel } from "../../../models/base";
const performance_model = new ReportPerformanceModel();
const title_model = new TitleModel();

moment.locale("th");
const localizer = momentLocalizer(moment);

class ViewComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      checkYearData: "",
      checkTypeData: [],
      itemYaerContract: [],
      checkYear: [],
      events: [],
      yearNow: new Date().getFullYear(),
      showMonthYearData: "",
      itemMonthContract: [
        { id: "01", name: "มกราคม" },
        { id: "02", name: "กุมภาพันธ์" },
        { id: "03", name: "มีนาคม" },
        { id: "04", name: "เมษายน" },
        { id: "05", name: "พฤษภาคม" },
        { id: "06", name: "มิถุนายน" },
        { id: "07", name: "กรกฎาคม" },
        { id: "08", name: "สิงหาคม" },
        { id: "09", name: "กันยายน" },
        { id: "10", name: "ตุลาคม" },
        { id: "11", name: "พฤศจิกายน" },
        { id: "12", name: "ธันวาคม" },
      ],
    };
  }
  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let performanceData = await performance_model.getReportPerformanceBy();
      let titleData = await title_model.getTitleBy();
      performanceData.data.map((item) => {
        let yearShow = new Date(dateFormat.toFormat(item.performance_date, "YYYY-MM-DD")).getFullYear() - 543;
        let monthShow = new Date(dateFormat.toFormat(item.performance_date, "YYYY-MM-DD")).getMonth() + 1;
        let dayShow = new Date(dateFormat.toFormat(item.performance_date, "YYYY-MM-DD")).getDate();

        let yearShowEnd = new Date(dateFormat.toFormat(item.performance_end_date, "YYYY-MM-DD")).getFullYear() - 543;
        let monthShowEnd = new Date(dateFormat.toFormat(item.performance_end_date, "YYYY-MM-DD")).getMonth() + 1;
        let dayShowEnd = new Date(dateFormat.toFormat(item.performance_end_date, "YYYY-MM-DD")).getDate();

        this.state.events.push({
          title: item.performance_name,
          allDay: true,
          start: new Date(yearShow + "-" + monthShow + "-" + dayShow),
          end: new Date(yearShowEnd + "-" + monthShowEnd + "-" + dayShowEnd),
          id: item.performance_table_uuid,
        });
      });

      let i = this.state.yearNow - 10;
      for (i; i <= this.state.yearNow; i++) {
        this.state.itemYaerContract.push({
          id: i,
          name: "ปี " + i,
        });
        this.state.checkYear.push(i);
      }

      this.setState({
        performanceData: performanceData.data,
        eNumPerformanceType: titleData.eNum.enum_performance_type,
      });
    });

  _onSubmit = async (e) => {
    e.preventDefault();
    const PerformanceObject = {
      checkTypeData: this.state.checkTypeData,
      checkMonthData: this.state.checkMonthData,
      checkYearData: this.state.checkYearData,
    };

    try {
      this.setState({
        events: [],
      });
      let performanceData = await performance_model.getReportPerformanceBy(PerformanceObject);

      performanceData.data.map((item) => {
        this.state.events.push({
          title: item.performance_name,
          allDay: true,
          start: new Date(dateFormat.toFormat(item.performance_date, "YYYY-MM-DD")),
          end: new Date(dateFormat.toFormat(item.performance_date, "YYYY-MM-DD")),
          id: item.performance_table_uuid,
        });
      });
      if (this.state.checkMonthData != "" && this.state.checkYearData != "") {
        this.setState({
          showMonthYearData: this.state.checkYearData + "," + this.state.checkMonthData + "," + "01",
        });
      } else if (this.state.checkMonthData != "" && this.state.checkYearData == "") {
        this.setState({
          showMonthYearData: new Date().getFullYear() + "," + this.state.checkMonthData + "," + "01",
        });
      } else if (this.state.checkMonthData == "" && this.state.checkYearData != "") {
        this.setState({
          showMonthYearData: this.state.checkYearData + "," + new Date().getFullYear() + "," + "1",
        });
      }
      this.setState({
        performanceData: performanceData.data,
      });
    } catch (error) {
      console.error("Error fetching school data:", error);
    }
  };

  handleTabClick = (item) => {
    this.props.history.push(`/performance/detail/${item}`);
  };

  render() {
    return (
      <>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายงานปฏิบัติงาน
          </Typography>
        </Breadcrumbs>
        <Card title="รายงานปฏิบัติงาน" className={"shadow-3 mt-1"}>
          <Row>
            <Col md={9}>
              <FormGroup>
                <Card>
                  <div style={{ height: "500px" }}>
                    <Calendar
                      localizer={localizer}
                      events={this.state.events}
                      defaultDate={
                        this.state.showMonthYearData != ""
                          ? new Date(this.state.showMonthYearData)
                          : new Date()
                      }
                      views={[Views.AGENDA, Views.MONTH]}
                      startAccessor="start"
                      endAccessor="end"
                      onSelectEvent={(event) =>{
                         this.handleTabClick(event.id)
                        }}
                    />
                  </div>
                </Card>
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
                      });
                    }}
                    options={this.state.eNumPerformanceType}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="ประเภท"
                    className="p-inputtext-sm col-12 p-0 my-1"
                    style={{ height: "2.5rem" }}
                    filter
                  />
                  {/* <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0 my-1"}
                    value={this.state.checkMonthData}
                    options={this.state.itemMonthContract}
                    onChange={(e) => {
                      this.setState({ checkMonthData: e.target.value });
                    }}
                    optionLabel="name"
                    optionValue="id"
                    showClear
                    filter
                    placeholder="เดือน"
                  />
                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0 my-1"}
                    value={this.state.checkYearData}
                    options={this.state.itemYaerContract}
                    onChange={(e) => {
                      this.setState({ checkYearData: e.target.value });
                    }}
                    optionLabel="name"
                    optionValue="id"
                    showClear
                    filter
                    placeholder="ปี"
                  /> */}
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
