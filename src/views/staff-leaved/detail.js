import React from "react";
import { Link, NavLink } from "react-router-dom";
import Resizer from "react-image-file-resizer";
import Swal from "sweetalert2";
import {
  Card,
  Dropdown,
  Button,
  InputText,
  Image,
  InputTextarea,
  RadioButton,
  TabView,
  TabPanel,
} from "primereact";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import { AttachmentModel } from "../../models/attachment";
import Typography from "@mui/material/Typography";
import NavigateNextIcon from "@mui/icons-material/NavigateNext";
import { Loading } from "../../component/customComponent";
import dateFormat from "../../utils/date-format";
import DatePicker from "react-multi-date-picker";
import thai from "../../utils/date-thai-calendar/thai";
import thai_th from "../../utils/date-thai-calendar/thai_th";
import {
  StaffModel,
  TitleModel,
  PositionModel,
  EducationModel,
  SchoolModel,
  ProvincesModel,
  AmphuresModel,
  TambonsModel,
  LearningSubGroupModel,
  RegaliaModel,
  ParentModel,
} from "../../models/base";
import { Col, FormGroup, Input, Row } from "reactstrap";
import imgNull from "../../assets/image/img_null.jpeg";

const staff_model = new StaffModel();
const title_model = new TitleModel();
const position_model = new PositionModel();
const education_model = new EducationModel();
const school_model = new SchoolModel();
const provinces_model = new ProvincesModel();
const amphures_model = new AmphuresModel();
const tambons_model = new TambonsModel();
const attachment_model = new AttachmentModel();
const learningSubGroup_model = new LearningSubGroupModel();
const regalia_model = new RegaliaModel();
const parent_model = new ParentModel();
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
      imgNull: imgNull,
      base64StringFirst: imgNull,
      inputFields: [],
      nextId: 0,
      parent: [],
      age_birthday_parent: "",
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;

      let staff = await staff_model.getStaffById({
        staff_table_uuid: code,
      });
      let regaliaData = await regalia_model.getRegaliaBy({
        staff_table_uuid: code,
      });
      let titleData = await title_model.getTitleBy();
      let positionData = await position_model.getPositionBy();
      let educationData = await education_model.getEducationBy();
      let schoolData = await school_model.getSchoolBy();
      let provinces = await provinces_model.getProvincesBy();
      let amphures = await amphures_model.getAmphuresByProvinceId({
        province_id: staff.data[0].province_table_uuid,
      });
      let tambons = await tambons_model.getTambonsByIdAmphures({
        amphure_id: staff.data[0].distrist_table_uuid,
      });
      let attachmentData = await attachment_model.getAttachmentById({
        ref_id: code,
      });
      let learningSubGroup =
        await learningSubGroup_model.getLearningSubGroupBy();
      regaliaData.data.map((item, index) => {
        const { inputFields, nextId } = this.state;
        inputFields.push({
          id: index + 1,
          regalia_name: item.regalia_name,
          regalia_table_uuid: item.regalia_table_uuid,
        });
      });
      let {
        distrist_table_uuid,
        province_table_uuid,
        sub_district_table_uuid,
        staff_table_uuid,
        title_table_uuid,
        first_name,
        last_name,
        staff_status,
        id_card,
        learning_sub_group_table_uuid,
        school_table_uuid,
        phone_number,
        email,
        education_table_uuid,
        position_table_uuid,
        birthday,
        start_day,
        start_date_here,
        staff_contract,
        create_date,
        create_by,
        update_date,
        update_by,
        user_id,
        nationality,
        ethnicity,
        religion,
        age_personel,
        age_work,
        contract_date,
        position_first,
        position_second,
        branch,
        major,
        minor,
        academic_standing,
        regalia,
        stutas_work,
        bank,
        account,
        address,
        ingredient,
        first_name_eng,
        last_name_eng,
        parent_table_uuid,
        parent,
        bank_name,

        parent_code,
        parent_title_table_uuid,
        first_name_parent,
        last_name_parent,
        parent_type,
        birthday_parent,
        age,
        phone_number_parent,
        email_parent,
        line_id,
        job,
        income,
        religion_parent,
        address_table_uuid,
        entitled_tuition_fee,
        treatment_entitled_fee,
      } = staff.data[0];

      if (start_day != "" && start_day != null) {
        this.formatDateStartPersonel(start_day);
        this.setState({
          disabled_personel: false,
          disabled_employee: true,
        });
      } else if (
        contract_date != "" ||
        start_date_here != "" ||
        staff_contract != ""
      ) {
        this.setState({
          disabled_employee: false,
          disabled_personel: true,
        });
      }
      this.formatDateBirthday(birthday);
      this.formatDateBirthdayParent(birthday_parent);

      let header = ["ข้อมูลบิดา", "ข้อมูลมารดา", "ผู้ปกครอง"];
      parent = parent?.data.map((item, index) => {
        return {
          ...item,
          header: header[index],
        };
      });

      this.setState({
        enumBank: titleData.eNum.enum_bank,
        enumNationality: titleData.eNum.enum_nationality,
        enumRegalia: titleData.eNum.enum_regalia,
        parentType: titleData.eNum.parentType,
        zip_code: tambons.data[0].zip_code,
        attachment_table_uuid: attachmentData.data[0].attachment_table_uuid,
        base64StringFirst: attachmentData.data[0]?.base64,
        staffStatus: titleData.eNum.enum_staff_status,
        titleData: titleData.data,
        positionData: positionData.data,
        educationData: educationData.data,
        schoolData: schoolData.data,
        staff_table_uuid,
        staff: staff.data,
        title_table_uuid,
        first_name,
        last_name,
        staff_status: parseInt(staff_status),
        id_card,
        learning_sub_group_table_uuid,
        school_table_uuid,
        phone_number,
        email,
        education_table_uuid,
        position_table_uuid,
        birthday: dateFormat.toFormat(birthday, "YYYY-MM-DD"),
        start_day: dateFormat.toFormat(start_day, "YYYY-MM-DD"),
        start_date_here: dateFormat.toFormat(start_date_here, "YYYY-MM-DD"),
        staff_contract: dateFormat.toFormat(staff_contract, "YYYY-MM-DD"),
        create_date: dateFormat.showDateTimeTH(create_date),
        create_by,
        update_date: dateFormat.showDateTimeTH(update_date),
        update_by,
        user_id,
        provinces: provinces.data,
        amphures: amphures.data,
        tambons: tambons.data,
        province_table_uuid: parseInt(province_table_uuid),
        distrist_table_uuid: parseInt(distrist_table_uuid),
        sub_district_table_uuid: parseInt(sub_district_table_uuid),
        nationality: nationality,
        ethnicity,
        religion,
        age_personel,
        age_work,
        contract_date: dateFormat.toFormat(contract_date, "YYYY-MM-DD"),
        position_first,
        position_second,
        branch,
        major,
        minor,
        academic_standing,
        regalia,
        stutas_work,
        bank,
        account,
        address,
        ingredient,
        first_name_eng,
        last_name_eng,
        learningSubGroup: learningSubGroup.data,
        parent_table_uuid,
        parent,
        bank_name,

        parent_code,
        parent_title_table_uuid,
        first_name_parent,
        last_name_parent,
        parent_type,
        birthday_parent: dateFormat.toFormat(birthday_parent, "YYYY-MM-DD"),
        age,
        phone_number_parent,
        email_parent,
        line_id,
        job,
        income,
        religion_parent,
        address_table_uuid,
        entitled_tuition_fee,
        treatment_entitled_fee,
        parent_table_uuid,
        loading: false,
      });

    });

  onCheckParent = async (e, idx) => {
    let { parent } = this.state;
    let parent_check = [{ data: [] }];
    if (idx == 2) {
      parent_check = await parent_model.getParentCheckId({
        first_name: parent[2]["first_name"],
        last_name: parent[2]["last_name"],
        phone_number: parent[2]["tel"],
      });
      let { parent_table_uuid } = parent_check.data[0]
        ? parent_check.data[0]
        : "";
      this.setState({
        parent_table_uuid,
      });
    }
  };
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
  _handleParent = (name, e, idx) => {
    let { parent } = this.state;
    parent[idx][name] = e.target.value;
    this.setState({ parent });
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

  formatDateBirthday = (rowData) => {
    var today = new Date();
    let pickdt = new Date(rowData);
    var timeDiff = Math.abs(today.getTime() - pickdt.getTime());
    var days = Math.floor(timeDiff / (1000 * 3600 * 24));
    var months = Math.floor(days / 30.44);
    var years = Math.floor(months / 12);
    months = months % 12;
    days = Math.floor(days % 30.44);
    return years;
  };

  _checkSubmit() {
    if (
      this.state.base64StringFirst === "" ||
      this.state.base64StringFirst === undefined
    ) {
      Swal.fire({
        title: "กรุณาเพิ่มรูปภาพโรงเรียน",
        icon: "warning",
      });
      return false;
    }

    if (
      this.state.school_table_uuid === "" ||
      this.state.school_table_uuid === undefined
    ) {
      Swal.fire({
        title: "กรุณาระบุโรงเรียน !!!",
        icon: "warning",
      });
      return false;
    }
    if (this.state.id_card === "" || this.state.id_card === undefined) {
      Swal.fire({
        title: "กรุณาระบุเลขที่บัตรประชาชน !!!",
        icon: "warning",
      });
      return false;
    }
    if (
      this.state.title_table_uuid === "" ||
      this.state.title_table_uuid === undefined
    ) {
      Swal.fire({
        title: "กรุณาระบุคำนำหน้าชื่อ !!!",
        icon: "warning",
      });
      return false;
    }
    if (this.state.first_name === "" || this.state.first_name === undefined) {
      Swal.fire({
        title: "กรุณาระบุชื่อไทย !!!",
        icon: "warning",
      });
      return false;
    }
    if (
      this.state.first_name_eng === "" ||
      this.state.first_name_eng === undefined
    ) {
      Swal.fire({
        title: "กรุณาระบุชื่ออังกฤษ !!!",
        icon: "warning",
      });
      return false;
    }
    if (
      this.state.last_name_eng === "" ||
      this.state.last_name_eng === undefined
    ) {
      Swal.fire({
        title: "กรุณาระบุนามสกุลอังกฤษ !!!",
        icon: "warning",
      });
      return false;
    }
    if (
      this.state.province_table_uuid === "" ||
      this.state.province_table_uuid === undefined
    ) {
      Swal.fire({
        title: "กรุณาระบุจังหวัด !!!",
        icon: "warning",
      });
      return false;
    }
    if (
      this.state.distrist_table_uuid === "" ||
      this.state.distrist_table_uuid === undefined
    ) {
      Swal.fire({
        title: "กรุณาระบุอำเภอ !!!",
        icon: "warning",
      });
      return false;
    }
    if (
      this.state.sub_district_table_uuid === "" ||
      this.state.sub_district_table_uuid === undefined
    ) {
      Swal.fire({
        title: "กรุณาระบุตำบล !!!",
        icon: "warning",
      });
      return false;
    }
    if (this.state.ethnicity === "" || this.state.ethnicity === undefined) {
      Swal.fire({
        title: "กรุณาระบุเชื่อชาติ !!!",
        icon: "warning",
      });
      return false;
    }
    if (this.state.nationality === "" || this.state.nationality === undefined) {
      Swal.fire({
        title: "กรุณาระบุสัญชาติ !!!",
        icon: "warning",
      });
      return false;
    }
    if (this.state.birthday === "" || this.state.birthday === undefined) {
      Swal.fire({
        title: "กรุณาระบุวันเดือนปีเกิด !!!",
        icon: "warning",
      });
      return false;
    }
    if (this.state.ingredient === "" || this.state.ingredient === undefined) {
      Swal.fire({
        title: "กรุณาเลือกข้อมูลประเภทบุคลากร",
        icon: "warning",
      });
      return false;
    }
    if (
      this.state.position_first === "" ||
      this.state.position_first === undefined
    ) {
      Swal.fire({
        title: "กรุณาระบุตำแหน่งที่ 1 !!!",
        icon: "warning",
      });
      return false;
    } else {
      return true;
    }
  }

  handleIngredientChange = (e) => {
    this.setState({
      ingredient: e.value,
    });
  };

  handleInputChange = (id, newValue) => {
    const updatedFields = this.state.inputFields.map((field) =>
      field.id === id ? { ...field, regalia_name: newValue } : field
    );
    this.setState({ inputFields: updatedFields });
  };

  handleAddField = () => {
    const { inputFields, nextId } = this.state;
    this.setState({
      inputFields: [...inputFields, { id: nextId, regalia_name: "" }],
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

  formatDateBirthday = (rowData) => {
    let year = new Date().getFullYear() + 543;
    let month = new Date().getMonth() + 1;
    let numOfDay = new Date().getDate();
    let today = new Date(year + "-" + month + "-" + numOfDay);
    let pickdt = new Date(rowData);

    var timeDiff = Math.abs(today.getTime() - pickdt.getTime());
    var days = Math.floor(timeDiff / (1000 * 3600 * 24));
    var months = Math.floor(days / 30.44);
    var years = Math.floor(months / 12);
    months = months % 12;
    days = Math.floor(days % 30.44);
    this.setState({
      year_age_staff: years,
      month_age_staff: months,
    });
  };

  formatDateBirthdayParent = (rowData) => {
    let year = new Date().getFullYear() + 543;
    let month = new Date().getMonth() + 1;
    let numOfDay = new Date().getDate();
    let today = new Date(year + "-" + month + "-" + numOfDay);
    let pickdt = new Date(rowData);

    var timeDiff = Math.abs(today.getTime() - pickdt.getTime());
    var days = Math.floor(timeDiff / (1000 * 3600 * 24));
    var months = Math.floor(days / 30.44);
    var years = Math.floor(months / 12);
    months = months % 12;
    days = Math.floor(days % 30.44);
    this.setState({
      age_birthday_parent: years,
      month_age_staff_parent: months,
    });
  };

  formatDateStartPersonel = (rowData) => {
    let year = new Date().getFullYear() + 543;
    let month = new Date().getMonth() + 1;
    let numOfDay = new Date().getDate();
    let today = new Date(year + "-" + month + "-" + numOfDay);
    let pickdt = new Date(rowData);

    var timeDiff = Math.abs(today.getTime() - pickdt.getTime());
    var days = Math.floor(timeDiff / (1000 * 3600 * 24));
    var months = Math.floor(days / 30.44);
    var years = Math.floor(months / 12);
    months = months % 12;
    days = Math.floor(days % 30.44);
    this.setState({
      year_age_staff_work: years,
      month_age_staff_work: months,
    });
  };

  render() {
    const { ingredient } = this.state;
    const choice = [
      { id: "0", value: "ไม่ได้" },
      { id: "1", value: "ได้" },
    ];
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
            to="/staff-leaved"
          >
            ข้อมูลบุคลากรที่ออกไปแล้ว
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            รายละเอียดข้อมูลบุคลากรที่ออกไปแล้ว
          </Typography>
        </Breadcrumbs>
        <Card title={"รายละเอียดข้อมูลบุคลากรที่ออกไปแล้ว"} className={"shadow-3"}>
          <Row>
            {/* Left */}
            <Col md={6}>
              <Col md={12} className="mb-4">
                <p className="text-sm font-bold">
                  กรุณาอัปโหลดรูปภาพ <span style={{ color: "red" }}>*</span>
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
              </Col>
              <Col md={12}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    โรงเรียน <span style={{ color: "red" }}>*</span>
                  </label>
                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0"}
                    value={this.state.school_table_uuid}
                    options={this.state.schoolData}
                    onChange={(e) =>
                      this.setState({ school_table_uuid: e.target.value })
                    }
                    optionLabel="school_name"
                    optionValue="school_table_uuid"
                    placeholder="เลือกโรงเรียน"
                    //showClear
                    filter
                    disabled
                  />
                </FormGroup>
              </Col>
              <Row>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      เลขที่บัตรประชาชน <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      keyfilter="hex"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.id_card || ""}
                      onChange={(e) =>
                        this.setState({ id_card: e.target.value })
                      }
                      maxLength={13}
                      placeholder="เลขบัตรประชาชน"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      คำนำหน้าชื่อ <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.title_table_uuid}
                      options={this.state.titleData}
                      onChange={(e) =>
                        this.setState({ title_table_uuid: e.target.value })
                      }
                      optionLabel="title"
                      optionValue="title_table_uuid"
                      //showClear
                      placeholder="คำนำหน้าชื่อ"
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ชื่อไทย <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.first_name || ""}
                      onChange={(e) =>
                        this.setState({ first_name: e.target.value })
                      }
                      placeholder="ชื่อ"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      นามสกุลไทย <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.last_name || ""}
                      onChange={(e) =>
                        this.setState({ last_name: e.target.value })
                      }
                      placeholder="นามสกุล"
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      Firstname
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.first_name_eng || ""}
                      onChange={(e) =>
                        this.setState({ first_name_eng: e.target.value })
                      }
                      placeholder="ชื่ออังกฤษ"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      Lastname
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.last_name_eng || ""}
                      onChange={(e) =>
                        this.setState({ last_name_eng: e.target.value })
                      }
                      placeholder="นามสกุลอังกฤษ"
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      จังหวัด <span style={{ color: "red" }}>*</span>
                    </label>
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
                      filter
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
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
                      filter
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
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
                      filter
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      รหัสไปรษณีย์ <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      placeholder="รหัสไปรษณีย์"
                      value={this.state.zip_code || ""}
                      onChange={(e) =>
                        this.setState({ zip_code: e.target.value })
                      }
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Col md={12}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    รายละเอียดที่อยู่
                  </label>
                  <InputTextarea
                    autoResize
                    type="text"
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    inputid="locale-user"
                    value={this.state.address || ""}
                    onChange={(e) => this.setState({ address: e.target.value })}
                    placeholder="ที่อยู่"
                    rows={5}
                    cols={30}
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col md={12}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    เบอร์ติดต่อ <span style={{ color: "red" }}>*</span>
                  </label>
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
                    placeholder="เบอร์ติดต่อ"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col md={12}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    อีเมล
                  </label>
                  <InputText
                    type="text"
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    inputid="locale-user"
                    value={this.state.email || ""}
                    onChange={(e) => this.setState({ email: e.target.value })}
                    placeholder="อีเมล"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Row>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      เขื้อชาติ <span style={{ color: "red" }}>*</span>
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.ethnicity || ""}
                      onChange={(e) =>
                        this.setState({ ethnicity: e.target.value })
                      }
                      placeholder="เชื่อชาติ"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      สัญชาติ <span style={{ color: "red" }}>*</span>
                    </label>
                    <Dropdown
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12 p-0"}
                      value={this.state.nationality || ""}
                      onChange={(e) =>
                        this.setState({ nationality: e.target.value })
                      }
                      options={this.state.enumNationality}
                      optionLabel="name"
                      optionValue="id"
                      placeholder="สัญชาติ"
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Row>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      ศาสนา
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.religion || ""}
                      onChange={(e) =>
                        this.setState({ religion: e.target.value })
                      }
                      placeholder="ศาสนา"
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
                      วันเดือนปีเกิด <span style={{ color: "red" }}>*</span>
                    </label>
                    <DatePicker
                      value={dateFormat.toFormat(
                        this.state.birthday,
                        "DD/MM/YYYY"
                      )}
                      style={{
                        height: "2.5rem",
                        width: "100%",
                        backgroundColor: "white",
                      }}
                      className="p-inputtext-sm col-12"
                      calendar={thai}
                      locale={thai_th}
                      placeholder="วัน/เดือน/ปี"
                      sort
                      Single
                      onOpenPickNewDate={false}
                      monthYearSeparator="  |  "
                      showOtherDays
                      format="DD/MM/YYYY"
                      containerStyle={{
                        width: "100%",
                      }}
                      onChange={(e) => {
                        this.formatDateBirthday(e?.format?.("YYYY-MM-DD"));
                        this.setState({
                          birthday: e?.format?.("YYYY-MM-DD"),
                        });
                      }}
                      calendarPosition="bottom-center"
                      required={true}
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
                      อายุปี
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={
                        isNaN(this.state.year_age_staff)
                          ? ""
                          : this.state.year_age_staff + " " + "ปี"
                      }
                      onChange={(e) =>
                        this.setState({ year_age_staff: e.target.value })
                      }
                      placeholder="อายุ"
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
            </Col>
            {/* End Left */}

            {/* Right */}
            <Col md={6}>
              <Row className="mb-4">
                <Col md={6}>
                  <Card className="border-1" style={{ height: "41.5vh" }}>
                    <div className="flex align-items-center">
                      <RadioButton
                        inputId="personelID"
                        name="personel"
                        value="personel"
                        onChange={(e) =>
                          this.setState({
                            disabled_personel: false,
                            ingredient: e.value,
                            disabled_employee: true,
                          })
                        }
                        checked={ingredient === "personel"}
                      />
                      <label htmlFor="personel" className="ml-2">
                        ข้าราชการ
                      </label>{" "}
                      <span style={{ color: "red" }}>*</span>
                    </div>
                    <Col md={12} className="mt-3">
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วันที่บรรจุ{" "}
                        </label>
                        <DatePicker
                          value={dateFormat.toFormat(
                            this.state.start_day,
                            "DD/MM/YYYY"
                          )}
                          style={{
                            height: "2.5rem",
                            width: "100%",
                            backgroundColor: "white",
                          }}
                          className="p-inputtext-sm col-12"
                          calendar={thai}
                          locale={thai_th}
                          placeholder="วัน/เดือน/ปี"
                          sort
                          Single
                          onOpenPickNewDate={false}
                          monthYearSeparator="  |  "
                          showOtherDays
                          format="DD/MM/YYYY"
                          containerStyle={{
                            width: "100%",
                          }}
                          onChange={(e) => {
                            this.formatDateStartPersonel(
                              e?.format?.("YYYY-MM-DD")
                            );
                            this.setState({
                              start_day: e?.format?.("YYYY-MM-DD"),
                            });
                          }}
                          calendarPosition="bottom-center"
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={12}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          อายุราชการ
                        </label>
                        <InputText
                          type="text"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          inputid="locale-user"
                          value={
                            isNaN(this.state.year_age_staff_work)
                              ? ""
                              : this.state.year_age_staff_work +
                              " " +
                              "ปี" +
                              " " +
                              this.state.month_age_staff_work +
                              " " +
                              "เดือน"
                          }
                          onChange={(e) =>
                            this.setState({
                              year_age_staff_work: e.target.value,
                            })
                          }
                          disabled
                          placeholder="อายุราชการ"
                        />
                      </FormGroup>
                    </Col>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className="border-1">
                    <div className="flex align-items-center">
                      <RadioButton
                        inputId="employeeID"
                        name="employee"
                        value="employee"
                        onChange={(e) =>
                          this.setState({
                            disabled_employee: false,
                            ingredient: e.value,
                            disabled_personel: true,
                          })
                        }
                        checked={ingredient === "employee"}
                      />
                      <label htmlFor="employee" className="ml-2">
                      บุคลากรทางการศึกษา
                      </label>{" "}
                      <span style={{ color: "red" }}>*</span>
                    </div>
                    <Col md={12} className="mt-3">
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วันที่ทำสัญญา
                        </label>
                        <DatePicker
                          value={dateFormat.toFormat(
                            this.state.contract_date,
                            "DD/MM/YYYY"
                          )}
                          style={{
                            height: "2.5rem",
                            width: "100%",
                            backgroundColor: "white",
                          }}
                          className="p-inputtext-sm col-12"
                          calendar={thai}
                          locale={thai_th}
                          placeholder="วัน/เดือน/ปี"
                          sort
                          Single
                          onOpenPickNewDate={false}
                          monthYearSeparator="  |  "
                          showOtherDays
                          format="DD/MM/YYYY"
                          containerStyle={{
                            width: "100%",
                          }}
                          onChange={(e) => {
                            this.formatDateBirthday(e?.format?.("YYYY-MM-DD"));
                            this.setState({
                              contract_date: e?.format?.("YYYY-MM-DD"),
                            });
                          }}
                          calendarPosition="bottom-center"
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={12} className="mt-3">
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วันที่เริ่มงาน
                        </label>
                        <DatePicker
                          value={dateFormat.toFormat(
                            this.state.start_date_here,
                            "DD/MM/YYYY"
                          )}
                          style={{
                            height: "2.5rem",
                            width: "100%",
                            backgroundColor: "white",
                          }}
                          className="p-inputtext-sm col-12"
                          calendar={thai}
                          locale={thai_th}
                          placeholder="วัน/เดือน/ปี"
                          sort
                          Single
                          onOpenPickNewDate={false}
                          monthYearSeparator="  |  "
                          showOtherDays
                          format="DD/MM/YYYY"
                          containerStyle={{
                            width: "100%",
                          }}
                          onChange={(e) => {
                            this.formatDateBirthday(e?.format?.("YYYY-MM-DD"));
                            this.setState({
                              start_date_here: e?.format?.("YYYY-MM-DD"),
                            });
                          }}
                          calendarPosition="bottom-center"
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={12}>
                      <FormGroup>
                        <label
                          htmlFor="locale-user"
                          className="font-bold block mb-2"
                        >
                          วันสิ้นสุด{" "}
                        </label>
                        <DatePicker
                          value={dateFormat.toFormat(
                            this.state.staff_contract,
                            "DD/MM/YYYY"
                          )}
                          style={{
                            height: "2.5rem",
                            width: "100%",
                            backgroundColor: "white",
                          }}
                          className="p-inputtext-sm col-12"
                          calendar={thai}
                          locale={thai_th}
                          placeholder="วัน/เดือน/ปี"
                          sort
                          Single
                          onOpenPickNewDate={false}
                          monthYearSeparator="  |  "
                          showOtherDays
                          format="DD/MM/YYYY"
                          containerStyle={{
                            width: "100%",
                          }}
                          onChange={(e) => {
                            this.setState({
                              staff_contract: e?.format?.("YYYY-MM-DD"),
                            });
                          }}
                          calendarPosition="bottom-center"
                          disabled
                        />
                      </FormGroup>
                    </Col>
                  </Card>
                </Col>
              </Row>
              <Col md={12}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    ตำแหน่ง 1 <span style={{ color: "red" }}>*</span>
                  </label>
                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0"}
                    value={this.state.position_first}
                    options={this.state.positionData}
                    onChange={(e) =>
                      this.setState({
                        position_first: e.target.value,
                      })
                    }
                    optionLabel="position_name"
                    optionValue="position_table_uuid"
                    //showClear
                    placeholder="ตำแหน่งที่ 1"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col md={12}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    ตำแหน่ง 2
                  </label>

                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0"}
                    value={this.state.position_second}
                    options={this.state.positionData}
                    onChange={(e) =>
                      this.setState({
                        position_second: e.target.value,
                      })
                    }
                    optionLabel="position_name"
                    optionValue="position_table_uuid"
                    //showClear
                    placeholder="ตำแหน่งที่ 2"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col md={12}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    วุฒิ
                  </label>
                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0"}
                    value={this.state.education_table_uuid}
                    options={this.state.educationData}
                    onChange={(e) =>
                      this.setState({
                        education_table_uuid: e.target.value,
                      })
                    }
                    optionLabel="educational_qualification"
                    optionValue="education_table_uuid"
                    //showClear
                    placeholder="วุฒิการศึกษา"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col md={12}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    กลุ่มสาระที่สอน
                  </label>
                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0"}
                    value={this.state.learning_sub_group_table_uuid || ""}
                    onChange={(e) =>
                      this.setState({
                        learning_sub_group_table_uuid: e.target.value,
                      })
                    }
                    options={this.state.learningSubGroup}
                    optionLabel="learning_sub_group_name"
                    optionValue="learning_sub_group_table_uuid"
                    placeholder="กลุ่มสาระที่สอน"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col md={12}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    สาขา
                  </label>
                  <InputText
                    type="text"
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    inputid="locale-user"
                    value={this.state.branch || ""}
                    onChange={(e) => this.setState({ branch: e.target.value })}
                    placeholder="สาขางาน"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Row>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      วิชาเอก
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.major || ""}
                      onChange={(e) => this.setState({ major: e.target.value })}
                      placeholder="วิชาเอก"
                      disabled
                    />
                  </FormGroup>
                </Col>
                <Col md={6}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      วิชาโท
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.minor || ""}
                      onChange={(e) => this.setState({ minor: e.target.value })}
                      placeholder="วิชาโท"
                      disabled
                    />
                  </FormGroup>
                </Col>
              </Row>
              <Col md={12}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    วิทยะฐานะ
                  </label>
                  <InputText
                    type="text"
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    inputid="locale-user"
                    value={this.state.academic_standing || ""}
                    onChange={(e) =>
                      this.setState({ academic_standing: e.target.value })
                    }
                    placeholder="วิทยะฐานะ"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col md={12}>
                <FormGroup className="">
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    เครื่องราชอิสริยาภรณ์
                  </label>
                  {this.state.inputFields != "" ? "" :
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
                          disabled
                        />
                      </Col>
                    </Row>
                  }
                  {this.state.inputFields.map((field, index) => (
                    <div key={field.id}>
                      <Row>
                        <Col md={12}>
                          <Dropdown
                            style={{
                              height: "2.5rem",
                              alignMent: "",
                              marginTop: ".5rem",
                            }}
                            inputid="locale-user"
                            className={"p-inputtext-sm col-12 p-0"}
                            value={field.regalia_name}
                            options={this.state.enumRegalia}
                            onChange={(e) => this.handleInputChange(field.id, e.target.value)}
                            optionLabel="name"
                            optionValue="id"
                            //showClear
                            placeholder="เลือกเครื่องราชอิสริยาภรณ์ฯ"
                            disabled
                          />
                        </Col>
                      </Row>
                    </div>
                  ))}
                </FormGroup>
              </Col>
              <Col md={12}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    สถานะบุคลากร <span style={{ color: "red" }}>*</span>
                  </label>
                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0"}
                    value={this.state.staff_status}
                    options={this.state.staffStatus}
                    onChange={(e) =>
                      this.setState({ staff_status: e.target.value })
                    }
                    optionLabel="name"
                    optionValue="id"
                    //showClear
                    placeholder="เลือกสถานะ"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col md={12}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    ธนาคาร
                  </label>
                  <Dropdown
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12 p-0"}
                    value={this.state.bank || ""}
                    onChange={(e) => this.setState({ bank: e.target.value })}
                    options={this.state.enumBank}
                    optionLabel="name"
                    optionValue="id"
                    placeholder="เลือกธนาคาร"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col md={12}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    ชื่อบัญชี
                  </label>
                  <InputText
                    type="text"
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    inputid="locale-user"
                    value={this.state.bank_name || ""}
                    onChange={(e) =>
                      this.setState({ bank_name: e.target.value })
                    }
                    placeholder="บัญชีธนาคาร"
                    disabled
                  />
                </FormGroup>
              </Col>
              <Col md={12}>
                <FormGroup>
                  <label htmlFor="locale-user" className="font-bold block mb-2">
                    เลขที่บัญชี
                  </label>
                  <InputText
                    keyfilter="int"
                    style={{ height: "2.5rem" }}
                    className={"p-inputtext-sm col-12"}
                    inputid="locale-user"
                    value={this.state.account || ""}
                    onChange={(e) => this.setState({ account: e.target.value })}
                    placeholder="เลขบัญขีธนาคาร"
                    disabled
                  />
                </FormGroup>
              </Col>
              <TabView>
                <TabPanel header={"ข้อมูลบุคคลในครอบครัว"}>
                  <Row>
                    <Col md={5}>
                      <label className="font-bold block mb-2">
                        รหัสบัตรประชาชน{" "}
                      </label>
                    </Col>
                    <Col md={7}>
                      <FormGroup>
                        <InputText
                          keyfilter="hex"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          inputid="locale-user"
                          value={this.state.parent_code}
                          onChange={(e) => {
                            this.setState({ parent_code: e.target.value });
                          }}
                          maxLength={13}
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={5}>
                      <label className="font-bold block mb-2">
                        คำนำหน้าชื่อ{" "}
                      </label>
                    </Col>
                    <Col md={7}>
                      <FormGroup>
                        <Dropdown
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12 p-0"}
                          value={this.state.parent_title_table_uuid}
                          options={this.state.titleData}
                          onChange={(e) => {
                            this.setState({
                              parent_title_table_uuid: e.target.value,
                            });
                          }}
                          optionLabel="title"
                          optionValue="title_table_uuid"
                          placeholder="คำนำหน้าชื่อ"
                          disabled
                        //showClear
                        />
                      </FormGroup>
                    </Col>
                    <Col md={5}>
                      <label className="font-bold block mb-2">ชื่อ</label>
                    </Col>
                    <Col md={7}>
                      <FormGroup>
                        <label className="font-bold block mb-2"></label>
                        <InputText
                          type="text"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          inputid="locale-user"
                          value={this.state.first_name_parent}
                          onChange={(e) => {
                            this.setState({
                              first_name_parent: e.target.value,
                            });
                          }}
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={5}>
                      <label className="font-bold block mb-2">นามสกุล </label>
                    </Col>
                    <Col md={7}>
                      <FormGroup>
                        <InputText
                          type="text"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          inputid="locale-user"
                          value={this.state.last_name_parent}
                          onChange={(e) => {
                            this.setState({
                              last_name_parent: e.target.value,
                            });
                          }}
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={5}>
                      <label className="font-bold block mb-2">
                        เกี่ยวข้องเป็น{" "}
                      </label>
                    </Col>
                    <Col md={7}>
                      <FormGroup>
                        <Dropdown
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12 p-0"}
                          value={this.state.parent_type}
                          options={this.state.parentType}
                          onChange={(e) => {
                            this.setState({ parent_type: e.target.value });
                          }}
                          optionLabel="name"
                          optionValue="id"
                          placeholder="เกี่ยวข้องเป็น"
                          disabled
                        //showClear
                        />
                      </FormGroup>
                    </Col>
                    <Col md={5}>
                      <label className="font-bold block mb-2">
                        วันเดือนปีเกิด
                      </label>
                    </Col>
                    <Col md={7}>
                      <FormGroup>
                        <DatePicker
                          value={dateFormat.toFormat(
                            this.state.birthday_parent,
                            "DD/MM/YYYY"
                          )}
                          style={{
                            height: "2.5rem",
                            width: "100%",
                            backgroundColor: "white",
                          }}
                          className="p-inputtext-sm col-12"
                          calendar={thai}
                          locale={thai_th}
                          placeholder="วัน/เดือน/ปี"
                          sort
                          Single
                          onOpenPickNewDate={false}
                          monthYearSeparator="  |  "
                          showOtherDays
                          format="DD/MM/YYYY"
                          containerStyle={{
                            width: "100%",
                          }}
                          onChange={(e) => {
                            this.formatDateBirthdayParent(
                              e?.format?.("YYYY-MM-DD")
                            );
                            this.setState({
                              birthday_parent: e?.format?.("YYYY-MM-DD"),
                            });
                          }}
                          calendarPosition="bottom-center"
                          required={true}
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={5}>
                      <label className="font-bold block mb-2">อายุ (ปี)</label>
                    </Col>
                    <Col md={7}>
                      <FormGroup>
                        <InputText
                          type="text"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          inputid="locale-user"
                          value={
                            isNaN(this.state.age_birthday_parent)
                              ? ""
                              : this.state.age_birthday_parent + " " + "ปี"
                          }
                          onChange={(e) =>
                            this.setState({
                              age_birthday_parent: e.target.value,
                            })
                          }
                          placeholder="กรอกอัตโนมัติหลังการเลือกวันเกิด"
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={5}>
                      <label className="font-bold block mb-2">
                        เบอร์โทรศัพท์
                      </label>
                    </Col>
                    <Col md={7}>
                      <FormGroup>
                        <InputText
                          keyfilter="int"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          inputid="locale-user"
                          value={this.state.phone_number_parent}
                          onChange={(e) => {
                            this.setState({
                              phone_number_parent: e.target.value,
                            });
                          }}
                          maxLength={10}
                          disabled
                        />
                      </FormGroup>
                    </Col>

                    <Col md={5}>
                      <label className="font-bold block mb-2">อีเมล</label>
                    </Col>
                    <Col md={7}>
                      <FormGroup>
                        <InputText
                          type="email"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          inputid="locale-user"
                          value={this.state.email_parent}
                          onChange={(e) => {
                            this.setState({ email_parent: e.target.value });
                          }}
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={5}>
                      <label className="font-bold block mb-2">ไอดีไลน์</label>
                    </Col>
                    <Col md={7}>
                      <FormGroup>
                        <InputText
                          type="text"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          inputid="locale-user"
                          value={this.state.line_id}
                          onChange={(e) => {
                            this.setState({ line_id: e.target.value });
                          }}
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={5}>
                      <label className="font-bold block mb-2">ที่ทำงาน</label>
                    </Col>
                    <Col md={7}>
                      <FormGroup>
                        <InputText
                          type="text"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          inputid="locale-user"
                          value={this.state.job}
                          onChange={(e) => {
                            this.setState({ job: e.target.value });
                          }}
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={5}>
                      <label className="font-bold block mb-2">รายได้</label>
                    </Col>
                    <Col md={7}>
                      <FormGroup>
                        <InputText
                          keyfilter="int"
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          inputid="locale-user"
                          value={this.state.income}
                          onChange={(e) => {
                            this.setState({ income: e.target.value });
                          }}
                          disabled
                        />
                      </FormGroup>
                    </Col>
                    <Col md={5}>
                      <label className="font-bold block mb-2">ศาสนา</label>
                    </Col>
                    <Col md={7}>
                      <FormGroup>
                        <InputText
                          style={{ height: "2.5rem" }}
                          className={"p-inputtext-sm col-12"}
                          inputid="locale-user"
                          value={this.state.religion_parent}
                          onChange={(e) => {
                            this.setState({ religion_parent: e.target.value });
                          }}
                          disabled
                        />
                      </FormGroup>
                    </Col>
                  </Row>
                </TabPanel>
              </TabView>
            </Col>
            {/* End Right */}
          </Row>
        </Card>
        <div
          style={{
            display: "flex",
            justifyContent: "end",
          }}
        >
          <Link to="/staff-leaved">
            <Button
              type="button"
              severity="secondary"
              className={"m-1"}
              label="ย้อนกลับ"
            />
          </Link>
        </div>
      </>
    );
  }
}

export default InsertComponent;
