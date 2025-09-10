import React from "react";
import { Link, NavLink } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card as PrimeCard,
  Button,
  InputText,
  ScrollPanel,
  Divider,
  OrderList,
  DataScroller,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Box from "@mui/material/Box";
import { Card, CardContent, Typography, Grid } from "@mui/material";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import EditIcon from "@mui/icons-material/Edit";
import { Loading } from "../../../component/customComponent";
import {
  AcaCenBasicModel,
  BoardInfoModel,
  ReportPerformanceModel,
  TitleModel,
  AnnounceOfBecModel,
  ReportAwardModel,
} from "../../../models/base";
import { Col, Row } from "reactstrap";
import XLSX from "xlsx";
import { TabView, TabPanel } from "primereact/tabview";
import { Calendar, momentLocalizer, Views } from "react-big-calendar";
import moment from "moment";
import "moment/locale/th";
import "react-big-calendar/lib/css/react-big-calendar.css";
import dateFormat from "../../../utils/date-format";

const aca_cen_basic_model = new AcaCenBasicModel();
const board_info_model = new BoardInfoModel();
const performance_model = new ReportPerformanceModel();
const title_model = new TitleModel();
const announce_of_bec_model = new AnnounceOfBecModel();
const report_award_model = new ReportAwardModel();

moment.locale("th");
const localizer = momentLocalizer(moment);
class ViewComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      temple: [],
      board_info: [],
      announce_of_bec: [],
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
      let aca_cen_basic = await aca_cen_basic_model.getAcaCenBasicBy();
      let board_info = await board_info_model.getBoardInfoBy();
      let announce_of_bec = await announce_of_bec_model.getAnnounceOfBecBy();
      let performanceData = await performance_model.getReportPerformanceBy();
      let titleData = await title_model.getTitleBy();
      let award = await report_award_model.getReportAwardBureauAndSchoolBy();
      performanceData.data.map((item) => {
        let yearShow =
          new Date(
            dateFormat.toFormat(item.performance_date, "YYYY-MM-DD")
          ).getFullYear() - 543;
        let monthShow =
          new Date(
            dateFormat.toFormat(item.performance_date, "YYYY-MM-DD")
          ).getMonth() + 1;
        let dayShow = new Date(
          dateFormat.toFormat(item.performance_date, "YYYY-MM-DD")
        ).getDate();

        let yearShowEnd =
          new Date(
            dateFormat.toFormat(item.performance_end_date, "YYYY-MM-DD")
          ).getFullYear() - 543;
        let monthShowEnd =
          new Date(
            dateFormat.toFormat(item.performance_end_date, "YYYY-MM-DD")
          ).getMonth() + 1;
        let dayShowEnd = new Date(
          dateFormat.toFormat(item.performance_end_date, "YYYY-MM-DD")
        ).getDate();

        this.state.events.push({
          title: item.performance_name,
          allDay: true,
          start: new Date(yearShow + "-" + monthShow + "-" + dayShow),
          end: new Date(yearShowEnd + "-" + monthShowEnd + "-" + dayShowEnd),
          id: item.performance_table_uuid,
        });
      });
      this.setState({
        aca_cen_basic: aca_cen_basic.data,
        board_info: board_info.data,
        eNumPerformanceType: titleData.eNum.enum_performance_type,
        announce_of_bec: announce_of_bec.data,
        award: award.data[0],
      });
      this.state.loading = false;
    });

  _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(({ value }) => {
      value &&
        this.setState({ loading: false }, async () => {
          const res = await aca_cen_basic_model.deleteAcaCenBasicById({
            aca_cen_basic_table_uuid: code,
          });
          if (res.require) {
            Swal.fire({
              title: "ลบรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this._fetchData();
            });
          } else {
            this.setState(
              {
                loading: false,
              },
              () => {
                Swal.fire({
                  title: "เกิดข้อผิดพลาด !",
                  text: "ไม่สามารถดำเนินการได้ !",
                  icon: "error",
                });
              }
            );
          }
        });
    });
  };
  _changeSelected(val, name) {
    var state = this.state;
    state[name] = val.value;
    this.setState({
      ...state,
    });
  }

  onRowSelect = (event) => {
    this.props.history.push(
      `/aca-cen-basic/detail/${event.data.aca_cen_basic_table_uuid}`
    );
    this.setState({
      selectedProduct: event.data,
    });
  };

  exportExcel = async (new_board_info) => {
    this.setState({ loading: true }, async () => {
      const data = [
        [
          "ระบบบริหารจัดการข้อมูลสารสนเทศขนาดใหญ่ด้านการศึกษา (BIG DATA) ขององค์การบริหารส่วนจังหวัดนครราชสีมา ด้วยระบบอิเล็กทรอนิกส์",
        ],
        ["ข้อมูลศูนย์พัฒนาวิชาการฯ "],
        ["ลำดับที่", "ชื่อ - สกุล", "ตำแหน่ง", "บทบาท"],
      ];
      this.state.board_info?.forEach((item, idx) => {
        const row = [idx + 1, item.name, item.position, item.role];
        data.push(row);
      });
      // Create a new workbook
      const ws = XLSX.utils.aoa_to_sheet(data);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

      // Save the workbook to an Excel file
      XLSX.writeFile(wb, "exported-data.xlsx");
      this.setState({ loading: false });
    });
  };
  handleTabClick = (item) => {
    this.props.history.push(`/performance/detail/${item}`);
  };

  render() {
    const {
      permission_delete,
      permission_edit,
      permission_view,
      permission_add,
    } = this.props.PERMISSION;
    const header = (
      <div className="flex flex-wrap gap-2 align-items-center justify-content-between">
        <span className="p-input-icon-left">
          <i className="pi pi-search" />
          <InputText
            className={"border-round-3xl"}
            type="search"
            onInput={(e) => this.setState({ global_filter: e.target.value })}
            placeholder="Search..."
          />
        </span>
        {permission_add === 1 ? (
          <span style={{ display: "flex" }}>
            <Link style={{ textDecoration: "none" }} to="/aca-cen-basic/insert">
              <Button
                type="submit"
                style={{ display: "flex", marginLeft: "auto" }}
                className={""}
                label="เพิ่ม"
                severity="success"
                rounded
                size="small"
              />
            </Link>
            <Button
              type="submit"
              style={{ display: "flex", marginLeft: "1rem" }}
              className={""}
              label="Download Excel"
              severity="primary"
              rounded
              size="small"
              onClick={() => {
                this.exportExcel();
              }}
            />
          </span>
        ) : null}
      </div>
    );

    let items = [];
    if (permission_view == "1") {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/aca-cen-basic/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1") {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/aca-cen-basic/update/${this.state.idSet}`);
        },
      });
    }
    if (permission_delete == "1") {
      items.push({
        label: "ลบ",
        icon: "pi pi-times",
        command: () => {
          this._onDelete(this.state.idSet);
        },
      });
    }

    const uniqueRunnos = [
      ...new Set(this.state.board_info.map((row) => row.runno)),
    ];
    let committeeNumber = 0;
    const itemTemplate = (item, index) => {
      committeeNumber = committeeNumber + 1;
      return (
        <div className="flex flex-wrap p-2 align-items-center gap-3">
          <div className="flex-1 flex flex-column gap-2 xl:mr-8">
            <span className="font-bold">คณะกรรมการ {committeeNumber}</span>
            <div className="flex align-items-center gap-2">
              <span> โรงเรียน </span>
            </div>
          </div>
        </div>
      );
    };

    const footer = (
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button type="text" onClick={() => this.props.history.push("/report/views-report/announce-of-bec")}>
          View All
        </Button>
      </div>
    );

    return (
      <>
        <Loading show={this.state.loading} />
        {this.state.aca_cen_basic ? (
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
                รายงานสำนัก
              </Typography>
            </Breadcrumbs>
            <Row>
              <Col md={6}>
                <Card
                  sx={{ display: "flex", m: 1 }}
                  onClick={(event) =>
                    this.props.history.push("/educational-report/studentOffice")
                  }
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: "#d8ecfc",
                    }}
                  >
                    <CardContent sx={{ flex: "1 0 auto", textAlign: "center" }}>
                      <EditIcon
                        fontSize="large"
                        sx={{ height: "100%", display: "flex" }}
                      />
                    </CardContent>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                    }}
                  >
                    <CardContent sx={{ flex: "1 0 auto" }}>
                      <Typography component="div" variant="h5">
                        ประเพณี ศิลปะ และวัฒนธรรม
                      </Typography>
                    </CardContent>
                  </Box>
                </Card>

                <Card sx={{ display: "flex", m: 1 }} onClick={(event) => this.props.history.push("/educational-report/quality-assurance")}>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: "#d8ecfc",
                    }}
                  >
                    <CardContent sx={{ flex: "1 0 auto", textAlign: "center" }}>
                      <EditIcon
                        fontSize="large"
                        sx={{ height: "100%", display: "flex" }}
                      />
                    </CardContent>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                    }}
                  >
                    <CardContent sx={{ flex: "1 0 auto" }}>
                      <Typography component="div" variant="h5">
                        ประกันคุณภาพการศึกษา
                      </Typography>
                    </CardContent>
                  </Box>
                </Card>

                <Card
                  sx={{ display: "flex", m: 1 }}
                  onClick={(event) => this.props.history.push("/report/train")}
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: "#d8ecfc",
                    }}
                  >
                    <CardContent sx={{ flex: "1 0 auto", textAlign: "center" }}>
                      <EditIcon
                        fontSize="large"
                        sx={{ height: "100%", display: "flex" }}
                      />
                    </CardContent>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                    }}
                  >
                    <CardContent sx={{ flex: "1 0 auto" }}>
                      <Typography component="div" variant="h5">
                        การจัดอบรมครู
                      </Typography>
                    </CardContent>
                  </Box>
                </Card>

                <Card
                  sx={{ display: "flex", m: 1 }}
                  onClick={(event) =>
                    this.props.history.push("/educational-report/aca-cen-basic")
                  }
                >
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: "#d8ecfc",
                    }}
                  >
                    <CardContent sx={{ flex: "1 0 auto", textAlign: "center" }}>
                      <EditIcon
                        fontSize="large"
                        sx={{ height: "100%", display: "flex" }}
                      />
                    </CardContent>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                    }}
                  >
                    <CardContent sx={{ flex: "1 0 auto" }}>
                      <Typography component="div" variant="h5">
                        ศูนย์พัฒนาวิชาการ
                      </Typography>
                    </CardContent>
                  </Box>
                </Card>

                <Card sx={{ display: "flex", m: 1 }}>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      backgroundColor: "#d8ecfc",
                    }}
                  >
                    <CardContent sx={{ flex: "1 0 auto", textAlign: "center" }}>
                      <EditIcon
                        fontSize="large"
                        sx={{ height: "100%", display: "flex" }}
                      />
                    </CardContent>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                    }}
                  >
                    <CardContent sx={{ flex: "1 0 auto" }}>
                      <Typography component="div" variant="h5">
                        งบประมาณและทรัพย์สิน
                      </Typography>
                    </CardContent>
                  </Box>
                </Card>

                <PrimeCard title="ผลงาน/รางวัล">
                  <Row>
                    <Col md={6}>สำนักศึกษา ศาสนา และวัฒนธรรม</Col>
                    <Col
                      md={6}
                      className="text-right"
                      style={{ color: "green" }}
                    >
                      {this.state.award.bureau_award}
                    </Col>
                  </Row>
                  <Row>
                    <Col md={6}>โรงเรียน</Col>
                    <Col md={6} className="text-right" style={{ color: "red" }}>
                      {this.state.award.school_award}
                    </Col>
                  </Row>
                </PrimeCard>
              </Col>

              <Col md={6}>
                <PrimeCard
                  style={{ marginButtom: 2, marginTop: 6 }}
                  title={"ปฏิทินการปฏิบัติงาน"}
                >
                  <div style={{ height: "580px" }}>
                  <Calendar
                    localizer={localizer}
                    events={this.state.events}
                    defaultDate={
                      this.state.showMonthYearData !== ""
                        ? new Date(this.state.showMonthYearData)
                        : new Date()
                    }
                    views={['day','agenda', 'month']}
                    startAccessor="start"
                    endAccessor="end"
                    onSelectEvent={(event) => {
                      this.handleTabClick(event.id);
                    }}
                  />
                  </div>
                </PrimeCard>

                <PrimeCard style={{ marginTop: 10 }}  footer={footer}>
                <DataScroller
                  value={this.state.announce_of_bec.map((item, index) => ({
                    id: item.announce_of_bec_table_uuid, 
                    content: (
                      <div key={index} className="flex flex-wrap p-2 align-items-center gap-3">
                        <div className="flex-1 flex flex-column gap-2 xl:mr-8">
                          <span className="font-bold">คณะกรรมการ {index + 1}</span>
                          <div className="flex align-items-center gap-2">
                            <span>โรงเรียน {item.school}</span>
                          </div>
                        </div>
                      </div>
                    ),
                  }))}
                  rows={4}
                  inline
                  scrollHeight="250px"
                  header="ประกาศแต่งตั้งคณะกรรมการ"
                  itemTemplate={(data) => (
                    <div onClick={() => this.props.history.push(`/announce-of-bec/detail/${data.id}`)}>{data.content}</div>
                  )}
                  
                />
              </PrimeCard>
              </Col>
            </Row>
          </>
        ) : null}
      </>
    );
  }
}

export default ViewComponent;
