import React from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  DataTable,
  Column,
  Menu,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import { Loading } from "../../component/customComponent";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import {
  Col,
  FormGroup,
  Row
} from "reactstrap";
import { AnalysisModel, SchoolModel, TitleModel, StaffModel, YearClassModel, SubAnalysisModel } from "../../models/base";
const analysis_model = new AnalysisModel();
const sub_analysis_model = new SubAnalysisModel();
const school_model = new SchoolModel();
const title_model = new TitleModel();
const staff_model = new StaffModel();
const year_class_model = new YearClassModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class DetailComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
      let analysis = await analysis_model.getAnalysisById({
        analysis_table_uuid: code,
      });
      let schoolData = await school_model.getSchoolBy();
      let titleData = await title_model.getTitleBy();
      let year_class = await year_class_model.getYearClassBy({
        school_table_uuid: analysis.data[0].school_table_uuid,
      });
      let sub_analysis = await sub_analysis_model.getSubAnalysisBy({
        school_table_uuid: analysis.data[0].school_table_uuid,
      });
      const {
        analysis_table_uuid,
        analysis_name,
        school_table_uuid,
        year_class_table_uuid,
        year_class_name,
        analysis_status,
        detail,
      } = analysis.data[0];
      this.setState({
        sub_analysis: sub_analysis.data,
        eNumAnalysisGroupStatus: titleData.eNum.enum_analysis_group_status,
        schoolData: schoolData.data,
        analysis: analysis.data,
        analysis_table_uuid,
        analysis_name,
        school_table_uuid,
        year_class_table_uuid,
        year_class: year_class.data,
        year_class_name,
        analysis_status,
        detail
      });
      this.state.loading = false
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
          const res = await sub_analysis_model.deleteSubAnalysisById({
            sub_analysis_table_uuid: code,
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


  render() {
    const { permission_delete, permission_edit, permission_view } = this.props.PERMISSION
    let items = [];
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/sub-analysis/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1" ) {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/sub-analysis/update/${this.state.idSet}`);
        },
      });
    }
    if (permission_delete == "1" ) {
      items.push({
        label: "ลบ",
        icon: "pi pi-times",
        command: () => {
          this._onDelete(this.state.idSet);
        },
      });
    }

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
        <span>
          <Link
            style={{ textDecoration: "none" }}
            to={`/sub-analysis/insert/${this.state.analysis_table_uuid}`}
          >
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
        </span>
      </div>
    );

    
    const ftStatus = (rowData) => {
      let nameProgram = "";
      this.state.eNumAnalysisGroupStatus.forEach((e) => {
        if (rowData.analysis_status == e.id) {
          nameProgram = e.name;
        }
      });
      return nameProgram;
    };


    return (
      <>
        <Loading show={this.state.loading} />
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
          <Link
            style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
            to="/analysis"
          >
            ข้อมูลการอ่านคิดวิเคราะห์
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลการอ่านคิดวิเคราะห์
          </Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดข้อมูลการอ่านคิดวิเคราะห์"} className="shadow-3">
          <Row>
            <Col md={12}>
              <Row>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      การประเมิน <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.analysis_name || ""}
                      onChange={(e) =>
                        this.setState({ analysis_name: e.target.value })
                      }
                      placeholder="ระบุหัวข้อการประเมิน"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      โรงเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.school_table_uuid}
                      options={this.state.schoolData}
                      onChange={(e) => {
                        this.setState({
                          school_table_uuid: e.target.value,
                        });
                      }}
                      optionLabel="school_name"
                      optionValue="school_table_uuid"
                      filter
                      placeholder="เลือกโรงเรียน"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label htmlFor="locale-user" className="font-bold block mb-2">
                      ระดับชั้น <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.year_class_table_uuid}
                      options={this.state.year_class}
                      onChange={(e) => {
                        this.setState({ year_class_table_uuid: e.target.value });
                      }}
                      optionLabel="year_class_name"
                      optionValue="year_class_table_uuid"
                      filter
                      placeholder="เลือกระดับชั้น"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={3}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      สถานะกลุ่ม <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.analysis_status}
                      options={this.state.eNumAnalysisGroupStatus}
                      onChange={(e) => {
                        this.setState({ analysis_status: e.target.value });
                      }}
                      optionLabel="name"
                      optionValue="id"
                      //showClear
                      placeholder="เลือกสถานะ"
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>

        <Card title="หัวข้อการประเมิน" className={"shadow-3 mt-3"}>
          <Row>
            <DataTable
              value={this.state?.sub_analysis}
              tableStyle={{ minWidth: "50rem" }}
              paginator
              rows={10}
              rowsPerPageOptions={[10, 20, 30, 50]}
              header={header}
              globalFilter={this.state.global_filter}
              size="small"
              className={"text-center"}
            >
              <Column field="" header="ลำดับ" body={(row, idx) => idx.rowIndex + 1}></Column>
              <Column field="sub_analysis_name" sortable header="หัวข้อการประเมิน" ></Column>
              <Column field="sub_analysis_weight" sortable header="น้ำหนัก" ></Column>
              <Column field="sub_analysis_score" sortable header="คะแนนเต็ม" ></Column>
              <Column field="sub_analysis_sum" sortable header="คะแนนรวม" ></Column>
              <Column
                field=""
                header="การจัดการ"
                body={(rowData) => (
                  <div>
                    <Menu
                      model={items}
                      popup
                      ref={(el) => (this.menu = el)}
                      id="popup_menu"
                    />
                    <Button
                      label=""
                      icon="pi pi-ellipsis-h"
                      className="p-button-sm p-button-outlined p-button-secondary"
                      style={{ height: "0.5rem", weight: "0.5rem" }}
                      onClick={(event) => {
                        this.menu.toggle(event);
                        this.setState({
                          idSet: rowData.sub_analysis_table_uuid,
                        });
                      }}
                      aria-controls="popup_menu"
                      aria-haspopup
                    />
                  </div>
                )}
              />
            </DataTable>
          </Row>
        </Card>

        <div
          style={{
            display: "flex",
            marginTop: "2rem",
            justifyContent: "end",
          }}
        >
        </div>
      </>
    );
  }
}

export default DetailComponent;
