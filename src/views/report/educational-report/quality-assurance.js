import React from "react";
import { Link, NavLink } from "react-router-dom";
import Swal from "sweetalert2";
import { Card, Button, InputText, DataScroller, ProgressBar } from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../../component/customComponent";
import {
  AcaCenBasicModel,
  BoardInfoModel,
  ReportInsuranceModel,
  ReportInsuranceSmsModel,
  LearningResModel,
  ReportCurriculumModel,
} from "../../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
import XLSX from "xlsx";
import ReactApexChart from "react-apexcharts";

const aca_cen_basic_model = new AcaCenBasicModel();
const board_info_model = new BoardInfoModel();
const report_insurance_model = new ReportInsuranceModel();
const report_insurance_sms_model = new ReportInsuranceSmsModel();
const learning_res_model = new LearningResModel();
const report_curriculum_model = new ReportCurriculumModel();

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
      insurance: [],
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let aca_cen_basic = await aca_cen_basic_model.getAcaCenBasicBy();
      let board_info = await board_info_model.getBoardInfoBy();
      let insurance = await report_insurance_model.getReportInsuranceBy();
      let insurance_sms =
        await report_insurance_sms_model.getReportInsuranceSmsBy();
      let learning_res = await learning_res_model.getLearningResBy();
      let report_curriculum =
        await report_curriculum_model.getReportCurriculumAllBy();
      console.log("first", report_curriculum);
      let combinedInsurance = [...insurance.data, ...insurance_sms.data];
      let fillter_learning_res_school = learning_res.data.filter(
        (row) => row.learning_res_type == "1"
      );

      let fillter_learning_res_community = learning_res.data.filter(
        (row) => row.learning_res_type == "2"
      );

      this.setState({
        aca_cen_basic: aca_cen_basic.data,
        board_info: board_info.data,
        insurance: combinedInsurance,
        fillter_learning_res_school: fillter_learning_res_school,
        fillter_learning_res_community: fillter_learning_res_community,
        report_curriculum: report_curriculum.data[0],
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

  label = (label1, value, label2) => (
    <div className="flex justify-content-between mb-2">
      <label className=" mb-2">{label1}</label>
      <label className="mb-2 ">{value + " " + label2}</label>
    </div>
  );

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
    const footer = (
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button
          type="text"
          onClick={() => this.props.history.push("/report/views-report/insurance")}
        >
          View All
        </Button>
      </div>
    );

    const footerLearningResSchool = (
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button
          type="text"
          onClick={() => this.props.history.push("/report/views-report/learning-res",{type:1})}
        >
          View All
        </Button>
      </div>
    );

    const footerLearningResCommunity = (
      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <Button
          type="text"
          onClick={() => this.props.history.push("/report/views-report/learning-res",{type:2})}
        >
          View All
        </Button>
      </div>
    );

    const uniqueRunnos = [
      ...new Set(this.state.board_info.map((row) => row.runno)),
    ];

    const insuranceCounts = {
      1: 1,
      2: 1,
    };

    const valueTemplate = (value) => {
      return <React.Fragment>{value}</React.Fragment>;
    };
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
                ประกันคุณภาพการศึกษา
              </Typography>
            </Breadcrumbs>
            {/* <Card title="ข้อมูลศูนย์พัฒนาวิชาการฯ" className="shadow-3"> */}

            <Row style={{ marginTop: "4px" }}>
              <Col md={4}>
                <Card footer={footer}>
                  <DataScroller
                    value={this.state.insurance.map((item, index) => ({
                      id: item.insurance_table_uuid,
                      type: item.insurance_type,
                      content: (
                        <div
                          key={index}
                          className="flex flex-wrap p-2 align-items-center gap-3"
                        
                        >
                          <div className="flex-1 flex flex-column gap-2 xl:mr-8">
                            <span className="font-bold">
                              {item.insurance_type === "1"
                                ? `รายงานผล SAR ${insuranceCounts[1]++}`
                                : item.insurance_type === "2"
                                ? `รายงานผล สมศ. ${insuranceCounts[2]++}`
                                : null}
                            </span>
                            <div className="flex align-items-center gap-2">
                              <span>
                                {" "}
                                {item.insurance_type == 1
                                  ? `รายละเอียด`
                                  : item.insurance_type == "2"
                                  ? `รายละเอียด`
                                  : null}{" "}
                              </span>
                            </div>
                          </div>
                        </div>
                      ),
                    }))}
                    rows={4}
                    inline
                    scrollHeight="250px"
                    header="ประกันคุณภาพ SAR / สมศ."
                    itemTemplate={(data) => (
                      <div
                        onClick={() =>
                            data.type == "1"?this.props.history.push(`/report/insurance/detail/${data.id}`):data.type == "2"?this.props.history.push(`/report/insurance-sms/detail/${data.id}`):null 
                        }
                      >
                        {data.content}
                      </div>
                    )}
                  />
                </Card>
              </Col>
              <Col md={4}>
                <Card footer={footerLearningResSchool}>
                  <DataScroller
                    value={this.state.fillter_learning_res_school.map(
                      (item, index) => ({
                        id: item.learning_res_table_uuid,
                        content: (
                          <div
                            key={index}
                            className="flex flex-wrap p-2 align-items-center gap-3"
                          >
                            <div className="flex-1 flex flex-column gap-2 xl:mr-8">
                              <span className="font-bold">
                                {item.learning_res_name}
                              </span>
                              <div className="flex align-items-center gap-2">
                                <span>{item.school_name}</span>
                              </div>
                            </div>
                          </div>
                        ),
                      })
                    )}
                    rows={4}
                    inline
                    scrollHeight="250px"
                    header="แหล่งเรียนรู้ในโรงเรียน"
                    itemTemplate={(data) => (
                      <div
                        onClick={() =>
                          this.props.history.push(
                            `/learning-res/detail/${data.id}`
                          )
                        }
                      >
                        {data.content}
                      </div>
                    )}
                  />
                </Card>
              </Col>
              <Col md={4}>
                <Card footer={footerLearningResCommunity}>
                  <DataScroller
                    value={this.state.fillter_learning_res_community.map(
                      (item, index) => ({
                        id: item.learning_res_table_uuid,
                        content: (
                          <div
                            key={index}
                            className="flex flex-wrap p-2 align-items-center gap-3"
                          >
                            <div className="flex-1 flex flex-column gap-2 xl:mr-8">
                              <span className="font-bold">
                                {item.learning_res_name}
                              </span>
                              <div className="flex align-items-center gap-2">
                                <span>{item.school_name}</span>
                              </div>
                            </div>
                          </div>
                        ),
                      })
                    )}
                    rows={4}
                    inline
                    scrollHeight="250px"
                    header="แหล่งเรียนรู้ในชุมชน"
                    itemTemplate={(data) => (
                      <div
                        onClick={() =>
                          this.props.history.push(
                            `/learning-res/detail/${data.id}`
                          )
                        }
                      >
                        {data.content}
                      </div>
                    )}
                  />
                </Card>
              </Col>
            </Row>

            <Row style={{ marginTop: "30px" }}>
              <Col md={4}>
                {/* {this.label("อาคารเรียน", this.state.report_curriculum.total, "อาคาร")} */}
                <Card title="หลักสูตรสถานศึกษา">
                  <label>หลักสูตรที่เปิดสอน</label>
                  <ProgressBar
                    value={this.state.report_curriculum.total}
                    displayValueTemplate={valueTemplate}
                    onClick={(event) =>
                      this.props.history.push("/report/views-report/curriculum", {
                        receivedData: this.state.report_curriculum.uuids,
                      })
                    }
                  ></ProgressBar>
                </Card>
              </Col>
            </Row>
            {/* </Card> */}
          </>
        ) : null}
      </>
    );
  }
}

export default ViewComponent;
