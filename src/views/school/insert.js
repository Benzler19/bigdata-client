import React from "react";
import Resizer from "react-image-file-resizer";
import { Link } from "react-router-dom";
import { Map, GoogleApiWrapper, Marker } from "google-maps-react";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  InputTextarea,
  Image,
} from "primereact";
import {
  SchoolModel,
  ProvincesModel,
  AmphuresModel,
  TambonsModel,
  SchoolGroupModel,
} from "../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import imgNull from "../../assets/image/img_null.jpeg";

let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
const school_model = new SchoolModel();
const provinces_model = new ProvincesModel();
const amphures_model = new AmphuresModel();
const tambons_model = new TambonsModel();
const school_group_model = new SchoolGroupModel();
const mapStyles = {
  width: "100%",
  height: "auto",
};
class InsertComponent extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      simgNull: imgNull,
      imgNull: imgNull,
      base64StringFirst: "",
      base64StringSecond: "",
      base64StringTirst: "",
      base64StringFourt: "",
      img_arr_logo: [],
      img_arr: [],
      email: "",
      website: "",
      facebook: "",
      line_oa: "",
      fax_number: "",
      inputFields: [],
      nextId: 0,
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let provinces = await provinces_model.getProvincesBy();
      let schoolGroupData = await school_group_model.getSchoolGroupBy();
      this.setState({
        provinces: provinces.data,
        schoolGroupData: schoolGroupData.data,
      });
    });

  onProvinceChange = (e) => {
    const selectedProvince = e;
    this.setState({}, async () => {
      let amphures = await amphures_model.getAmphuresByProvinceId({
        province_id: selectedProvince,
      });
      this.setState({
        province_table_uuid: selectedProvince,
        amphures: amphures.data,
        selectedProvince,
      });
    });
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

  _onSubmit = (e) => {
    e.preventDefault();
    const schoolObject = {
      attachments: [
        {
          ref_id: "",
          create_by: username,
          base64: this.state.base64StringFirst,
        },
      ],
      ref_id: "",
      inputFields: this.state.inputFields,
      school_group_table_uuid: this.state.school_group_table_uuid,
      school_name: this.state.school_name,
      area: this.state.area,
      phone_number: this.state.phone_number,
      fax_number: this.state.fax_number,
      email: this.state.email,
      website: this.state.website,
      facebook: this.state.facebook,
      line_oa: this.state.line_oa,
      director: this.state.director,
      latitude: this.state.latitude,
      longitude: this.state.longitude,
      province_table_uuid: this.state.province_table_uuid,
      distrist_table_uuid: this.state.distrist_table_uuid,
      sub_district_table_uuid: this.state.sub_district_table_uuid,
      address_description: this.state.address_description,
      create_by: username,
      school_code: this.state.school_code
    };
    if (
      this.state.inputFields[0] === "" ||
      this.state.inputFields[0] === undefined
    ) {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "กรุณาเพิ่มรองอำนวยการ !",
        icon: "error",
      });
    } else if (
      this.state.base64StringFirst === "" ||
      this.state.base64StringFirst === undefined
    ) {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "กรุณาเพิ่มรูปโลโก้​โรงเรียน !",
        icon: "error",
      });
    } else {
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันเพิ่มรายการนี้",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await school_model.insertSchoolAddress(schoolObject);
            if (res.require) {
              Swal.fire({
                title: "เพิ่มรายการแล้ว !",
                text: "",
                icon: "success",
                showConfirmButton: false,
                timer: 2000,
              }).then((v) => {
                this.props.history.goBack();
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
    }
  };

  componentDidUpdate(prevProps, prevState) {
    if (prevState.img_arr !== this.state.img_arr) {
    }
    if (prevState.img_arr_logo !== this.state.img_arr_logo) {
    }
  }
  resizeFile = (event) =>
    new Promise((resolve) => {
      const file = event.target.files[0];
      Resizer.imageFileResizer(
        file,
        300,
        300,
        "JPEG",
        100,
        0,
        (uri) => {
          this.setState({
            base64StringFirst: uri,
          });
          resolve(uri);
        },
        "base64"
      );
    });

  handleFileInputChangeSecond = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      const base64 = reader.result.split(",")[1];
      const newBase64StringSecond = "data:image/png;base64," + base64;

      this.setState((prevState) => ({
        base64StringSecond: newBase64StringSecond,
        img_arr: [...prevState.img_arr, newBase64StringSecond],
      }));
    };
  };

  handleFileInputChangeThirst = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      const base64 = reader.result.split(",")[1];
      const newBase64StringTirst = "data:image/png;base64," + base64;

      this.setState((prevState) => ({
        base64StringTirst: newBase64StringTirst,
        img_arr: [...prevState.img_arr, newBase64StringTirst],
      }));
    };
  };

  handleFileInputChangeFourt = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = () => {
      const base64 = reader.result.split(",")[1];
      const newBase64StringFourt = "data:image/png;base64," + base64;

      this.setState((prevState) => ({
        base64StringFourt: newBase64StringFourt,
        img_arr: [...prevState.img_arr, newBase64StringFourt],
      }));
    };
  };
  handleInputChange = (id, newValue) => {
    const updatedFields = this.state.inputFields.map((field) =>
      field.id === id ? { ...field, sub_director_name: newValue } : field
    );
    this.setState({ inputFields: updatedFields });
  };

  handleAddField = () => {
    const { inputFields, nextId } = this.state;
    this.setState({
      inputFields: [...inputFields, { id: nextId, sub_director_name: "" }],
      nextId: nextId + 1,
    });
  };

  handleDeleteField = (index) => {
    const { inputFields } = this.state;
    const newArrayData = [...inputFields];
    newArrayData.splice(index, 1);
    this.setState((prevState) => ({
      inputFields: newArrayData,
      nextId: prevState.nextId - 1,
    }));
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
          <Link
            style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }}
            to="/school"
          >
            ข้อมูลโรงเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            เพิ่มข้อมูลโรงเรียน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card>
            <Row>
              <Col md={6}>
                <Row>
                  <Col md={12}>
                    <p className="text-sm font-bold">
                      กรุณาอัปโหลดรูปภาพโรงเรียน{" "}
                      <span style={{ color: "red" }}>*</span>
                    </p>
                    <div
                      style={{
                        padding: "2rem",
                        display: "flex",
                        justifyContent: "center",
                        margin: "auto",
                      }}
                    >
                      <Image
                        className="p-3"
                        src={this.state.base64StringFirst || imgNull}
                        alt="Image"
                        width="150rem"
                        height="150rem"
                      />
                    </div>
                    <input type="file" onChange={this.resizeFile} />
                  </Col>
                  <Col md={4}>
                    <FormGroup className="mt-3">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ชื่อสถานศึกษา <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="mt-3">
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.school_name || ""}
                        onChange={(e) =>
                          this.setState({
                            school_name: e.target.value,
                          })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="mt-3">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        รหัสโรงเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="mt-3">
                      <InputText
                        type="number"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.school_code}
                        onChange={(e) =>
                          this.setState({
                            school_code: parseInt(e.target.value),
                          })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="mt-3">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        เลขประจำโรงเรียน
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="mt-3">
                      <InputText
                        type="number"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        // value={this.state.school_id}
                        disabled
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="mt-3">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        สำนักเขตพื้นที่การศึกษา 
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="mt-3">
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.area || ""}
                        onChange={(e) =>
                          this.setState({
                            area: e.target.value,
                          })
                        }
                        
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        กลุ่มโรงเรียน <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="">
                      <Dropdown
                        value={this.state.school_group_table_uuid}
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        options={this.state.schoolGroupData}
                        onChange={(e) =>
                          this.setState({
                            school_group_table_uuid: e.target.value,
                          })
                        }
                        optionLabel="school_group_name"
                        optionValue="school_group_table_uuid"
                        placeholder="กลุ่มโรงเรียน"
                        //showClear
                        required
                        filter
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        จังหวัด <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="">
                      <Dropdown
                        value={this.state.province_table_uuid}
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12 p-0"}
                        options={this.state.provinces}
                        onChange={(e) => {
                          this.onProvinceChange(e.target.value);
                        }}
                        optionLabel="name_th"
                        optionValue="id"
                        placeholder="เลือกจังหวัด"
                        //showClear
                        required
                        filter
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        อำเภอ <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="">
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
                  <Col md={4}>
                    <FormGroup className="">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ตำบล <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="">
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
                  <Col md={4}>
                    <FormGroup className="">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        รหัสไปรษณีย์
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="">
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.zip_code || ""}
                        onChange={(e) =>
                          this.setState({ zip_code: e.target.value })
                        }
                        disabled
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        รายละเอียดที่อยู่
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="">
                      <InputTextarea
                        className="w-full"
                        id="mytextarea"
                        rows={3}
                        cols={60}
                        value={this.state.address_description || ""}
                        onChange={(e) =>
                          this.setState({
                            address_description: e.target.value,
                          })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        เบอร์โทรศัพท์
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="">
                      <InputText
                        keyfilter="int"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.phone_number || ""}
                        onChange={(e) =>
                          this.setState({ phone_number: e.target.value })
                        }
                        maxLength={10}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        อีเมล
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="">
                      <InputText
                        type="email"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.email || ""}
                        onChange={(e) =>
                          this.setState({ email: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        เว็บไซต์
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="">
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.website || ""}
                        onChange={(e) =>
                          this.setState({ website: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        Facebook
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="">
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.facebook || ""}
                        onChange={(e) =>
                          this.setState({ facebook: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        Line OA
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="">
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.line_oa || ""}
                        onChange={(e) =>
                          this.setState({ line_oa: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                </Row>
              </Col>
              <Col md={6}>
                <Row>
                  <Col md={12}>
                    <div
                      className="card mt-3 shadow-6"
                      style={{
                        margin: "auto",
                        height: "400px",
                        border: "solid 10px white",
                      }}
                    >
                      <Map
                        google={this.props.google}
                        zoom={14}
                        center={{
                          lat: parseFloat(this.state.latitude),
                          lng: parseFloat(this.state.longitude),
                        }}
                        style={mapStyles}
                        initialCenter={{
                          lat: parseFloat(this.state.latitude),
                          lng: parseFloat(this.state.longitude),
                        }}
                      >
                        <Marker
                          position={{
                            lat: parseFloat(this.state.latitude),
                            lng: parseFloat(this.state.longitude),
                          }}
                        />
                      </Map>
                    </div>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="mt-5">
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ผู้อำนวยการ <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={8}>
                    <FormGroup className="mt-5">
                      <InputText
                        type="text"
                        style={{ height: "2.5rem", alignMent: "" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.director || ""}
                        onChange={(e) =>
                          this.setState({ director: e.target.value })
                        }
                        required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={12} style={{ marginTop: "-1rem" }}>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mt-2"
                    >
                      รองผู้อำนวยการ <span style={{ color: "red" }}></span>
                    </label>
                    <FormGroup className="">
                      {this.state.inputFields.map((field, index) => (
                        <div key={field.id}>
                          <Row>
                            <Col md={9}>
                              <InputText
                                type="text"
                                style={{
                                  height: "2.5rem",
                                  alignMent: "",
                                  marginTop: ".5rem",
                                }}
                                className={"p-inputtext-sm col-12"}
                                inputid="locale-user"
                                value={field.sub_director_name || ""}
                                onChange={(e) =>
                                  this.handleInputChange(
                                    field.id,
                                    e.target.value
                                  )
                                }
                              />
                            </Col>
                            <Col md={3}>
                              <Button
                                icon="pi pi-times"
                                severity="danger"
                                style={{
                                  marginTop: ".5rem",
                                  height: "2.5rem",
                                }}
                                className="w-full"
                                onClick={() => this.handleDeleteField(index)}
                                raised
                              />
                            </Col>
                          </Row>
                        </div>
                      ))}
                    </FormGroup>
                  </Col>
                  <Col md={12}>
                    <input
                      type="button"
                      value="เพิ่มรองอำนวยการ"
                      severity="success"
                      style={{ height: "2.5rem", marginBottom: "" }}
                      onClick={this.handleAddField}
                      raised
                    />
                  </Col>
                  <Col md={6} style={{ marginTop: ".5rem" }}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ละติจูด
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.latitude || ""}
                        onChange={(e) =>
                          this.setState({ latitude: e.target.value })
                        }
                      />
                    </FormGroup>
                  </Col>
                  <Col md={6} style={{ marginTop: ".5rem" }}>
                    <FormGroup>
                      <label
                        htmlFor="locale-user"
                        className="font-bold block mb-2"
                      >
                        ลองจิจูด
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.longitude || ""}
                        onChange={(e) =>
                          this.setState({ longitude: e.target.value })
                        }
                      />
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
            />
            <Link to="/school">
              <Button
                type=""
                severity="danger"
                className={"m-1"}
                label="ยกเลิก"
              />
            </Link>
          </div>
        </form>
      </>
    );
  }
}
export default GoogleApiWrapper({
  apiKey: "AIzaSyA8_Zs4UJy-HUw8Lc17gxMOxrhNF7pEqCI",
})(InsertComponent);
