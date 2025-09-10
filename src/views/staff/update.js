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
import { Loading, InsertModal } from "../../component/customComponent";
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
  RoleModel,
} from "../../models";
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
const role_model = new RoleModel();
let user_local = localStorage.getItem("session-user");
const { username, school_table_uuid, role_id } = JSON.parse(user_local);
const school_id = { school_table_uuid };
const roleId = { role_id };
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
      year_age_staff_work: "",
      show_ins: false,
      role_id: "",
    };
  }

  async componentDidMount() {
    this._fetchData();
  }
  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { code } = this.props.match.params;
      let role_id = this.props.USER.role_id;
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
      let roleData = await role_model.getRoleBy();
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
      if (start_day != "" && start_day != null && start_day != undefined) {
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
      // this.formatDateBirthdayParent(birthday_parent);

      let header = ["ข้อมูลบิดา", "ข้อมูลมารดา", "ผู้ปกครอง"];
      parent = parent?.data.map((item, index) => {
        return {
          ...item,
          header: header[index],
        };
      });
      let role_filter = roleData.data?.filter(
        (item) =>
          item.school_table_uuid === school_id.school_table_uuid &&
          roleId.role_id >= 4 &&
          roleId.role_id !== 7
      );
      this.setState({
        role_school: role_filter,
        role_id,
        enumBank: titleData.eNum.enum_bank,
        enumRegalia: titleData.eNum.enum_regalia,
        enumNationality: titleData.eNum.enum_nationality,
        parentType: titleData.eNum.parentType,
        zip_code: tambons.data[0].zip_code,
        attachment_table_uuid: attachmentData.data[0]?.attachment_table_uuid,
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

  _onSubmit = (e) => {
    e.preventDefault();
    const staffObject = {
      attachment_table_uuid: this.state.attachment_table_uuid,
      ref_id: this.state.staff_table_uuid,
      staff_table_uuid: this.state.staff_table_uuid,
      title_table_uuid: this.state.title_table_uuid,
      first_name: this.state.first_name,
      last_name: this.state.last_name,
      staff_status: this.state.staff_status,
      id_card: this.state.id_card,
      school_table_uuid: this.state.school_table_uuid,
      phone_number: this.state.phone_number,
      email: this.state.email,
      education_table_uuid: this.state.education_table_uuid,
      position_table_uuid: this.state.position_table_uuid,
      birthday: this.state.birthday,
      user_id: this.state.user_id,
      base64: this.state.base64StringFirst,
      nationality: this.state.nationality,
      ethnicity: this.state.ethnicity,
      religion: this.state.religion,
      age_personel: this.state.age_personel,
      age_work: this.state.age_work,
      position_first: this.state.position_first,
      position_second: this.state.position_second,
      branch: this.state.branch,
      major: this.state.major,
      minor: this.state.minor,
      academic_standing: this.state.academic_standing,
      regalia: this.state.regalia,
      stutas_work: this.state.stutas_work,
      bank: this.state.bank,
      account: this.state.account,
      address: this.state.address,
      ingredient: this.state.ingredient,
      province_table_uuid: this.state.province_table_uuid,
      distrist_table_uuid: this.state.distrist_table_uuid,
      sub_district_table_uuid: this.state.sub_district_table_uuid,
      address_description: this.state.address_description,
      first_name_eng: this.state.first_name_eng,
      last_name_eng: this.state.last_name_eng,
      inputFields: this.state.inputFields,
      learning_sub_group_table_uuid: this.state.learning_sub_group_table_uuid,
      update_by: username,

      parent_table_uuid: this.state.parent_table_uuid,
      parent_code: this.state.parent_code,
      parent_title_table_uuid: this.state.parent_title_table_uuid,
      first_name_parent: this.state.first_name_parent,
      last_name_parent: this.state.last_name_parent,
      parent_type: this.state.parent_type,
      birthday_parent: dateFormat.toFormat(
        this.state.birthday_parent,
        "YYYY-MM-DD"
      ),
      bank_name: this.state.bank_name,
      age: this.state.age,
      phone_number_parent: this.state.phone_number_parent,
      email_parent: this.state.email_parent,
      line_id: this.state.line_id,
      job: this.state.job,
      income: this.state.income,
      religion_parent: this.state.religion_parent,
      address_table_uuid: this.state.address_table_uuid,
      entitled_tuition_fee: this.state.entitled_tuition_fee,
      treatment_entitled_fee: this.state.treatment_entitled_fee,
    };

    if (this.state.start_date_here != "") {
      staffObject.start_date_here = this.state.start_date_here;
    }
    if (this.state.staff_contract != "") {
      staffObject.staff_contract = this.state.staff_contract;
    }
    if (this.state.contract_date != "") {
      staffObject.contract_date = this.state.contract_date;
    }
    if (this.state.start_day != "") {
      staffObject.start_day = this.state.start_day;
    }

    if (this._checkSubmit()) {
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันบันทึกรายการนี้",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await staff_model.updateStaffRegaliaById(staffObject);
            if (res.require) {
              if (staffObject.school_table_uuid) {
                localStorage.setItem(
                  "school_table_uuid",
                  staffObject.school_table_uuid
                );
              }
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
            to="/staff"
          >
            ข้อมูลบุคลากรปัจจุบัน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลบุคลากรปัจจุบัน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card title={"แก้ไขข้อมูลบุคลากรปัจจุบัน"} className={"shadow-3"}>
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
                  <input type="file" onChange={this.resizeFile} />
                </Col>
                <Col md={12}>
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
                      onChange={(e) =>
                        this.setState({ school_table_uuid: e.target.value })
                      }
                      optionLabel="school_name"
                      optionValue="school_table_uuid"
                      placeholder="เลือกโรงเรียน"
                      //showClear
                      required
                      filter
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
                        เลขที่บัตรประชาชน{" "}
                        <span style={{ color: "red" }}>*</span>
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
                        required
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
                        required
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
                        required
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
                        required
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
                        value={this.state.province_table_uuid || ""}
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
                        value={this.state.distrist_table_uuid || ""}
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
                        value={this.state.sub_district_table_uuid || ""}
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
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      รายละเอียดที่อยู่
                    </label>
                    <InputTextarea
                      autoResize
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.address || ""}
                      onChange={(e) =>
                        this.setState({ address: e.target.value })
                      }
                      placeholder="ที่อยู่"
                      rows={5}
                      cols={30}
                    />
                  </FormGroup>
                </Col>
                <Col md={12}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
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
                      required
                    />
                  </FormGroup>
                </Col>
                <Col md={12}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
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
                        required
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
                        required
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
                <Row>
                  <Col md={6}>
                    <Button
                      type="button"
                      severity="info"
                      className={"m-1"}
                      label="ชื่อผู้ใช้งาน & รหัสผ่าน"
                      onClick={() => this.setState({ show_ins: true })}
                    />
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
                            disabled={this.state.disabled_personel}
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
                              this.formatDateBirthday(
                                e?.format?.("YYYY-MM-DD")
                              );
                              this.setState({
                                contract_date: e?.format?.("YYYY-MM-DD"),
                              });
                            }}
                            calendarPosition="bottom-center"
                            disabled={this.state.disabled_employee}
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
                              this.formatDateBirthday(
                                e?.format?.("YYYY-MM-DD")
                              );
                              this.setState({
                                start_date_here: e?.format?.("YYYY-MM-DD"),
                              });
                            }}
                            calendarPosition="bottom-center"
                            disabled={this.state.disabled_employee}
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
                            disabled={this.state.disabled_employee}
                          />
                        </FormGroup>
                      </Col>
                    </Card>
                  </Col>
                </Row>
                <Col md={12}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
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
                      required
                    />
                  </FormGroup>
                </Col>
                <Col md={12}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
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
                    />
                  </FormGroup>
                </Col>
                <Col md={12}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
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
                    />
                  </FormGroup>
                </Col>
                <Col md={12}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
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
                    />
                  </FormGroup>
                </Col>
                <Col md={12}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      สาขา
                    </label>
                    <InputText
                      type="text"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.branch || ""}
                      onChange={(e) =>
                        this.setState({ branch: e.target.value })
                      }
                      placeholder="สาขางาน"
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
                        onChange={(e) =>
                          this.setState({ major: e.target.value })
                        }
                        placeholder="วิชาเอก"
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
                        onChange={(e) =>
                          this.setState({ minor: e.target.value })
                        }
                        placeholder="วิชาโท"
                      />
                    </FormGroup>
                  </Col>
                </Row>
                <Col md={12}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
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
                    />
                  </FormGroup>
                </Col>
                <Col md={12}>
                  <FormGroup className="">
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      เครื่องราชอิสริยาภรณ์
                    </label>
                    {this.state.inputFields.map((field, index) => (
                      <div key={field.id}>
                        <Row>
                          <Col md={9}>
                            {/* <InputText
                              type="text"
                              style={{
                                height: "2.5rem",
                                alignMent: "",
                                marginTop: ".5rem",
                              }}
                              className={"p-inputtext-sm col-12"}
                              inputid="locale-user"
                              value={field.regalia_name || ""}
                              onChange={(e) =>
                                this.handleInputChange(field.id, e.target.value)
                              }
                            /> */}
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
                              onChange={(e) =>
                                this.handleInputChange(field.id, e.target.value)
                              }
                              optionLabel="name"
                              optionValue="id"
                              //showClear
                              placeholder="เลือกเครื่องราชอิสริยาภรณ์ฯ"
                              required
                            />
                          </Col>
                          <Col md={3}>
                            <Button
                              icon="pi pi-times"
                              severity="danger"
                              style={{ marginTop: ".5rem", height: "2.5rem" }}
                              className="w-full"
                              onClick={() => this.handleDeleteField(index)}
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
                    value="เครื่องราชอิสริยาภรณ์"
                    severity="success"
                    style={{ height: "2.5rem", marginBottom: "" }}
                    onClick={this.handleAddField}
                  />
                </Col>
                <Col md={12}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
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
                      required
                    />
                  </FormGroup>
                </Col>
                <Col md={12}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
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
                    />
                  </FormGroup>
                </Col>
                <Col md={12}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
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
                    />
                  </FormGroup>
                </Col>
                <Col md={12}>
                  <FormGroup>
                    <label
                      htmlFor="locale-user"
                      className="font-bold block mb-2"
                    >
                      เลขที่บัญชี
                    </label>
                    <InputText
                      keyfilter="int"
                      style={{ height: "2.5rem" }}
                      className={"p-inputtext-sm col-12"}
                      inputid="locale-user"
                      value={this.state.account || ""}
                      onChange={(e) =>
                        this.setState({ account: e.target.value })
                      }
                      placeholder="เลขบัญขีธนาคาร"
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
                            value={this.state.parent_code || ""}
                            onChange={(e) => {
                              this.setState({ parent_code: e.target.value });
                            }}
                            maxLength={13}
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
                            value={this.state.parent_title_table_uuid || ""}
                            options={this.state.titleData}
                            onChange={(e) => {
                              this.setState({
                                parent_title_table_uuid: e.target.value,
                              });
                            }}
                            optionLabel="title"
                            optionValue="title_table_uuid"
                            placeholder="คำนำหน้าชื่อ"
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
                            value={this.state.first_name_parent || ""}
                            onChange={(e) => {
                              this.setState({
                                first_name_parent: e.target.value,
                              });
                            }}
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
                            value={this.state.last_name_parent || ""}
                            onChange={(e) => {
                              this.setState({
                                last_name_parent: e.target.value,
                              });
                            }}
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
                            value={this.state.parent_type || ""}
                            options={this.state.parentType}
                            onChange={(e) => {
                              this.setState({ parent_type: e.target.value });
                            }}
                            optionLabel="name"
                            optionValue="id"
                            placeholder="เกี่ยวข้องเป็น"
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
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">
                          อายุ (ปี)
                        </label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <InputText
                            type="text"
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={
                              isNaN(this.state.age_birthday_parent === 596)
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
                            value={this.state.phone_number_parent || ""}
                            onChange={(e) => {
                              this.setState({
                                phone_number_parent: e.target.value,
                              });
                            }}
                            maxLength={10}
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
                            value={this.state.email_parent || ""}
                            onChange={(e) => {
                              this.setState({ email_parent: e.target.value });
                            }}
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
                            value={this.state.line_id || ""}
                            onChange={(e) => {
                              this.setState({ line_id: e.target.value });
                            }}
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
                            value={this.state.job || ""}
                            onChange={(e) => {
                              this.setState({ job: e.target.value });
                            }}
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
                            value={this.state.income || ""}
                            onChange={(e) => {
                              this.setState({ income: e.target.value });
                            }}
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
                            value={this.state.religion_parent || ""}
                            onChange={(e) => {
                              this.setState({
                                religion_parent: e.target.value,
                              });
                            }}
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
            <Link to="/staff">
              <Button
                type=""
                severity="danger"
                className={"m-1"}
                label="ยกเลิก"
              />
            </Link>
          </div>
        </form>
        <InsertModal
          user={this.state.role_id}
          id={this.state.staff_table_uuid}
          school_id={this.state.school_table_uuid}
          show={this.state.show_ins}
          role={this.state.role_school}
          onClose={() => this.setState({ show_ins: false })}
        />
      </>
    );
  }
}

export default InsertComponent;
