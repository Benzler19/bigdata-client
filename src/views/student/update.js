import React from "react"
import { Link } from "react-router-dom"
import Swal from "sweetalert2"
import Resizer from "react-image-file-resizer"
import { Card, Dropdown, Button, InputText, Image, TabView, TabPanel } from "primereact"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Typography from "@mui/material/Typography"
import NavigateNextIcon from "@mui/icons-material/NavigateNext"
import dateFormat from "../../utils/date-format"
import DatePicker from "react-multi-date-picker"
import thai from "../../utils/date-thai-calendar/thai"
import thai_th from "../../utils/date-thai-calendar/thai_th"
import {
  StudentModel,
  TitleModel,
  ProvincesModel,
  AmphuresModel,
  TambonsModel,
  SchoolModel,
  ClassroomModel,
  ParentModel,
  AttachmentModel,
  YearClassModel,
  LearningSubGroupModel,
} from "../../models"
import { Col, FormGroup, Row } from "reactstrap"
import imgNull from "../../assets/image/img_null.jpeg"
import { Loading } from "../../component/customComponent"
import InsertModal from "./student.modal"
const amphures_model = new AmphuresModel()
const attachment_model = new AttachmentModel()
const classroom_model = new ClassroomModel()
const parent_model = new ParentModel()
const provinces_model = new ProvincesModel()
const student_model = new StudentModel()
const school_model = new SchoolModel()
const title_model = new TitleModel()
const tambons_model = new TambonsModel()
const year_class_model = new YearClassModel()
const learning_sub_group_model = new LearningSubGroupModel()

let user_local = localStorage.getItem("session-user")
const { username } = JSON.parse(user_local)
class UpdateComponent extends React.Component {
  constructor(props) {
    super(props)
    this.state = {
      loading: true,
      pagination: {
        current: 1,
        pageSize: 15,
      },
      imgNull: imgNull,
      base64: "",
      gender: "",
      sexShowState: "",
      first_name: "",
      last_name: "",
      height: "",
      weight: "",
      id_card: "",
      religion: "",
      nationality: "",
      ethnicity: "",
      phone_number: 0,
      email: "",
      birthday: "",
      parent: [],
      address: [],
      year_class: [],
      talents: [],
      parent_table_uuid: "",
      talent: "",
      talent_text: "",
      co_education: "",
      year_class_selected: "",
      music: "",
      sport: "",
      communicate: "",
      art: "",
      etc: "",
      vision_defectiveness: 0,
      heard_defectiveness: 0,
      intelligence_defectiveness: 0,
      physical_defectiveness: 0,
      learn_defectiveness: 0,
      behavior_defectiveness: 0,
      communicate_defectiveness: 0,
      autism_defectiveness: 0,
      duplicate_defectivness: 0,
      age: "",
      student_table_uuid: "",
      co_education_table_uuid: "",
      talent_table_uuid: "",
      show_ins: false,
    }
  }

  async componentDidMount() {
    this._fetchData()
  }

  _fetchData = (params = { pagination: this.state.pagination }) =>
    this.setState({ loading: true }, async () => {
      let { talents, co_education } = this.state
      let { code } = this.props.match.params
      let student = await student_model.getStudentById({
        student_table_uuid: code,
      })
      let {
        student_table_uuid,
        gender,
        birthday,
        classroom_table_uuid,
        co_education_table_uuid,
        ethnicity,
        first_name,
        last_name,
        height,
        id_card,
        learning_sub_group_table_uuid,
        nationality,
        religion,
        email,
        num,
        parent_table_uuid,
        phone_number,
        program,
        school_table_uuid,
        student_code,
        student_status,
        weight,
        year_class_table_uuid,
        parent,
        address,
        music,
        sport,
        communicate,
        art,
        etc,
        vision_defectiveness,
        heard_defectiveness,
        intelligence_defectiveness,
        physical_defectiveness,
        learn_defectiveness,
        behavior_defectiveness,
        communicate_defectiveness,
        autism_defectiveness,
        duplicate_defectivness,
        finance_status,
        scholarship,
        file_type,
        file_name,
        distance_to_school,
        relationship_parent,
        student_parent_income,
        base64,
        talent_table_uuid,
        school_original,
        province_school_original,
      } = student.data[0]

      let learningSubGroupData = await learning_sub_group_model.getLearningSubGroupBy()
      let titleData = await title_model.getTitleBy()
      let provinces = await provinces_model.getProvincesBy()
      let school = await school_model.getSchoolBy()
      let year_class = await year_class_model.getYearClassBy({
        school_table_uuid: school_table_uuid,
      })
      let classroom = await classroom_model.getClassroomBy({
        year_class_table_uuid: year_class_table_uuid,
      })
      // let classroom = await classroom_model.getClassroomBy({
      //   year_class_table_uuid:
      //     this.state.year_class_table_uuid !== ""
      //       ? this.state.year_class_table_uuid
      //       : year_class_table_uuid,
      // })
      let talent_to_check = [music, sport, art, communicate, etc]
      for (let i = 0; i < talent_to_check.length; i++) {
        if (talent_to_check[i] !== "" && talent_to_check[i] !== null) {
          talents.push({
            talent: i,
            talent_text: talent_to_check[i],
          })
        }
      }
      let co_education_to_check = [
        vision_defectiveness,
        heard_defectiveness,
        intelligence_defectiveness,
        physical_defectiveness,
        learn_defectiveness,
        behavior_defectiveness,
        communicate_defectiveness,
        autism_defectiveness,
        duplicate_defectivness,
      ]
      co_education_to_check.forEach((value, index) => {
        if (value == 1) {
          return (co_education = index)
        }
      })

      let header_address = ["ที่อยู่ปัจจุบัน", "ที่อยู่ตามทะเบียนบ้าน"]
      address = address.data.map((item, index) => {
        let headerAddressID = 0
        if (item.header == "ที่อยู่ปัจจุบัน" || item.ref_type == 0) {
          headerAddressID = 0
        } else if (item.header == "ที่อยู่ตามทะเบียนบ้าน" || item.ref_type == 1) {
          headerAddressID = 1
        }
        return {
          ...item,
          header: header_address[headerAddressID],
        }
      })
      let amphures = await amphures_model.getAmphuresByProvinceId({
        province_id: address[0].province_table_uuid,
      })
      let amphures1 = await amphures_model.getAmphuresByProvinceId({
        province_id: address[1].province_table_uuid,
      })
      let tambons = await tambons_model.getTambonsByIdAmphures({
        amphure_id: address[0].distrist_table_uuid,
      })
      let tambons1 = await tambons_model.getTambonsByIdAmphures({
        amphure_id: address[1].distrist_table_uuid,
      })

      let header = ["ข้อมูลบิดา", "ข้อมูลมารดา", "ผู้ปกครอง"]
      parent = parent.data.map((item, index) => {
        let headerID = 0
        item.parent_title_table_uuid = item.title_table_uuid
        item.birthday = dateFormat.toFormat(item.birthday, "YYYY-MM-DD")
        if (item.header == "ข้อมูลบิดา") {
          headerID = 0
        } else if (item.header == "ข้อมูลมารดา") {
          headerID = 1
        } else if (item.header == "ผู้ปกครอง") {
          headerID = 2
        }
        return {
          ...item,
          header: header[headerID],
        }
      })

      this.setState({
        finance_status,
        base64,
        amphures: amphures.data,
        amphures1: amphures1.data,
        tambons: tambons.data,
        tambons1: tambons1.data,
        sexEnum: titleData.eNum.sexEnum,
        parentType: titleData.eNum.parentType,
        studentStatus: titleData.eNum.enum_student_status,
        enumNationality: titleData.eNum.enum_nationality,
        student_status_options: titleData.eNum.student_status,
        enumRelationshipParent: titleData.eNum.enum_student_relationship_parent,
        enumStudentParentIncome: titleData.eNum.enum_student_parent_income,
        enumProgram: titleData.eNum.enum_program,
        enumScholarship: titleData.eNum.enum_scholarship,
        provinces: provinces.data,
        school: school.data,
        titleData: titleData.data,
        classroom: classroom.data,
        student_status: 2,
        student_table_uuid,
        parent,
        address,
        year_class: year_class.data,
        gender,
        birthday: dateFormat.toFormat(birthday, "YYYY-MM-DD"),
        classroom_table_uuid,
        co_education_table_uuid,
        ethnicity,
        first_name,
        last_name,
        height,
        id_card,
        learning_sub_group_table_uuid,
        nationality,
        religion,
        email,
        num,
        parent_table_uuid,
        phone_number,
        program,
        school_table_uuid,
        student_code,
        student_status,
        weight,
        year_class_table_uuid,
        age: "",
        co_education,
        scholarship,
        file_type,
        file_name,
        distance_to_school,
        talent_table_uuid,
        relationship_parent: parseInt(relationship_parent),
        student_parent_income: parseInt(student_parent_income),
        learningSubGroupData: learningSubGroupData.data,
        school_original,
        province_school_original,

        loading: false,
      })
      this.titleShowName(birthday, gender)
    })

  onCheckParent = async (e, idx) => {
    let { parent } = this.state
    let parent_check = [{ data: [] }]
    if (idx == 2) {
      parent_check = await parent_model.getParentCheckId({
        first_name: parent[2]["first_name"],
        last_name: parent[2]["last_name"],
        phone_number: parent[2]["phone_number"],
      })
      let { parent_table_uuid } = parent_check.data[0] ? parent_check.data[0] : ""
      this.setState({
        parent_table_uuid,
      })
    }
  }
  addTalent = () =>
    this.setState((state) => ({
      talents: [
        ...state.talents,
        {
          talent: "",
          talent_text: "",
        },
      ],
    }))
  deleteTalent = (index) => {
    this.setState((state) => ({
      talents: [...state.talents.slice(0, index), ...state.talents.slice(index + 1)],
    }))
  }
  _handleTalent = (name, e, idx) => {
    let { talents } = this.state
    talents[idx][name] = e.target.value
    this.setState({ talents })
  }
  onProvinceChange = (e) => {
    const selectedProvince = e
    this.setState({}, async () => {
      let amphures = await amphures_model.getAmphuresByProvinceId({
        province_id: selectedProvince,
      })
      this.setState({
        province_table_uuid: selectedProvince,
        amphures: amphures.data,
        selectedProvince,
      })
    })
  }

  onDistrictChange = (e) => {
    const selectedDistrict = e
    this.setState({}, async () => {
      let tambons = await tambons_model.getTambonsByIdAmphures({
        amphure_id: selectedDistrict,
      })
      this.setState({
        distrist_table_uuid: selectedDistrict,
        tambons: tambons.data,
      })
    })
  }
  onProvinceChange1 = (e) => {
    const selectedProvince1 = e
    this.setState({}, async () => {
      let amphures = await amphures_model.getAmphuresByProvinceId({
        province_id: selectedProvince1,
      })
      this.setState({
        province_table_uuid1: selectedProvince1,
        amphures1: amphures.data,
        selectedProvince1,
      })
    })
  }

  onDistrictChange1 = (e) => {
    const selectedDistrict = e
    this.setState({}, async () => {
      let tambons = await tambons_model.getTambonsByIdAmphures({
        amphure_id: selectedDistrict,
      })
      this.setState({
        distrist_table_uuid1: selectedDistrict,
        tambons1: tambons.data,
      })
    })
  }
  _handleParent = (name, e, idx) => {
    let { parent } = this.state
    parent[idx][name] = e
    this.setState({ parent })
  }
  _handleAddress = (name, e, idx) => {
    let { address } = this.state
    address[idx][name] = e.target.value
    this.setState({ address })
  }

  onSubdistrictChange = (e, idx) => {
    let { address } = this.state
    const selectedSubdistrict = e
    this.setState({}, async () => {
      let zip_code_data = await tambons_model.getTambonsById({
        id: selectedSubdistrict,
      })
      address[idx]["sub_district_table_uuid"] = selectedSubdistrict
      address[idx]["zip_code"] = zip_code_data.data[0].zip_code
      this.setState({ address })
    })
  }

  _onSubmit = (e) => {
    e.preventDefault()
    let { music, sport, art, communicate, etc } = this.state
    this.state.talents?.forEach((item) => {
      if (item.talent_text && item.talent === 0) music = item.talent_text
      if (item.talent_text && item.talent === 1) sport = item.talent_text
      if (item.talent_text && item.talent === 2) art = item.talent_text
      if (item.talent_text && item.talent === 3) communicate = item.talent_text
      if (item.talent_text && item.talent === 4) etc = item.talent_text
    })
    let studentObject = {
      // ข้อมูลนักเรียน
      base64: this.state.base64,
      ref_id: "",
      student_table_uuid: this.state.student_table_uuid,
      gender: this.state.gender,
      title_table_uuid: this.state.title_table_uuid,
      first_name: this.state.first_name,
      last_name: this.state.last_name,
      num: this.state.num,
      height: this.state.height,
      weight: this.state.weight,
      id_card: this.state.id_card,
      nationality: this.state.nationality,
      ethnicity: this.state.ethnicity,
      religion: this.state.religion,
      phone_number: this.state.phone_number,
      email: this.state.email,
      birthday: this.state.birthday,
      //ข้อมูลทางการศึกษา
      school_table_uuid: this.state.school_table_uuid,
      student_code: this.state.student_code,
      year_class_table_uuid: this.state.year_class_table_uuid,
      classroom_table_uuid: this.state.classroom_table_uuid,
      learning_sub_group_table_uuid: this.state.learning_sub_group_table_uuid,
      program: this.state.program,
      student_status: this.state.student_status,
      finance_status: this.state.finance_status,
      talent_table_uuid: this.state.talent_table_uuid,
      co_education_table_uuid: this.state.co_education_table_uuid,
      file_type: this.state.file_type,
      file_name: this.state.file_name,
      scholarship: this.state.scholarship,
      distance_to_school: this.state.distance_to_school,
      relationship_parent: this.state.relationship_parent,
      student_parent_income: this.state.student_parent_income,
      school_original: this.state.school_original,
      province_school_original: this.state.province_school_original,

      parents: this.state.parent?.map((item) => ({
        ...item,
      })),
      address: this.state.address?.map((item) => ({
        ...item,
      })),
      music: music,
      sport: sport,
      communicate: communicate,
      art: art,
      etc: etc,
      vision_defectiveness: this.state.co_education === 0 ? 1 : 0,
      heard_defectiveness: this.state.co_education === 1 ? 1 : 0,
      intelligence_defectiveness: this.state.co_education === 2 ? 1 : 0,
      physical_defectiveness: this.state.co_education === 3 ? 1 : 0,
      learn_defectiveness: this.state.co_education === 4 ? 1 : 0,
      communicate_defectiveness: this.state.co_education === 5 ? 1 : 0,
      behavior_defectiveness: this.state.co_education === 6 ? 1 : 0,
      autism_defectiveness: this.state.co_education === 7 ? 1 : 0,
      duplicate_defectivness: this.state.co_education === 8 ? 1 : 0,
      update_by: username,
    }

    if (this.checkSubmit()) {
      Swal.fire({
        title: "คุณแน่ใจหรือไม่ ?",
        text: "ยืนยันแก้ไขรายการนี้",
        icon: "warning",
        showCancelButton: true,
      }).then(({ value }) => {
        value &&
          this.setState({ loading: false }, async () => {
            const res = await student_model.updateStudentAddressById(studentObject)
            if (res.require) {
              Swal.fire({
                title: "เพิ่มรายการแล้ว !",
                text: "",
                icon: "success",
                showConfirmButton: false,
                timer: 2000,
              }).then((v) => {
                this.props.history.goBack()
                this._fetchData()
              })
            } else {
              this.setState({ loading: false }, () => {
                Swal.fire({
                  title: "เกิดข้อผิดพลาด !",
                  text: "ไม่สามารถดำเนินการได้ !",
                  icon: "error",
                })
              })
            }
          })
      })
    }
  }

  checkSubmit = () => {
    let { address } = this.state
    for (const item of address) {
      if (item.house_no === "" || item.province_table_uuid === "" || item.distrist_table_uuid === "" || item.sub_district_table_uuid === "") {
        Swal.fire({
          title: "กรุณากรอกข้อมูลที่อยู่ให้ครบถ้วน !!!",
          icon: "warning",
        })
        return false
      }
    }
    // for (const val of parent) {
    //   if (val.first_name === "" || val.last_name === "" || val.tel === "") {
    //     Swal.fire({
    //       title: "กรุณากรอกข้อมูลผู้ปกครองให้ครบถ้วน !!!",
    //       icon: "warning",
    //     })
    //     return false
    //   }
    // }
    if (this.state.gender === "" || this.state.gender === undefined) {
      Swal.fire({
        title: "กรุณาระบุเพศของนักเรียน !!!",
        icon: "warning",
      })
      return false
    }
    if (this.state.first_name === "" || this.state.first_name === undefined) {
      Swal.fire({
        title: "กรุณาระบุชื่อของนักเรียน!!!",
        icon: "warning",
      })
      return false
    }
    if (this.state.last_name === "" || this.state.last_name === undefined) {
      Swal.fire({
        title: "กรุณาระบุนามสกุลของนักเรียน !!!",
        icon: "warning",
      })
      return false
    }
    if (this.state.id_card === "" || this.state.id_card === undefined) {
      Swal.fire({
        title: "กรุณาระบุเลขบัตรประชนของนักเรียน !!!",
        icon: "warning",
      })
      return false
    }
    if (this.state.birthday === "" || this.state.birthday === undefined) {
      Swal.fire({
        title: "กรุณาระบุเลขวันเกิดของนักเรียน !!!",
        icon: "warning",
      })
      return false
    }

    if (this.state.school_table_uuid === "" || this.state.school_table_uuid === undefined) {
      Swal.fire({
        title: "กรุณาระบุโรงเรียน !!!",
        icon: "warning",
      })
      return false
    }
    if (this.state.student_code === "" || this.state.student_code === undefined) {
      Swal.fire({
        title: "กรุณาระบุรหัสนักเรียน !!!",
        icon: "warning",
      })
      return false
    } else {
      return true
    }
  }

  resizeFile = (event) =>
    new Promise((resolve) => {
      const file = event.target.files[0]
      Resizer.imageFileResizer(
        file,
        300,
        300,
        "JPEG",
        100,
        0,
        (uri) => {
          this.setState({
            base64: uri,
          })
          resolve(uri)
        },
        "base64"
      )
    })

  onYearclassSelect = async (e) => {
    let classroom = await classroom_model.getClassroomBy({
      year_class_table_uuid: e,
    })
    this.setState({
      classroom: classroom.data,
    })
  }

  checkYearClass = async (item) => {
    let year_class = await year_class_model.getYearClassBy({
      school_table_uuid: item,
    })
    this.setState({
      year_class: year_class.data,
    })
  }

  titleShowName = (rowData, gender) => {
    let year = new Date().getFullYear() + 543
    let month = new Date().getMonth() + 1
    let numOfDay = new Date().getDate()
    let today = new Date(year + "-" + month + "-" + numOfDay)
    let pickdt = new Date(rowData)

    var timeDiff = Math.abs(today.getTime() - pickdt.getTime())
    var days = Math.floor(timeDiff / (1000 * 3600 * 24))
    var months = Math.floor(days / 30.44)
    var years = Math.floor(months / 12)
    if (gender == 1 || this.state.gender == 1) {
      if (years >= "15") {
        this.setState({ sexShowState: "นาย" })
      } else {
        this.setState({ sexShowState: "เด็กชาย" })
      }
    } else if (gender == 2 || this.state.gender == 2) {
      if (years >= "15") {
        this.setState({ sexShowState: "นางสาว" })
      } else {
        this.setState({ sexShowState: "เด็กหญิง" })
      }
    } else if (gender == 3 || this.state.gender == 3) {
      this.setState({ sexShowState: "ไม่ระบุเพศ" })
    }
  }

  formatDateBirthdayShowAge = (rowData) => {
    let year = new Date().getFullYear() + 543
    let month = new Date().getMonth() + 1
    let numOfDay = new Date().getDate()
    let today = new Date(year + "-" + month + "-" + numOfDay)
    let pickdt = new Date(rowData)

    var timeDiff = Math.abs(today.getTime() - pickdt.getTime())
    var days = Math.floor(timeDiff / (1000 * 3600 * 24))
    var months = Math.floor(days / 30.44)
    var years = Math.floor(months / 12)
    months = months % 12
    days = Math.floor(days % 30.44)
    return years
  }

  formatDateBirthday = (rowData) => {
    let year = new Date().getFullYear() + 543
    let month = new Date().getMonth() + 1
    let numOfDay = new Date().getDate()
    let today = new Date(year + "-" + month + "-" + numOfDay)
    let pickdt = new Date(rowData)

    var timeDiff = Math.abs(today.getTime() - pickdt.getTime())
    var days = Math.floor(timeDiff / (1000 * 3600 * 24))
    var months = Math.floor(days / 30.44)
    var years = Math.floor(months / 12)
    months = months % 12
    days = Math.floor(days % 30.44)
    this.setState({ age: years })
  }

  formatDateBirthdayParent = (rowData, idx, name) => {
    let year = new Date().getFullYear() + 543
    let month = new Date().getMonth() + 1
    let numOfDay = new Date().getDate()
    let today = new Date(year + "-" + month + "-" + numOfDay)
    let pickdt = new Date(rowData)

    var timeDiff = Math.abs(today.getTime() - pickdt.getTime())
    var days = Math.floor(timeDiff / (1000 * 3600 * 24))
    var months = Math.floor(days / 30.44)
    var years = Math.floor(months / 12)
    months = months % 12
    days = Math.floor(days % 30.44)
    let { parent } = this.state
    parent[idx][name] = years
    this.setState({ parent })
  }

  render() {
    const choice = [
      { id: "0", value: "ไม่ได้" },
      { id: "1", value: "ได้" },
    ]
    const talent_option = [
      { id: 0, value: "ดนตรี" },
      { id: 1, value: "กีฬา" },
      { id: 2, value: "ศิลปะ" },
      { id: 3, value: "การสื่อสาร" },
      { id: 4, value: "อื่นๆ" },
    ]
    const co_education_option = [
      { id: 0, value: "การมองเห็น" },
      { id: 1, value: "การได้ยิน" },
      { id: 2, value: "ทางสติปัญญา" },
      { id: 3, value: "ทางร่างกาย" },
      { id: 4, value: "การเรียนรู้" },
      { id: 5, value: "การพูด" },
      { id: 6, value: "ทางพฤติกรรม" },
      { id: 7, value: "ทางออทิสติก" },
      { id: 8, value: "ซ้ำซ้อน" },
    ]

    return (
      <>
        <Loading show={this.state.loading} />
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/">
            หน้าหลัก
          </Link>
          <Link style={{ textDecoration: "none", color: "rgba(0, 0, 0, 0.6)" }} to="/student">
            ข้อมูลนักเรียนปัจจุบัน
          </Link>
          <Typography component="div" style={{ fontWeight: "bold" }}>
            แก้ไขข้อมูลนักเรียนปัจจุบัน
          </Typography>
        </Breadcrumbs>
        <form onSubmit={this._onSubmit}>
          <Card>
            <Col md={12}>
              <Row>
                <Col md={6}>
                  <Card title={"แก้ไขข้อมูลนักเรียนปัจจุบัน"} className={"shadow-none"}>
                    <Row>
                      <Col md={12}>
                        <div
                          style={{
                            padding: "2rem",
                            display: "flex",
                            justifyContent: "center",
                            margin: "auto",
                          }}
                        >
                          <Image className="p-3" src={this.state.base64 || imgNull} alt="Image" width="150rem" height="150rem" />
                        </div>
                        <input type="file" onChange={(e) => this.resizeFile(e)} />
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">
                          เพศ <span style={{ color: "red" }}>*</span>
                        </label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <Dropdown
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12 p-0"}
                            value={parseInt(this.state.gender)}
                            options={this.state.sexEnum}
                            onChange={(e) => {
                              this.setState({ gender: e.target.value })
                            }}
                            optionLabel="name"
                            optionValue="id"
                            //showClear
                            placeholder="เลือกเพศ"
                            required
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">คำนำหน้าชื่อ</label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <InputText
                            type="text"
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={this.state.sexShowState || ""}
                            onChange={(e) => this.setState({ sexShowState: e.target.value })}
                            placeholder="กรอกอัตโนมัติหลังจากเลือกวันเกิด"
                            disabled
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">
                          ชื่อ <span style={{ color: "red" }}>*</span>
                        </label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <InputText
                            type="text"
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={this.state.first_name || ""}
                            onChange={(e) => {
                              this.setState({ first_name: e.target.value })
                            }}
                            required
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">
                          นามสกุล <span style={{ color: "red" }}>*</span>
                        </label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <InputText
                            type="text"
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={this.state.last_name || ""}
                            onChange={(e) => this.setState({ last_name: e.target.value })}
                            required
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">ส่วนสูง</label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <InputText
                            keyfilter="money"
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={this.state.height || ""}
                            onChange={(e) => this.setState({ height: e.target.value })}
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">น้ำหนัก (Kg)</label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <InputText
                            keyfilter="money"
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={this.state.weight || ""}
                            onChange={(e) => this.setState({ weight: e.target.value })}
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">
                          รหัสบัตรประชาชน<span style={{ color: "red" }}>*</span>
                        </label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <InputText
                            keyfilter="int"
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={this.state.id_card || ""}
                            onChange={(e) => {
                              this.setState({ id_card: e.target.value })
                            }}
                            onBlur={(e) => {
                              if (e.target.value.length == 13) {
                              } else {
                                Swal.fire({
                                  title: "กรุณาใส่ข้อมูลรหัสบัตรประชาชนให้ครบ !!!",
                                  icon: "warning",
                                })
                              }
                            }}
                            maxLength={13}
                            required
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">เชื้อชาติ</label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <InputText
                            type="text"
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={this.state.ethnicity || ""}
                            onChange={(e) => this.setState({ ethnicity: e.target.value })}
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">สัญชาติ</label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <Dropdown
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12 p-0"}
                            value={this.state.nationality || ""}
                            onChange={(e) => this.setState({ nationality: e.target.value })}
                            options={this.state.enumNationality}
                            optionLabel="name"
                            optionValue="id"
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">ศาสนา</label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <InputText
                            type="text"
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={this.state.religion || ""}
                            onChange={(e) => this.setState({ religion: e.target.value })}
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">เบอร์โทรศัพท์</label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <InputText
                            keyfilter="int"
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={this.state.phone_number}
                            onChange={(e) => this.setState({ phone_number: e.target.value })}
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
                            value={this.state.email}
                            onChange={(e) => this.setState({ email: e.target.value })}
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">
                          วันเดือนปีเกิด <span style={{ color: "red" }}>*</span>
                        </label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <DatePicker
                            value={dateFormat.toFormat(this.state.birthday, "DD/MM/YYYY")}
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
                                birthday: e?.format?.("YYYY-MM-DD"),
                              })
                              this.formatDateBirthday(e?.format?.("YYYY-MM-DD"))
                              this.titleShowName(e?.format?.("YYYY-MM-DD"))
                            }}
                            calendarPosition="bottom-center"
                            // required={true}
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">อายุ (ปี)</label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <label className="font-bold block mb-2"></label>
                          <InputText
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={this.formatDateBirthdayShowAge(this.state.birthday) || 0}
                            placeholder="กรอกอัตโนมัติหลังการเลือกวันเกิด"
                            onChange={(e) => this.setState({ age: e.target.value })}
                            disabled
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">ความสามารถพิเศษ</label>
                      </Col>
                      {this.state.talents?.map((item, idx) => (
                        <React.Fragment key={idx}>
                          {idx >= 1 ? <Col md={5} /> : null}
                          <Col md={6}>
                            <FormGroup>
                              <label className="font-bold block mb-2"></label>
                              <Dropdown
                                style={{ height: "2.5rem" }}
                                className={"p-inputtext-sm col-12 p-0"}
                                value={item.talent}
                                onChange={(e) => this._handleTalent("talent", e, idx)}
                                options={talent_option}
                                placeholder="ประเภท"
                                optionLabel="value"
                                optionValue="id"
                              />
                            </FormGroup>
                          </Col>
                          <Col md={1}>
                            <button className="border-none bg-white w-2rem" onClick={() => this.deleteTalent(idx)} style={{ height: "80%" }}>
                              <i className="pi pi-times " style={{ color: "red" }}></i>
                            </button>
                          </Col>
                          <Col md={5}></Col>
                          <Col md={7}>
                            <FormGroup>
                              <label className="font-bold block mb-2"></label>
                              <InputText
                                type="text"
                                style={{ height: "2.5rem" }}
                                className={"p-inputtext-sm col-12"}
                                inputid="locale-user"
                                value={item.talent_text}
                                onChange={(e) => this._handleTalent("talent_text", e, idx)}
                                placeholder="กรอกรายละเอียดความสามารถพิเศษ"
                                required
                              />
                            </FormGroup>
                          </Col>
                        </React.Fragment>
                      ))}
                      {this.state.talents != "" ? <Col md={5}></Col> : null}
                      <Col md={7}>
                        <button type="button" className="border-none bg-white" onClick={this.addTalent}>
                          <i className="pi pi-plus" style={{ color: "green" }}>
                            {" "}
                            เพิ่มความสามารถพิเศษ
                          </i>
                        </button>
                      </Col>

                      <Col md={5}>
                        <label className="font-bold block mb-2">ความต้องการพิเศษเรียนร่วม</label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <label className="font-bold block mb-2"></label>
                          <Dropdown
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12 p-0"}
                            value={this.state.co_education}
                            onChange={(e) => this.setState({ co_education: e.target.value })}
                            options={co_education_option}
                            placeholder="ประเภท"
                            optionLabel="value"
                            optionValue="id"
                          />
                        </FormGroup>
                      </Col>
                      <Col md={5}>
                        <label className="font-bold block mb-2">ระยะทางไปโรงเรียน</label>
                      </Col>
                      <Col md={7}>
                        <FormGroup>
                          <label className="font-bold block mb-2"></label>
                          <InputText
                            type="text"
                            style={{ height: "2.5rem" }}
                            className={"p-inputtext-sm col-12"}
                            inputid="locale-user"
                            value={this.state.distance_to_school || ""}
                            onChange={(e) =>
                              this.setState({
                                distance_to_school: e.target.value,
                              })
                            }
                          />
                        </FormGroup>
                      </Col>
                      <TabView>
                        {this.state.address?.map((item, idx) => (
                          <TabPanel key={idx} header={item.header}>
                            <Row>
                              <Col md={5}>
                                <label className="font-bold block mb-2">บ้านเลขที่ <span style={{ color: "red" }}>*</span></label>
                              </Col>
                              <Col md={7}>
                                <FormGroup>
                                  <InputText
                                    type="text"
                                    style={{ height: "2.5rem" }}
                                    className={"p-inputtext-sm col-12"}
                                    inputid="locale-user"
                                    value={item.house_no}
                                    onChange={(e) => this._handleAddress("house_no", e, idx)}
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={5}>
                                <label className="font-bold block mb-2">หมู่ที่</label>
                              </Col>
                              <Col md={7}>
                                <FormGroup>
                                  <InputText
                                    keyfilter="int"
                                    style={{ height: "2.5rem" }}
                                    className={"p-inputtext-sm col-12"}
                                    inputid="locale-user"
                                    value={item.village_no}
                                    onChange={(e) => this._handleAddress("village_no", e, idx)}
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={5}>
                                <label className="font-bold block mb-2">จังหวัด <span style={{ color: "red" }}>*</span></label>
                              </Col>
                              <Col md={7}>
                                <FormGroup>
                                  <Dropdown
                                    value={parseInt(item.province_table_uuid)}
                                    style={{ height: "2.5rem" }}
                                    className={"p-inputtext-sm col-12 p-0"}
                                    options={this.state.provinces}
                                    onChange={(e) => {
                                      this._handleAddress("province_table_uuid", e, idx)
                                      idx < 1 ? this.onProvinceChange(e.target.value) : this.onProvinceChange1(e.target.value)
                                    }}
                                    optionLabel="name_th"
                                    optionValue="id"
                                    placeholder="เลือกจังหวัด"
                                    //showClear

                                    filter
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={5}>
                                <label className="font-bold block mb-2">อำเภอ <span style={{ color: "red" }}>*</span></label>
                              </Col>
                              <Col md={7}>
                                <FormGroup>
                                  <Dropdown
                                    style={{ height: "2.5rem" }}
                                    className={"p-inputtext-sm col-12 p-0"}
                                    value={parseInt(item.distrist_table_uuid)}
                                    options={idx < 1 ? this.state.amphures : this.state.amphures1}
                                    onChange={(e) => {
                                      idx < 1 ? this.onDistrictChange(e.target.value) : this.onDistrictChange1(e.target.value)
                                      this._handleAddress("distrist_table_uuid", e, idx)
                                    }}
                                    optionLabel="name_th"
                                    optionValue="id"
                                    placeholder="เลือกอำเภอ"
                                    //showClear
                                    filter
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={5}>
                                <label className="font-bold block mb-2">ตำบล <span style={{ color: "red" }}>*</span></label>
                              </Col>
                              <Col md={7}>
                                <FormGroup>
                                  <Dropdown
                                    style={{ height: "2.5rem" }}
                                    className={"p-inputtext-sm col-12 p-0"}
                                    value={parseInt(item.sub_district_table_uuid)}
                                    options={idx < 1 ? this.state.tambons : this.state.tambons1}
                                    onChange={(e) => {
                                      this.onSubdistrictChange(e.target.value, idx)
                                      this._handleAddress("sub_district_table_uuid", e, idx)
                                    }}
                                    optionLabel="name_th"
                                    optionValue="id"
                                    placeholder="เลือกตำบล"
                                    //showClear
                                    filter
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={5}>
                                <label className="font-bold block mb-2">รหัสไปรษณีย์ <span style={{ color: "red" }}>*</span></label>
                              </Col>
                              <Col md={7}>
                                <FormGroup>
                                  <InputText
                                    type="text"
                                    style={{ height: "2.5rem" }}
                                    className={"p-inputtext-sm col-12"}
                                    inputid="locale-user"
                                    value={item.zip_code}
                                    onChange={(e) => this._handleAddress("zip_code", e, idx)}
                                    disabled
                                  />
                                </FormGroup>
                              </Col>
                            </Row>
                          </TabPanel>
                        ))}
                      </TabView>
                    </Row>
                  </Card>
                </Col>
                <Col md={6}>
                  <Row>
                    <Card title={"แก้ไขข้อมูลการศึกษา"} className="shadow-none">
                      <Row>
                        <Col md={5}>
                          <label className="font-bold block mb-2">
                            โรงเรียน <span style={{ color: "red" }}>*</span>
                          </label>
                        </Col>
                        <Col md={7}>
                          <FormGroup>
                            <Dropdown
                              style={{ height: "2.5rem" }}
                              className={"p-inputtext-sm col-12 p-0"}
                              value={this.state.school_table_uuid}
                              options={this.state.school}
                              onChange={(e) => {
                                this.setState({
                                  school_table_uuid: e.target.value,
                                })
                                this.checkYearClass(e.target.value)
                              }}
                              optionLabel="school_name"
                              optionValue="school_table_uuid"
                              placeholder="เลือกโรงเรียน"
                              //showClear
                              filter
                              required
                            />
                          </FormGroup>
                        </Col>
                        <Col md={5}>
                          <label className="font-bold block mb-2">
                            รหัสนักเรียน <span style={{ color: "red" }}>*</span>
                          </label>
                        </Col>
                        <Col md={7}>
                          <FormGroup>
                            <InputText
                              type="text"
                              style={{ height: "2.5rem" }}
                              className={"p-inputtext-sm col-12"}
                              inputid="locale-user"
                              value={this.state.student_code || ""}
                              onChange={(e) => this.setState({ student_code: e.target.value })}
                              required
                            />
                          </FormGroup>
                        </Col>
                        <Col md={5}>
                          <label className="font-bold block mb-2">ชั้นเรียน <span style={{ color: "red" }}>*</span></label>
                        </Col>
                        <Col md={7}>
                          <FormGroup>
                            <Dropdown
                              style={{ height: "2.5rem" }}
                              className={"p-inputtext-sm col-12 p-0"}
                              value={this.state.year_class_table_uuid}
                              options={this.state.year_class}
                              onChange={(e) => {
                                this.onYearclassSelect(e.target.value)
                                this.setState({
                                  year_class_table_uuid: e.target.value,
                                })
                              }}
                              optionLabel="year_class_name"
                              optionValue="year_class_table_uuid"
                              placeholder="เลือกชั้นเรียน"
                              filter
                            />
                          </FormGroup>
                        </Col>
                        <Col md={5}>
                          <label className="font-bold block mb-2">ห้องเรียน <span style={{ color: "red" }}>*</span></label>
                        </Col>
                        <Col md={7}>
                          <FormGroup>
                            <Dropdown
                              style={{ height: "2.5rem" }}
                              className={"p-inputtext-sm col-12 p-0"}
                              value={this.state.classroom_table_uuid}
                              options={this.state.classroom}
                              onChange={(e) => {
                                this.setState({
                                  classroom_table_uuid: e.target.value,
                                })
                              }}
                              optionLabel="classroom_name"
                              optionValue="classroom_table_uuid"
                              placeholder="เลือกห้องเรียน"
                              //showClear
                            />
                          </FormGroup>
                        </Col>
                        <Col md={5}>
                          <label className="font-bold block mb-2">แผนการเรียน <span style={{ color: "red" }}>*</span></label>
                        </Col>
                        <Col md={7}>
                          <FormGroup>
                            <Dropdown
                              style={{ height: "2.5rem" }}
                              className={"p-inputtext-sm col-12 p-0"}
                              value={this.state.program}
                              options={this.state.enumProgram}
                              onChange={(e) => {
                                this.setState({
                                  program: e.target.value,
                                })
                              }}
                              optionLabel="name"
                              optionValue="id"
                              //showClear
                              placeholder="เลือกแผน"
                              // required
                            />
                          </FormGroup>
                        </Col>
                        <Col md={5}>
                          <label className="font-bold block mb-2">สถานภาพ </label>
                        </Col>
                        <Col md={7}>
                          <FormGroup>
                            <Dropdown
                              style={{ height: "2.5rem" }}
                              className={"p-inputtext-sm col-12 p-0"}
                              value={parseInt(this.state.finance_status)}
                              options={this.state.student_status_options}
                              onChange={(e) =>
                                this.setState({
                                  finance_status: e.target.value,
                                })
                              }
                              optionLabel="name"
                              optionValue="id"
                              placeholder="เลือกสถานะ"
                            />
                          </FormGroup>
                        </Col>
                        <Col md={5}>
                          <label className="font-bold block mb-2">
                            สถานะนักเรียน <span style={{ color: "red" }}>*</span>
                          </label>
                        </Col>
                        <Col md={7}>
                          <FormGroup>
                            <Dropdown
                              style={{ height: "2.5rem" }}
                              className={"p-inputtext-sm col-12 p-0"}
                              value={parseInt(this.state.student_status)}
                              options={this.state.studentStatus}
                              onChange={(e) =>
                                this.setState({
                                  student_status: e.target.value,
                                })
                              }
                              optionLabel="name"
                              optionValue="id"
                              placeholder="เลือกสถานะ"
                              required
                            />
                          </FormGroup>
                        </Col>
                        <Col md={5}>
                          <label className="font-bold block mb-2">ทุนการศึกษา </label>
                        </Col>
                        <Col md={7}>
                          <FormGroup>
                            <Dropdown
                              style={{ height: "2.5rem" }}
                              className={"p-inputtext-sm col-12 p-0"}
                              value={this.state.scholarship}
                              options={this.state.enumScholarship}
                              onChange={(e) =>
                                this.setState({
                                  scholarship: e.target.value,
                                })
                              }
                              optionLabel="name"
                              optionValue="id"
                              placeholder="เลือกทุน"
                            />
                          </FormGroup>
                        </Col>
                        <Col md={5}>
                          <label className="font-bold block mb-2">รายได้ครอบครัวต่อปี </label>
                        </Col>
                        <Col md={7}>
                          <FormGroup>
                            <Dropdown
                              style={{ height: "2.5rem" }}
                              className={"p-inputtext-sm col-12 p-0"}
                              value={this.state.student_parent_income}
                              options={this.state.enumStudentParentIncome}
                              onChange={(e) =>
                                this.setState({
                                  student_parent_income: e.target.value,
                                })
                              }
                              optionLabel="name"
                              optionValue="id"
                              placeholder="เลือกรายได้ครอบครัว"
                            />
                          </FormGroup>
                        </Col>
                        <Col md={5}>
                          <label className="font-bold block mb-2">สถานภาพบิดา-มารดา </label>
                        </Col>
                        <Col md={7}>
                          <FormGroup>
                            <Dropdown
                              style={{ height: "2.5rem" }}
                              className={"p-inputtext-sm col-12 p-0"}
                              value={this.state.relationship_parent}
                              options={this.state.enumRelationshipParent}
                              onChange={(e) =>
                                this.setState({
                                  relationship_parent: e.target.value,
                                })
                              }
                              optionLabel="name"
                              optionValue="id"
                              placeholder="เลือกความสัมพันธ์"
                            />
                          </FormGroup>
                        </Col>
                        <Col md={5}>
                          <label className="font-bold block mb-2">โรงเรียนเดิม</label>
                        </Col>
                        <Col md={7}>
                          <FormGroup>
                            <InputText
                              type="text"
                              style={{ height: "2.5rem" }}
                              className={"p-inputtext-sm col-12"}
                              inputid="locale-user"
                              value={this.state.school_original || ""}
                              onChange={(e) => this.setState({ school_original: e.target.value })}
                            />
                          </FormGroup>
                        </Col>
                        <Col md={5}>
                          <label className="font-bold block mb-2">จังหวัดโรงเรียนเดิม</label>
                        </Col>
                        <Col md={7}>
                          <FormGroup>
                            <InputText
                              type="text"
                              style={{ height: "2.5rem" }}
                              className={"p-inputtext-sm col-12"}
                              inputid="locale-user"
                              value={this.state.province_school_original || ""}
                              onChange={(e) => this.setState({ province_school_original: e.target.value })}
                            />
                          </FormGroup>
                        </Col>
                      </Row>
                      <TabView>
                        {this.state.parent.map((item, idx) => (
                          <TabPanel key={idx} header={item.header}>
                            <Row>
                              <Col md={5}>
                                <label className="font-bold block mb-2">
                                  รหัสบัตรประชาชน 
                                </label>
                              </Col>
                              <Col md={7}>
                                <FormGroup>
                                  <InputText
                                    style={{ height: "2.5rem" }}
                                    className={"p-inputtext-sm col-12"}
                                    inputid="locale-user"
                                    value={item.parent_code}
                                    onChange={(e) => {
                                      this._handleParent("parent_code", e.target.value, idx)
                                    }}
                                    // onBlur={(e) => {
                                    //   if (e.target.value.length == 13) {
                                    //   } else {
                                    //     Swal.fire({
                                    //       title: "กรุณาใส่ข้อมูลรหัสบัตรประชาชนให้ครบ !!!",
                                    //       icon: "warning",
                                    //     })
                                    //   }
                                    // }}
                                    maxLength={13}
                                    // required
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={5}>
                                <label className="font-bold block mb-2">คำนำหน้าชื่อ </label>
                              </Col>
                              <Col md={7}>
                                <FormGroup>
                                  <Dropdown
                                    style={{ height: "2.5rem" }}
                                    className={"p-inputtext-sm col-12 p-0"}
                                    value={item.parent_title_table_uuid}
                                    options={this.state.titleData}
                                    onChange={(e) => {
                                      this._handleParent("parent_title_table_uuid", e.target.value, idx)
                                    }}
                                    optionLabel="title"
                                    optionValue="title_table_uuid"
                                    placeholder="คำนำหน้าชื่อ"
                                    //showClear
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={5}>
                                <label className="font-bold block mb-2">
                                  ชื่อ
                                </label>
                              </Col>
                              <Col md={7}>
                                <FormGroup>
                                  <label className="font-bold block mb-2"></label>
                                  <InputText
                                    type="text"
                                    style={{ height: "2.5rem" }}
                                    className={"p-inputtext-sm col-12"}
                                    inputid="locale-user"
                                    value={item.first_name}
                                    onChange={(e) => {
                                      this._handleParent("first_name", e.target.value, idx)
                                    }}
                                    // required
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={5}>
                                <label className="font-bold block mb-2">
                                  นามสกุล
                                </label>
                              </Col>
                              <Col md={7}>
                                <FormGroup>
                                  <InputText
                                    type="text"
                                    style={{ height: "2.5rem" }}
                                    className={"p-inputtext-sm col-12"}
                                    inputid="locale-user"
                                    value={item.last_name}
                                    onChange={(e) => {
                                      this._handleParent("last_name", e.target.value, idx)
                                    }}
                                    // required
                                  />
                                </FormGroup>
                              </Col>
                              <Col md={5}>
                                <label className="font-bold block mb-2">
                                  เกี่ยวข้องเป็น
                                </label>
                              </Col>
                              <Col md={7}>
                                <FormGroup>
                                  <Dropdown
                                    style={{ height: "2.5rem" }}
                                    className={"p-inputtext-sm col-12 p-0"}
                                    value={item.parent_type}
                                    options={this.state.parentType}
                                    onChange={(e) => {
                                      this._handleParent("parent_type", e.target.value, idx)
                                    }}
                                    optionLabel="name"
                                    optionValue="id"
                                    placeholder="เกี่ยวข้องเป็น"
                                    //showClear
                                    // required
                                  />
                                </FormGroup>
                              </Col>
                              {/* <Col md={5}>
                                <label className="font-bold block mb-2">
                                  วันเดือนปีเกิด
                                  <span style={{ color: "red" }}>*</span>
                                </label>
                              </Col>
                              <Col md={7}>
                                <FormGroup>
                                  <DatePicker
                                    value={dateFormat.toFormat(item.birthday, "DD/MM/YYYY")}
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
                                      this._handleParent("birthday", e?.format?.("YYYY-MM-DD"), idx)
                                      this.formatDateBirthdayParent(e?.format?.("YYYY-MM-DD"), idx, "age")
                                    }}
                                    calendarPosition="bottom-center"
                                    required={true}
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
                                    value={this.formatDateBirthdayShowAge(item.birthday) || 0}
                                    onChange={(e) => {
                                      this._handleParent("birthday", e.target.value, idx)
                                    }}
                                    placeholder="กรอกอัตโนมัติหลังการเลือกวันเกิด"
                                    disabled
                                  />
                                </FormGroup>
                              </Col> */}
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
                                    value={item.phone_number}
                                    onChange={(e) => {
                                      this._handleParent("phone_number", e.target.value, idx)
                                    }}
                                    onBlur={(e) => this.onCheckParent(e.target.value, idx)}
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
                                    value={item.email}
                                    onChange={(e) => {
                                      this._handleParent("email", e.target.value, idx)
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
                                    value={item.line_id}
                                    onChange={(e) => {
                                      this._handleParent("line_id", e.target.value, idx)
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
                                    value={item.office}
                                    onChange={(e) => {
                                      this._handleParent("office", e.target.value, idx)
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
                                    value={item.income}
                                    onChange={(e) => {
                                      this._handleParent("income", e.target.value, idx)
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
                                    keyfilter="int"
                                    style={{ height: "2.5rem" }}
                                    className={"p-inputtext-sm col-12"}
                                    inputid="locale-user"
                                    value={item.religion}
                                    onChange={(e) => {
                                      this._handleParent("religion", e.target.value, idx)
                                    }}
                                  />
                                </FormGroup>
                              </Col>
                              {idx == 2 ? (
                                <>
                                  <Col md={5}>
                                    <label className="font-bold block mb-2">การเบิกสิทธิค่าเล่าเรียน</label>
                                  </Col>
                                  <Col md={7}>
                                    <FormGroup>
                                      <Dropdown
                                        style={{ height: "2.5rem" }}
                                        className={"p-inputtext-sm col-12 p-0"}
                                        value={item.entitled_tuition_fee}
                                        options={choice}
                                        onChange={(e) => {
                                          this._handleParent("entitled_tuition_fee", e.target.value, idx)
                                        }}
                                        optionLabel="value"
                                        optionValue="value"
                                        placeholder="สิทธิค่าเล่าเรียน"
                                      />
                                    </FormGroup>
                                  </Col>
                                  <Col md={5}>
                                    <label className="font-bold block mb-2">การเบิกสิทธิค่าเล่าเรียน</label>
                                  </Col>
                                  <Col md={7}>
                                    <FormGroup>
                                      <Dropdown
                                        style={{ height: "2.5rem" }}
                                        className={"p-inputtext-sm col-12 p-0"}
                                        value={item.treatment_entitled_fee}
                                        options={choice}
                                        onChange={(e) => {
                                          this._handleParent("treatment_entitled_fee", e.target.value, idx)
                                        }}
                                        optionLabel="value"
                                        optionValue="value"
                                        placeholder="สิทธิการเบิกค่ารักษาพยาบาล"
                                      />
                                    </FormGroup>
                                  </Col>
                                </>
                              ) : null}
                            </Row>
                          </TabPanel>
                        ))}
                      </TabView>
                      <Button
                        type="button"
                        severity="info"
                        className={"m-1"}
                        label="ชื่อผู้ใช้งาน & รหัสผ่าน"
                        onClick={() => this.setState({ show_ins: true })}
                      />
                    </Card>
                  </Row>
                </Col>
              </Row>
            </Col>
          </Card>
          <div
            style={{
              display: "flex",
              justifyContent: "end",
            }}
          >
            <Button type="submit" severity="success" className={"m-1"} label="บันทึก" />
            <Link to="/student">
              <Button type="button" severity="danger" className={"m-1"} label="ยกเลิก" />
            </Link>
          </div>
        </form>
        <InsertModal
          id={this.state.student_table_uuid}
          school_id={this.state.school_table_uuid}
          show={this.state.show_ins}
          onClose={() => this.setState({ show_ins: false })}
        />
      </>
    )
  }
}

export default UpdateComponent
