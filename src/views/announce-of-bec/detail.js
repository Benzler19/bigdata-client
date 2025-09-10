import React from "react";
import { Link, NavLink } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  DataTable,
  Column,
  MultiSelect,
  Dialog,
  InputTextarea,
  Menu,
} from "primereact";
import GLOBAL from "../../GLOBAL";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import {
  AnnounceOfBecModel,
  AnnBoardInfoModel,
  SchoolModel,
  SchoolGroupModel,
} from "../../models/base";
import { UploadModel } from "../../models/upload";
import { Col, FormGroup, Input, Row } from "reactstrap";
const announce_of_bec_model = new AnnounceOfBecModel();
const ann_boa_info_model = new AnnBoardInfoModel();
const school_model = new SchoolModel();
const school_group_model = new SchoolGroupModel();
const upload_model = new UploadModel();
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
      let announce_of_bec = await announce_of_bec_model.getAnnounceOfBecById({
        announce_of_bec_table_uuid: code,
      });
      let ann_boa_info = await ann_boa_info_model.getAnnBoaInfoBy({
        announce_of_bec_table_uuid: announce_of_bec.data[0].announce_of_bec_table_uuid,
    });
      let schoolCheck = await school_model.getSchoolById({
        school_table_uuid: announce_of_bec.data[0].school_table_uuid,
      });
      let schoolData = await school_model.getSchoolBy();
      let schoolGroupData = await school_group_model.getSchoolGroupById({
        school_group_table_uuid: schoolCheck.data[0].school_group_table_uuid,
      });
      const {
        announce_of_bec_table_uuid,
        announce_year,
        file_type,
        file_name,
        description,
        school_table_uuid,
        is_active,
        create_date,
        create_by,
        update_date,
        update_by,
      } = announce_of_bec.data[0];
      const { school_group_table_uuid, school_group_name } =
        schoolGroupData.data[0];
      this.setState({
        schoolGroupData: schoolGroupData.data,
        schoolData: schoolData.data,
        ann_boa_info: ann_boa_info.data,
        announce_of_bec: announce_of_bec.data,
        announce_of_bec_table_uuid,
        announce_year,
        school_group_table_uuid,
        school_group_name,
        file_type,
        file_name,
        description,
        school_table_uuid,
        is_active,
        create_by,
        create_date: dateFormat.showDateTimeTH(create_date),
        update_by,
        update_date: dateFormat.showDateTimeTH(update_date),
      });
      this.state.loading = false;
    });

  downloadFile = async () => {
    let nameFile = this.state.file_name;
    const fileLoad = await upload_model.getUpload(nameFile)
  };

  _onDelete = (code) => {
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันลบรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(
      ({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await ann_boa_info_model.deleteAnnBoaInfoById({
              ann_boa_info_table_uuid: code,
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
          })
      }
    );
  };

  render() {
    const { permission_delete, permission_edit, permission_view, permission_add } = this.props.PERMISSION;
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
          <Link style={{ textDecoration: "none" }} to={`/ann-boa-info/insert/${this.state.announce_of_bec_table_uuid}`}>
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

    let items = [];
    if (permission_view == "1" ) {
      items.push({
        label: "รายละเอียด",
        icon: "pi pi-plus",
        command: () => {
          this.props.history.push(`/ann-boa-info/detail/${this.state.idSet}`);
        },
      });
    }
    if (permission_edit == "1" ) {
      items.push({
        label: "แก้ไข",
        icon: "pi pi-user-edit",
        command: () => {
          this.props.history.push(`/ann-boa-info/update/${this.state.idSet}`);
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

    const ftDownloadFile = () => {
      if (this.state.file_name) {
        return this.state.file_name &&
          <div className="card flex justify-content-center">
            <Button

              label="ดาวน์โหลดไฟล์"
              style={{ height: "2.5rem" }}
              className={" p-inputtext-sm col-12"}
              icon="pi pi-download"
              severity="success"
              onClick={this.downloadFile}
            />
          </div>
      } else {
        return true &&
          <div className="card flex justify-content-center">
            <Button

              label="ดาวน์โหลดไฟล์"
              style={{ height: "2.5rem" }}
              className={" p-inputtext-sm col-12"}
              icon="pi pi-download"
              severity="success"
              onClick={this.downloadFile}
              disabled
            />
          </div>
      }
    }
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
            onClick={(e) => this.props.history.goBack()}
          >
            ประกาศแต่งตั้งคณะกรรมการสถานศึกษาขั้นฐาน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดประกาศแต่งตั้งคณะกรรมการสถานศึกษาขั้นฐาน
          </Typography>
        </Breadcrumbs>
        <Card
          title={"รายละเอียดประกาศแต่งตั้งคณะกรรมการสถานศึกษาขั้นฐาน"}
        >
          <Row>
            <Col md={12}>
              <Row>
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
                        this.setState({ school_table_uuid: e.target.value });
                        this.checkSchoolGroup(e.target.value);
                      }}
                      optionLabel="school_name"
                      optionValue="school_table_uuid"
                      placeholder="เลือกโรงเรียน"
                      //showClear
                      filter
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
                      กลุ่มโรงเรียน <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.school_group_name || ""}
                      onChange={(e) =>
                        this.setState({
                          school_group_table_uuid: e.target.value,
                        })
                      }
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
                      ปีที่ประกาศ <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.announce_year || ""}
                      onChange={(e) =>
                        this.setState({ announce_year: e.target.value })
                      }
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
                      ประเภทไฟล์ที่เก็บ
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.file_type || ""}
                      onChange={(e) =>
                        this.setState({ file_type: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={12}>
              <Row>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ชื่อไฟล์
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      value={this.state.file_name || ""}
                      onChange={(e) =>
                        this.setState({ file_name: e.target.value })
                      }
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
                      ดาวน์โหลดไฟล์
                    </label>
                    {ftDownloadFile()}
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            <Col md={12}>
              <Row>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      รายละเอียด
                    </label>
                    <div className="card flex justify-content-center">
                      <InputTextarea
                        type="text"
                        rows={5}
                        cols={30}
                        value={this.state.description || ""}
                        onChange={(e) =>
                          this.setState({ description: e.target.value })
                        }
                        disabled
                      />
                    </div>
                  </FormGroup>
                </Col>
              </Row>
            </Col>
          </Row>
        </Card>
        <Card title={"ข้อมูลคณะกรรมการสถานศึกษาขั้นพื้นฐาน"} className={"mt-5"}>
          <Row>
            <DataTable
              value={this.state?.ann_boa_info}
              tableStyle={{ minWidth: "50rem" }}
              paginator
              rows={10}
              rowsPerPageOptions={[10, 20, 30, 50]}
              header={header}
              globalFilter={this.state.global_filter}
              size="small"
              className={"text-center"}
            >
              <Column field="runno" header="ลำดับ"></Column>
              <Column field="name" header="ชื่อ - สกุล"></Column>
              <Column field="position" header="ตำแหน่ง"></Column>
              <Column field="role" header="บทบาท"></Column>
              <Column
                field=""
                header="การจัดการ"
                body={(rowData) => (
                  <div>
                    <Menu model={items} popup ref={(el) => (this.menu = el)} id="popup_menu" />
                    <Button
                      label=""
                      icon="pi pi-ellipsis-h"
                      className="p-button-sm p-button-outlined p-button-secondary"
                      style={{ height: "0.5rem", weight: "0.5rem" }}
                      onClick={(event) => {
                        this.menu.toggle(event);
                        this.setState({
                          idSet: rowData.ann_boa_info_table_uuid,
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
          <Button
            type="button"
            severity="secondary"
            className={"m-1"}
            label="ย้อนกลับ"
            onClick={() => this.props.history.push(`/announce-of-bec/`)}
          />
        </div>
      </>
    );
  }
}

export default DetailComponent;
