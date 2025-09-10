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
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import { Col, FormGroup, Input, Row } from "reactstrap";
import {
  TempleModel,
  TambonsModel,
  AmphuresModel,
  TitleModel,
} from "../../models/base";
const temple_model = new TempleModel();
const tambons_model = new TambonsModel();
const amphures_model = new AmphuresModel();
const title_model = new TitleModel();
let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
class InsertComponent extends React.Component {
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
      let temple = await temple_model.getTempleById({
        temple_table_uuid: code,
      });
      let amphures = await amphures_model.getAmphuresByProvinceId({
        province_id: 19,
      });
      let tambons = await tambons_model.getTambonsByIdAmphures({
        amphure_id: temple.data[0].distrist_table_uuid,
      });
      console.log('tambons', tambons)
      let titleData = await title_model.getTitleBy();
      const {
        temple_table_uuid,
        temple_name,
        address_table_uuid,
        sub_district_table_uuid,
        distrist_table_uuid,
        temple_type,
        description,
      } = temple.data[0];
      this.setState({
        eNumTempleType: titleData.eNum.enum_temple_type,
        amphures: amphures.data,
        tambons: tambons.data,
        sub_district_table_uuid: parseInt(sub_district_table_uuid),
        distrist_table_uuid: parseInt(distrist_table_uuid),
        temple: temple.data,
        temple_table_uuid,
        temple_name,
        address_table_uuid,
        temple_type: parseInt(temple_type),
        description,
      });
      this.state.loading = false;
    });

  _onSubmit = (e) => {
    e.preventDefault();
    const TempleObject = {
      temple_table_uuid: this.state.temple_table_uuid,
      temple_name: this.state.temple_name,
      address_table_uuid: this.state.address_table_uuid,
      distrist_table_uuid: this.state.distrist_table_uuid,
      sub_district_table_uuid: this.state.sub_district_table_uuid,
      temple_type: this.state.temple_type,
      description: this.state.description,
      update_by: username,
    };
    Swal.fire({
      title: "คุณแน่ใจหรือไม่ ?",
      text: "ยืนยันแก้ไขรายการนี้",
      icon: "warning",
      showCancelButton: true,
    }).then(
      ({ value }) => {
        value &&
        this.setState({ loading: false }, async () => {
          const res = await temple_model.updateTempleWithDistrict(TempleObject);
          if (res.require) {
            Swal.fire({
              title: "อัพเดทรายการแล้ว !",
              text: "",
              icon: "success",
              showConfirmButton: false,
              timer: 2000,
            }).then((v) => {
              this.props.history.goBack();
              this._fetchData();
            })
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
        })}
    );
  };

  onDistrictChange = (e) => {
    const selectedDistrict = e;
    this.setState({}, async () => {
      let tambons = await tambons_model.getTambonsByIdAmphures({
        amphure_id: selectedDistrict,
      });
      this.setState({
        distrist_table_uuid: selectedDistrict,
        tambons: tambons.data,
      });
    });
  };

  onSubdistrictChange = (e) => {
    const selectedSubdistrict = e;
    this.setState({}, async () => {
      let zip_code_data = await tambons_model.getTambonsById({
        id: selectedSubdistrict,
      });

      this.setState({
        sub_district_table_uuid: selectedSubdistrict,
        zip_code: zip_code_data.data[0].zip_code,
      });
    });
  };

  render() {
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
            to="/temple"
          >
            ข้อมูลวัดในจังหวัด
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลวัดในจังหวัด
          </Typography>
        </Breadcrumbs>
          <Card title={"แก้ไขข้อมูลวัดในจังหวัด"} className="shadow-3">
            <Row>
              <Col md={12}>
                <Row>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ชื่อวัด <span style={{ color: "red" }}>*</span>
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        value={this.state.temple_name || ""}
                        onChange={(e) =>
                          this.setState({ temple_name: e.target.value })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        อำเภอ <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.distrist_table_uuid}
                        options={this.state.amphures}
                        onChange={(e) => {
                          this.onDistrictChange(e.target.value);
                        }}
                        optionLabel="name_th"
                        optionValue="id"
                        placeholder="เลือกอำเภอ"
                        //showClear
                        required
                        filter
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ตำบล <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.sub_district_table_uuid}
                        options={this.state.tambons}
                        onChange={(e) => {
                          this.onSubdistrictChange(e.target.value);
                        }}
                        optionLabel="name_th"
                        optionValue="id"
                        placeholder="เลือกตำบล"
                        //showClear
                        required
                        filter
                      />
                    </FormGroup>
                  </Col>
                  <Col md={3}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ประเภทวัด <span style={{ color: "red" }}>*</span>
                      </label>
                      <Dropdown
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        value={this.state.temple_type}
                        options={this.state.eNumTempleType}
                        onChange={(e) => {
                          this.setState({ temple_type: e.target.value });
                        }}
                        optionLabel="name"
                        optionValue="id"
                        //showClear
                        placeholder="เลือกประเภท"
                        required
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
                        />
                      </div>
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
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
              type="submit"
              severity="success"
              className={"m-1"}
              label="บันทึก"
              onClick={this._onSubmit}
            />
            <Link to="/temple">
              <Button
                type=""
                severity="danger"
                className={"m-1"}
                label="ยกเลิก"
              />
            </Link>
          </div>
      </>
    );
  }
}

export default InsertComponent;
