import React from "react";
import Resizer from "react-image-file-resizer";
import { Link } from "react-router-dom";
import { Map, GoogleApiWrapper, Marker } from "google-maps-react";
import Swal from "sweetalert2";
import { Card, Dropdown, Button, InputText, InputTextarea, Image } from "primereact";
import { SchoolModel, ProvincesModel, AmphuresModel, TambonsModel, SchoolGroupModel, SubDirectorModel, DirectorModel } from "../../models/base";
import { AttachmentModel } from "../../models/attachment";
import { Col, FormGroup, Row } from "reactstrap";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import imgNull from "../../assets/image/img_null.jpeg";
import DirectorModal from "./components/director-modal";
import DirectorHistory from "./components/director-history";
import SubDirectorModal from "./components/sub_director";

const school_model = new SchoolModel();
const provinces_model = new ProvincesModel();
const amphures_model = new AmphuresModel();
const tambons_model = new TambonsModel();
const school_group_model = new SchoolGroupModel();
const attachment_model = new AttachmentModel();
const sub_director_model = new SubDirectorModel();
const director_model = new DirectorModel();

let user_local = localStorage.getItem("session-user");
const { username } = JSON.parse(user_local);
const mapStyles = {
  width: "100%",
  height: "auto",
};
class UpdateComponent extends React.Component {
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
      base64StringFirst: imgNull,
      base64StringSecond: "",
      base64StringTirst: "",
      base64StringFourt: "",
      img_arr_logo: [],
      img_arr: [],
      inputFields: [],
      nextId: 0,
      director_modal: false,
      sub_modal: false,
      director_history: false,
      directorHistory: [],
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;

      let schoolData = await school_model.getSchoolById({
        school_table_uuid: code,
      });
      let schoolGroupData = await school_group_model.getSchoolGroupBy();
      let attachmentData = await attachment_model.getAttachmentById({
        ref_id: code,
      });
      let provinces = await provinces_model.getProvincesBy();
      let amphures = await amphures_model.getAmphuresByProvinceId({
        province_id: schoolData.data[0].province_table_uuid,
      });
      let tambons = await tambons_model.getTambonsByIdAmphures({
        amphure_id: schoolData.data[0].distrist_table_uuid,
      });
      let directorData = await director_model.getDirectorByAcademicYear({ school_table_uuid: code });
      let directorHistory = await director_model.getDirectorBy({ school_table_uuid: code });
      let subDirectorHistory = await sub_director_model.getSubDirectorByAcademicYear({ school_table_uuid: code })
      subDirectorHistory.data.map((item, index) => {
        const { inputFields, nextId } = this.state;
        inputFields.push({
          id: index + 1,
          sub_director_name: item.sub_director_name,
          sub_director_table_uuid: item.sub_director_table_uuid,
          start_date: item.start_date,
          end_date: item.end_date,
          academic_year_table_uuid: item.academic_year_table_uuid,
          academic_year: item.academic_year,
        });
      });
      const {
        address_description,
        address_table_uuid,
        amphures_name,
        director,
        distrist_table_uuid,
        email,
        fax_number,
        phone_number,
        facebook,
        line_oa,
        province_table_uuid,
        provinces_name,
        school_group_name,
        school_group_table_uuid,
        school_name,
        area,
        school_table_uuid,
        sub_district_table_uuid,
        tambons_name,
        website,
        zip_code,
        latitude,
        longitude,
        school_code,
        school_id,
      } = schoolData.data[0];
      const { director_name = "", start_date = "", end_date = "" } = directorData.data?.[directorData.data.length - 1] || {};
      this.setState({
        attachment_table_uuid: attachmentData.data[0].attachment_table_uuid,
        base64StringFirst: attachmentData.data[0]?.base64,
        schoolGroupData: schoolGroupData.data,
        amphures: amphures.data,
        tambons: tambons.data,
        provinces: provinces.data,
        schoolData: schoolData.data,
        address_description,
        address_table_uuid,
        amphures_name,
        director,
        email,
        fax_number: parseInt(fax_number),
        phone_number,
        facebook,
        line_oa,
        province_table_uuid: parseInt(province_table_uuid),
        distrist_table_uuid: parseInt(distrist_table_uuid),
        sub_district_table_uuid: parseInt(sub_district_table_uuid),
        provinces_name,
        school_group_name,
        school_group_table_uuid: school_group_table_uuid,
        school_name,
        area,
        school_table_uuid,
        tambons_name,
        website,
        zip_code,
        latitude,
        longitude,
        school_code,
        school_id,
        director_name,
        start_date,
        end_date,
        directorHistory: directorHistory.data,
      });
      this.state.loading = false;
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

  _onSubmit = (e) => {
    e.preventDefault();
    const schoolObject = {
      inputFields: this.state.inputFields,
      attachment_table_uuid: this.state.attachment_table_uuid,
      ref_id: this.state.school_table_uuid,
      address_table_uuid: this.state.address_table_uuid,
      school_table_uuid: this.state.school_table_uuid,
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
      province_table_uuid: this.state.province_table_uuid,
      distrist_table_uuid: this.state.distrist_table_uuid,
      sub_district_table_uuid: this.state.sub_district_table_uuid,
      address_description: this.state.address_description,
      latitude: this.state.latitude,
      longitude: this.state.longitude,
      base64: this.state.base64StringFirst,
      school_code: this.state.school_code,
      update_by: username,
    };
    // if (this.state.inputFields[0] === "" || this.state.inputFields[0] === undefined) {
    //   Swal.fire({
    //     title: "เกิดข้อผิดพลาด !",
    //     text: "กรุณาเพิ่มรองอำนวยการ !",
    //     icon: "error",
    //   });
    // } else 
      if (this.state.base64StringFirst === "" || this.state.base64StringFirst === undefined) {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "กรุณาเพิ่มรูปโลโก้​โรงเรียน !",
        icon: "error",
      });
    } else {
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันรายละเอียดรายการนี้",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await school_model.updateSchoolAddressById(schoolObject);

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

  // handleFileInputChangeFirst = (event) => {
  //   const file = event.target.files[0];
  //   if (!file) return;

  //   const reader = new FileReader();

  //   // Read the file as a data URL, triggering the onloadend event.
  //   reader.readAsDataURL(file);

  //   reader.onloadend = () => {
  //     // The result will be the base64 representation of the file's content.
  //     const base64 = reader.result.split(",")[1];

  //     this.setState({
  //       base64StringFirst: "data:image/png;base64," + base64,
  //     });
  //   };
  // };
  handleFileInputChangeSecond = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    // Read the file as a data URL, triggering the onloadend event.
    reader.readAsDataURL(file);

    reader.onloadend = () => {
      // The result will be the base64 representation of the file's content.
      const base64 = reader.result.split(",")[1];

      this.setState({
        base64StringSecond: "data:image/png;base64," + base64,
      });
    };
  };
  handleFileInputChangeThirst = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    // Read the file as a data URL, triggering the onloadend event.
    reader.readAsDataURL(file);

    reader.onloadend = () => {
      // The result will be the base64 representation of the file's content.
      const base64 = reader.result.split(",")[1];

      this.setState({
        base64StringTirst: "data:image/png;base64," + base64,
      });
    };
  };
  handleFileInputChangeFourt = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();

    // Read the file as a data URL, triggering the onloadend event.
    reader.readAsDataURL(file);

    reader.onloadend = () => {
      // The result will be the base64 representation of the file's content.
      const base64 = reader.result.split(",")[1];

      this.setState({
        base64StringFourt: "data:image/png;base64," + base64,
      });
    };
  };

  handleInputChange = (id, newValue) => {
    const updatedFields = this.state.inputFields.map((field) => (field.id === id ? { ...field, sub_director_name: newValue } : field));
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
        {/* <Loading show={this.state.loading} /> */}
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/school">
            ข้อมูลโรงเรียน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลสถานศึกษา
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card>
            <Row>
              <Col md={6}>
                <Row>
                  <Col md={12}>
                    <p className="text-sm font-bold">
                      กรุณาอัปโหลดรูปภาพโรงเรียน <span style={{ color: "red" }}>*</span>
                    </p>
                    <div
                      style={{
                        padding: "2rem",
                        display: "flex",
                        justifyContent: "center",
                        margin: "auto",
                      }}
                    >
                      <Image className="p-3" src={this.state.base64StringFirst || imgNull} alt="Image" width="150rem" height="150rem" />
                    </div>
                    <input type="file" onChange={this.resizeFile} />
                  </Col>
                  <Col md={4}>
                    <FormGroup className="mt-3">
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                        value={this.state.school_id}
                        readOnly
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="mt-3">
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                        onChange={(e) => this.setState({ zip_code: e.target.value })}
                        disabled
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="">
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                        onChange={(e) => this.setState({ phone_number: e.target.value })}
                        maxLength={10}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="">
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                        onChange={(e) => this.setState({ email: e.target.value })}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="">
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                        onChange={(e) => this.setState({ website: e.target.value })}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="">
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                        onChange={(e) => this.setState({ facebook: e.target.value })}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={4}>
                    <FormGroup className="">
                      <label htmlFor="locale-user" className="font-bold block mb-2">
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
                        onChange={(e) => this.setState({ line_oa: e.target.value })}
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
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ผู้อำนวยการ <span style={{ color: "red" }}>*</span>
                      </label>
                    </FormGroup>
                  </Col>
                  <Col md={6}>
                    <FormGroup className="mt-5">
                      <InputText
                        type="text"
                        style={{ height: "2.5rem", alignMent: "" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.director_name || ""}
                        onChange={(e) => this.setState({ director: e.target.value })}
                        disabled
                        // required
                      />
                    </FormGroup>
                  </Col>
                  <Col md={2}>
                    <FormGroup className="mt-5">
                      <Button
                        type="button"
                        icon="pi pi-plus"
                        severity="help"
                        style={{
                          height: "2.5rem",
                        }}
                        size="small"
                        onClick={() => this.setState({ director_modal: true })}
                        raised
                      />
                    </FormGroup>
                  </Col>
                  <Col md={12} style={{ marginTop: "-1rem" }}>
                    <label htmlFor="locale-user" className="font-bold block mt-2">
                      รองผู้อำนวยการ <span style={{ color: "red" }}></span>
                    </label>
                    <FormGroup className="">
                      {this.state.inputFields.map((field, index) => (
                        <div key={field.id}>
                          <Row>
                            <Col md={12}>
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
                                onChange={(e) => this.handleInputChange(field.id, e.target.value)}
                                disabled
                                // required
                              />
                            </Col>
                            {/* <Col md={3}>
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
                            </Col> */}
                          </Row>
                        </div>
                      ))}
                    </FormGroup>
                  </Col>
                  <Col md={12}>
                    {/* <input
                      type="button"
                      value="เพิ่มรองอำนวยการ"
                      severity="success"
                      style={{ height: "2.5rem", marginBottom: "" }}
                      onClick={this.handleAddField}
                      raised
                    /> */}
                        <Button
                        type="button"
                        icon="pi pi-plus"
                        label="เพิ่มรองผู้อำนวยการ"
                        severity="help"
                        style={{
                          height: "2.5rem",
                        }}
                        size="small"
                        onClick={() => this.setState({ sub_modal: true })}
                        raised
                      />
                  </Col>
                  <Col md={6} style={{ marginTop: ".5rem" }}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ละติจูด
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.latitude || ""}
                        onChange={(e) => this.setState({ latitude: e.target.value })}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={6} style={{ marginTop: ".5rem" }}>
                    <FormGroup>
                      <label htmlFor="locale-user" className="font-bold block mb-2">
                        ลองจิจูด
                      </label>
                      <InputText
                        type="text"
                        style={{ height: "2.5rem" }}
                        className={"p-inputtext-sm col-12"}
                        inputid="locale-user"
                        value={this.state.longitude || ""}
                        onChange={(e) => this.setState({ longitude: e.target.value })}
                      />
                    </FormGroup>
                  </Col>
                  <Col md={6} style={{ marginTop: ".5rem" }}>
                    <FormGroup>
                      <Button
                        type="button"
                        // icon="pi pi-plus"
                        label="ทำเนียบผู้บริหารโรงเรียน"
                        severity="info"
                        style={{
                          height: "2.5rem",
                        }}
                        size="small"
                        onClick={() => this.setState({ director_history: true })}
                        raised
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
            <Button type="submit" severity="success" className={"m-1"} label="บันทึก" />
            <Link to="/school">
              <Button type="" severity="danger" className={"m-1"} label="ยกเลิก" />
            </Link>
          </div>
        </form>
        <DirectorModal
          school_id={this.state.school_table_uuid}
          show={this.state.director_modal}
          onClose={() => this.setState({ director_modal: false })}
          old_director={this.state.director}
        />
        <DirectorHistory
          data={this.state.directorHistory}
          school_name={this.state.school_name}
          show={this.state.director_history}
          onClose={() => this.setState({ director_history: false })}
        />
        <SubDirectorModal
          school_id={this.state.school_table_uuid}
          // data={this.state.inputFields}
          show={this.state.sub_modal}
          onClose={() => this.setState({ sub_modal: false })}
        />
      </>
    );
  }
}
export default GoogleApiWrapper({
  apiKey: "AIzaSyA8_Zs4UJy-HUw8Lc17gxMOxrhNF7pEqCI",
})(UpdateComponent);
